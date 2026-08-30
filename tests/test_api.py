def test_health_endpoint(client):
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["model_loaded"] is True
    assert "version" in data

def test_model_info_endpoint(client):
    res = client.get("/model-info")
    assert res.status_code == 200
    data = res.json()
    assert data["model_name"] == "RandomForestRegressor"
    assert "metrics" in data
    assert "top_features" in data

def test_predict_endpoint_valid(client, sample_valid_payload):
    res = client.post("/predict", json=sample_valid_payload)
    assert res.status_code == 200
    data = res.json()
    assert "predicted_mental_health_score" in data
    assert 0.0 <= data["predicted_mental_health_score"] <= 10.0
    assert "score_band" in data
    assert "confidence_interval" in data
    assert "disclaimer" in data

def test_predict_endpoint_invalid_range(client, sample_valid_payload):
    bad_payload = sample_valid_payload.copy()
    bad_payload["age"] = 5  # < 10 violates ge=10
    res = client.post("/predict", json=bad_payload)
    assert res.status_code == 422
    data = res.json()
    assert "errors" in data
    assert any(err["field"] == "age" for err in data["errors"])

def test_predict_endpoint_invalid_categorical(client, sample_valid_payload):
    bad_payload = sample_valid_payload.copy()
    bad_payload["stress_level"] = "ExtremePanicked"
    res = client.post("/predict", json=bad_payload)
    assert res.status_code == 422

def test_batch_predict_endpoint(client, sample_batch_payload):
    res = client.post("/batch-predict", json=sample_batch_payload)
    assert res.status_code == 200
    data = res.json()
    assert data["total_count"] == 2
    assert len(data["predictions"]) == 2
    assert "latency_ms" in data

def test_explain_endpoint(client, sample_valid_payload):
    res = client.post("/explain", json=sample_valid_payload)
    assert res.status_code == 200
    data = res.json()
    assert "predicted_score" in data
    assert "contributions" in data
    assert len(data["contributions"]) > 0

def test_static_index_served(client):
    res = client.get("/")
    assert res.status_code == 200
    assert "Mental Health Signal" in res.text
