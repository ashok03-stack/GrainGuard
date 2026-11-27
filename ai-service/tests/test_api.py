import io
import pytest
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "UP"
    assert data["service"] == "grainguard-ai-service"
    assert data["model_status"] == "Demonstration Pipeline"


def test_predict_tabular_only_success():
    payload = {
        "grain_type": "Wheat",
        "temperature": 24.5,
        "humidity": 62.0,
        "moisture_content": 13.5,
        "storage_duration_days": 10
    }
    response = client.post("/predict", data=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["grain_type"] == "Wheat"
    assert data["pipeline_type"] == "demonstration"
    assert data["is_trained_model"] is False
    assert 0.0 <= data["spoilage_probability"] <= 1.0
    assert data["risk_level"] in ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
    assert data["condition_label"] in ["Healthy", "At-Risk", "Spoiled"]
    assert 0.0 <= data["uncertainty_score"] <= 1.0
    assert data["image_analyzed"] is False


def test_predict_with_valid_image():
    # Generate in-memory valid JPEG
    img = Image.new("RGB", (100, 100), color=(180, 150, 100))
    img_byte_arr = io.BytesIO()
    img.save(img_byte_arr, format="JPEG")
    img_bytes = img_byte_arr.getvalue()

    payload = {
        "grain_type": "Corn",
        "temperature": 32.0,
        "humidity": 82.0,
        "moisture_content": 18.0,
        "storage_duration_days": 45
    }
    files = {
        "image": ("corn_test.jpg", img_bytes, "image/jpeg")
    }

    response = client.post("/predict", data=payload, files=files)
    assert response.status_code == 200
    data = response.json()
    assert data["image_analyzed"] is True
    assert data["image_metadata"]["format"] == "JPEG"
    assert data["image_metadata"]["width"] == 100
    assert data["image_metadata"]["height"] == 100
    assert data["risk_level"] in ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
    assert len(data["contributing_factors"]) > 0
    assert len(data["recommended_actions"]) > 0


def test_predict_invalid_image_extension():
    fake_file = io.BytesIO(b"not an image")
    payload = {
        "grain_type": "Rice",
        "temperature": 25.0,
        "humidity": 60.0,
        "moisture_content": 12.0
    }
    files = {
        "image": ("malicious.exe", fake_file, "application/octet-stream")
    }

    response = client.post("/predict", data=payload, files=files)
    assert response.status_code == 400
    assert "Unsupported image format" in response.json()["detail"]


def test_predict_out_of_bounds_environmental_inputs():
    payload = {
        "grain_type": "Barley",
        "temperature": 99.0,  # Invalid: above 70°C
        "humidity": 60.0,
        "moisture_content": 14.0
    }
    response = client.post("/predict", data=payload)
    assert response.status_code == 400
    assert "outside realistic boundaries" in response.json()["detail"]
