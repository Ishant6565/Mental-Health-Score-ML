from app.services.predictor import MentalHealthPredictor

_predictor_instance = None

def get_predictor() -> MentalHealthPredictor:
    global _predictor_instance
    if _predictor_instance is None:
        _predictor_instance = MentalHealthPredictor()
    return _predictor_instance
