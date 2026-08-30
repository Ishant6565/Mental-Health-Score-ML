import time
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError

from app.config import settings
from app.utils.logger import logger
from app.api.routes import router as api_router
from app.api.deps import get_predictor

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Pre-warm model on startup
    logger.info("Initializing KyaHuaBhai Predictive API...")
    try:
        predictor = get_predictor()
        logger.info(f"Model loaded: {predictor.metadata.get('model_name', 'RandomForest')} v{predictor.metadata.get('version', '1.0.0')}")
    except Exception as e:
        logger.error(f"Failed to load model during startup: {e}")
    yield
    logger.info("Shutting down API service.")

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Production-grade behavioral analytics and KyaHuaBhai wellness score prediction API.",
    lifespan=lifespan
)

# CORS middleware with strict origin checks
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins if settings.environment == "production" else ["*"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# Request latency & logging middleware
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.perf_counter()
    response = await call_next(request)
    process_time = (time.perf_counter() - start_time) * 1000.0
    response.headers["X-Process-Time-Ms"] = f"{process_time:.2f}"
    if request.url.path not in ["/health", "/static"]:
        logger.info(f"{request.method} {request.url.path} - Status: {response.status_code} - Latency: {process_time:.2f}ms")
    return response

# Custom 422 validation handler
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for err in exc.errors():
        field = ".".join(str(loc) for loc in err["loc"] if loc != "body")
        errors.append({
            "field": field,
            "message": err["msg"],
            "type": err["type"]
        })
    logger.warning(f"Validation failure on {request.url.path}: {errors}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": "Input validation failed. Please check field ranges and required types.",
            "errors": errors
        }
    )

# Global 500 exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled server error on {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "An internal server error occurred while processing the request.",
            "error_type": type(exc).__name__
        }
    )

# Include API router
app.include_router(api_router)

# Mount static frontend assets
static_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "static")
if os.path.exists(static_dir):
    app.mount("/static", StaticFiles(directory=static_dir), name="static")

    @app.get("/", include_in_schema=False)
    async def serve_index():
        return FileResponse(os.path.join(static_dir, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.host, port=settings.port, reload=True)
