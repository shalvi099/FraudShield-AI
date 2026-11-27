from fastapi import FastAPI
import joblib
import os
import pandas as pd
from pydantic import BaseModel, StrictInt, StrictFloat
from fastapi import HTTPException
from database import predictions_collection
from datetime import datetime, timezone
from bson import ObjectId
from bson.errors import InvalidId
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
from pymongo.errors import PyMongoError

app = FastAPI(
    title="FraudShield AI",
    description="Credit Card Fraud Detection API",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://fraudshield-ai-frontend-65r8.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Locate the models folder
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "..", "models")

# Load trained model and preprocessing files
model = joblib.load(os.path.join(MODEL_DIR, "fraud_model.pkl"))
scaler = joblib.load(os.path.join(MODEL_DIR, "scaler.pkl"))
feature_names = joblib.load(os.path.join(MODEL_DIR, "feature_names.pkl"))
threshold = joblib.load(os.path.join(MODEL_DIR, "threshold.pkl"))

class Transaction(BaseModel):
    features: dict[str, StrictInt | StrictFloat]

@app.post("/predict")
def predict_transaction(transaction: Transaction):

    # Get transaction features
    
    # Get transaction features
    input_data = transaction.features

    # Validate feature names
    missing_features = set(feature_names) - set(input_data.keys())
    extra_features = set(input_data.keys()) - set(feature_names)

    if missing_features or extra_features:
        raise HTTPException(
            status_code=400,
            detail={
                "missing_features": sorted(list(missing_features)),
                "extra_features": sorted(list(extra_features))
            }
        )

    # Validate that all feature values are finite numbers
    for feature, value in input_data.items():
        if isinstance(value, bool) or not np.isfinite(value):
            raise HTTPException(
                status_code=400,
                detail=f"Invalid value for feature: {feature}. Expected a finite number."
            )

    # Validate transaction amount
    if input_data["Amount"] < 0:
        raise HTTPException(
            status_code=400,
            detail="Transaction amount cannot be negative."
        )

    # Convert input into a DataFrame
    input_df = pd.DataFrame(
        [input_data],
        columns=feature_names
    )

    # Scale Time and Amount
    input_df[['Time', 'Amount']] = scaler.transform(
        input_df[['Time', 'Amount']]
    )

    # Predict fraud probability
    fraud_probability = model.predict_proba(input_df)[0][1]

    # Apply saved threshold
    prediction = int(fraud_probability >= threshold)
    result = "Fraudulent" if prediction == 1 else "Legitimate"

    record = {
    "features": input_data,
    "fraud_probability": round(float(fraud_probability), 4),
    "prediction": prediction,
    "result": result,
    "timestamp": datetime.now(timezone.utc)
}

    try:
        insert_result = predictions_collection.insert_one(record)

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database is currently unavailable. Please try again later."
        )

    # Return result
    return {
        "fraud_probability": round(float(fraud_probability), 4),
        "prediction": prediction,
        "result": result,
        "record_id": str(insert_result.inserted_id)
    }
@app.get("/")
def home():
    return {
        "message": "Welcome to FraudShield AI API",
        "status": "Running successfully"
    }


@app.get("/model-status")
def model_status():
    return {
        "model": "Random Forest",
        "status": "Loaded successfully",
        "threshold": threshold,
        "features": len(feature_names)
    }
@app.get("/history")
def get_transaction_history(
    page: int = 1,
    limit: int = 10,
    result: str = None
):
    if page < 1:
        raise HTTPException(
            status_code=400,
            detail="Page must be greater than 0"
        )

    if limit < 1 or limit > 100:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 100"
        )

    query = {}

    if result:
        if result not in ["Fraudulent", "Legitimate"]:
            raise HTTPException(
                status_code=400,
                detail="Result must be Fraudulent or Legitimate"
            )

        query["result"] = result

    skip = (page - 1) * limit

    try:
        records = list(
            predictions_collection.find(query)
            .sort("timestamp", -1)
            .skip(skip)
            .limit(limit)
        )

        total_records = predictions_collection.count_documents(query)

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Database is currently unavailable. Please try again later."
        )

    for record in records:
        record["_id"] = str(record["_id"])

    return {
        "page": page,
        "limit": limit,
        "total_records": total_records,
        "total_pages": (total_records + limit - 1) // limit,
        "transactions": records
    }
@app.get("/stats")
def get_transaction_stats():
    try:
        total = predictions_collection.count_documents({})

        fraud_count = predictions_collection.count_documents({
            "prediction": 1
        })

        legitimate_count = predictions_collection.count_documents({
            "prediction": 0
        })

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Database is currently unavailable. Please try again later."
        )

    fraud_percentage = (
        (fraud_count / total) * 100 if total > 0 else 0
    )

    return {
        "total_transactions": total,
        "fraudulent_transactions": fraud_count,
        "legitimate_transactions": legitimate_count,
        "fraud_percentage": round(fraud_percentage, 2)
    }

@app.get("/history/{transaction_id}")
def get_transaction_by_id(transaction_id: str):

    try:
        object_id = ObjectId(transaction_id)

    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="Invalid transaction ID"
        )

    try:
        record = predictions_collection.find_one({
            "_id": object_id
        })

    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Database is currently unavailable. Please try again later."
        )

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    record["_id"] = str(record["_id"])

    return record


@app.delete("/history/{transaction_id}")
def delete_transaction(transaction_id: str):

    try:
        object_id = ObjectId(transaction_id)

    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="Invalid transaction ID"
        )

    try:
        result = predictions_collection.delete_one({
            "_id": object_id
        })

    except PyMongoError:
          raise HTTPException(
            status_code=503,
            detail="Database is currently unavailable. Please try again later."
        )

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    return {
        "message": "Transaction deleted successfully",
        "deleted_id": transaction_id
    }
