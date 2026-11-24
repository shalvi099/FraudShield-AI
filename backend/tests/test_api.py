
from fastapi.testclient import TestClient
from main import app
from unittest.mock import patch
from pymongo.errors import PyMongoError

client = TestClient(app)


def test_root_endpoint():
    response = client.get("/")

    assert response.status_code == 200


def test_model_status_endpoint():
    response = client.get("/model-status")

    assert response.status_code == 200

def test_valid_prediction():
    features = {
        "Time": 0,
        **{f"V{i}": 0 for i in range(1, 29)},
        "Amount": 0.0
    }

    response = client.post(
        "/predict",
        json={"features": features}
    )

    assert response.status_code == 200

    data = response.json()

    assert "fraud_probability" in data
    assert "prediction" in data
    assert "result" in data
    assert "record_id" in data

    assert 0 <= data["fraud_probability"] <= 1
    assert data["prediction"] in [0, 1]
    assert data["result"] in ["Fraudulent", "Legitimate"]


def test_prediction_with_missing_features():
    features = {
        "Time": 0,
        "V1": 0,
        "Amount": 0.0
    }

    response = client.post(
        "/predict",
        json={"features": features}
    )

    assert response.status_code == 400


def test_prediction_with_negative_amount():
    features = {
        "Time": 0,
        **{f"V{i}": 0 for i in range(1, 29)},
        "Amount": -100.0
    }

    response = client.post(
        "/predict",
        json={"features": features}
    )

    assert response.status_code == 400


def test_prediction_with_string_value():
    features = {
        "Time": 0,
        **{f"V{i}": 0 for i in range(1, 29)},
        "Amount": "12.5"
    }

    response = client.post(
        "/predict",
        json={"features": features}
    )

    assert response.status_code == 422

def test_prediction_with_boolean_value():
    features = {
        "Time": 0,
        **{f"V{i}": 0 for i in range(1, 29)},
        "Amount": True
    }

    response = client.post(
        "/predict",
        json={"features": features}
    )

    assert response.status_code == 422


def test_get_transaction_with_invalid_id():
    response = client.get("/history/invalid123")

    assert response.status_code == 400

def test_get_transaction_not_found():
    response = client.get(
        "/history/000000000000000000000000"
    )

    assert response.status_code == 404

def test_history_invalid_page():
    response = client.get("/history?page=0&limit=10")

    assert response.status_code == 400

def test_history_invalid_limit():
    response = client.get("/history?page=1&limit=101")

    assert response.status_code == 400
# 12. Test invalid history filter
def test_history_invalid_filter():
    response = client.get(
        "/history?page=1&limit=10&result=Invalid"
    )

    assert response.status_code == 400


# 13. Test statistics endpoint
def test_stats_endpoint():
    response = client.get("/stats")

    assert response.status_code == 200

    data = response.json()

    assert "total_transactions" in data
    assert "fraudulent_transactions" in data
    assert "legitimate_transactions" in data
    assert "fraud_percentage" in data


def test_prediction_database_failure():
    features = {
        "Time": 0,
        **{f"V{i}": 0 for i in range(1, 29)},
        "Amount": 0.0
    }

    with patch(
        "main.predictions_collection",
    ) as mock_collection:

        mock_collection.insert_one.side_effect = PyMongoError(
            "Simulated database failure"
        )

        response = client.post(
            "/predict",
            json={"features": features}
        )

    assert response.status_code == 503

    assert response.json()["detail"] == (
        "Database is currently unavailable. Please try again later."
    )

# 15. Test history database failure
def test_history_database_failure():
    with patch("main.predictions_collection") as mock_collection:
        mock_collection.find.side_effect = PyMongoError(
            "Simulated database failure"
        )

        response = client.get("/history")

    assert response.status_code == 503


# 16. Test statistics database failure
def test_stats_database_failure():
    with patch("main.predictions_collection") as mock_collection:
        mock_collection.count_documents.side_effect = PyMongoError(
            "Simulated database failure"
        )

        response = client.get("/stats")

    assert response.status_code == 503


# 17. Test transaction retrieval database failure
def test_transaction_retrieval_database_failure():
    transaction_id = "507f1f77bcf86cd799439011"

    with patch("main.predictions_collection") as mock_collection:
        mock_collection.find_one.side_effect = PyMongoError(
            "Simulated database failure"
        )

        response = client.get(f"/history/{transaction_id}")

    assert response.status_code == 503


# 18. Test transaction deletion database failure
def test_transaction_deletion_database_failure():
    transaction_id = "507f1f77bcf86cd799439011"

    with patch("main.predictions_collection") as mock_collection:
        mock_collection.delete_one.side_effect = PyMongoError(
            "Simulated database failure"
        )

        response = client.delete(f"/history/{transaction_id}")

    assert response.status_code == 503


