# FraudShield AI - Credit Card Fraud Detection System

An end-to-end machine learning application that detects potentially fraudulent credit card transactions using supervised machine learning. The project combines an imbalanced classification pipeline, a FastAPI backend, MongoDB persistence, and an interactive React dashboard.

## Project Overview

FraudShield AI analyzes transaction features and estimates the probability of fraud. It provides predictions, stores transaction records, and displays transaction statistics through a web dashboard.

**Key objectives:**
- Build a machine learning model for highly imbalanced fraud detection.
- Compare multiple classification algorithms.
- Evaluate models using precision, recall, F1-score, ROC-AUC and PR-AUC.
- Develop REST APIs for fraud prediction and transaction management.
- Integrate MongoDB for transaction storage.
- Build an interactive frontend for predictions and analytics.

## Technology Stack

| Component | Technologies |
|---|---|
| Programming | Python, JavaScript |
| Machine Learning | Scikit-learn, XGBoost |
| Data Analysis | Pandas, NumPy, Matplotlib |
| Model Explainability | SHAP |
| Backend | FastAPI, Uvicorn |
| Database | MongoDB Atlas, PyMongo |
| Frontend | React, Vite, CSS |
| Testing | Pytest, FastAPI TestClient |
| Model Storage | Joblib |

## Machine Learning Pipeline

The project uses the Kaggle Credit Card Fraud Detection dataset.

**Dataset characteristics:**
- Original transactions: 284,807
- Transactions after duplicate removal: 283,726
- Fraudulent transactions: 473
- Legitimate transactions: 283,253
- Features: 30
- Target variable: Class

The dataset contains anonymized PCA-transformed features (V1–V28), along with Time and Amount.

### Workflow

1. Exploratory Data Analysis (EDA).
2. Duplicate removal and data validation.
3. Stratified train-test splitting.
4. Feature scaling for Time and Amount.
5. Model training and comparison.
6. Threshold selection.
7. Model evaluation.
8. SHAP-based feature importance analysis.
9. Saving trained model artifacts.

### Models Compared

- Logistic Regression
- Random Forest
- XGBoost

### Final Model: Random Forest

The Random Forest model was selected based on its overall precision-recall performance.

| Metric | Result |
|---|---:|
| Precision | 88.61% |
| Recall | 73.68% |
| F1-Score | 80.46% |
| ROC-AUC | 96.44% |
| PR-AUC | 76.71% |
| Decision Threshold | 0.50 |

These metrics were obtained on the held-out test set.

## System Architecture

The application follows an ML + REST API + database + frontend architecture.

```text
              User
               |
               v
        React Dashboard
               |
               v
          FastAPI
               |
               v
       Input Validation
               |
               v
       Preprocessing
               |
               v
      Random Forest Model
               |
               v
       Fraud Prediction
               |
          +----+----+
          |         |
          v         v
       Response   MongoDB
          |         |
          v         v
      Dashboard  History/Stats
```

## Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API health response |
| GET | `/model-status` | Check model status |
| POST | `/predict` | Predict transaction fraud |
| GET | `/history` | Retrieve transaction history |
| GET | `/stats` | Retrieve transaction statistics |
| GET | `/history/{transaction_id}` | Retrieve a specific transaction |
| DELETE | `/history/{transaction_id}` | Delete a transaction |

### Prediction Example

Request:

```json
{
  "features": {
    "Time": 0,
    "V1": -1.359807,
    "V2": -0.072781,
    "V3": 2.536347,
    "V4": 1.378155,
    "V5": -0.338321,
    "V6": 0.462388,
    "V7": 0.239599,
    "V8": 0.098698,
    "V9": 0.363787,
    "V10": 0.090794,
    "V11": -0.5516,
    "V12": -0.617801,
    "V13": -0.99139,
    "V14": -0.311169,
    "V15": 1.468177,
    "V16": -0.470401,
    "V17": 0.207971,
    "V18": 0.025791,
    "V19": 0.403993,
    "V20": 0.251412,
    "V21": -0.018307,
    "V22": 0.277838,
    "V23": -0.110474,
    "V24": 0.066928,
    "V25": 0.128539,
    "V26": -0.189115,
    "V27": 0.133558,
    "V28": -0.021053,
    "Amount": 149.62
  }
}
```

The API returns a fraud probability, prediction, classification result, and database record ID.

## Frontend Features

- Overview dashboard with transaction statistics.
- Fraud detection interface with JSON transaction input.
- Fraud probability and prediction results.
- Transaction history.
- Analytics dashboard.
- Recent transaction activity.
- Model evaluation metrics.

## Project Structure

```text
fraudShieldAI/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   └── tests/
│       ├── test_api.py
│       └── test_database.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── models/
│   ├── fraud_model.pkl
│   ├── scaler.pkl
│   ├── feature_names.pkl
│   └── threshold.pkl
│
├── notebooks/
│   ├── 01_data_exploration.ipynb
│   ├── 02_data_preprocessing.ipynb
│   └── 03_model_training.ipynb
│
├── dataset/
├── requirements.txt
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3.10+
- Node.js and npm
- MongoDB Atlas account or accessible MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd fraudShieldAI
```

### 2. Set up Python dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a file named `.env` inside the backend directory.

```env
MONGO_URI=your_mongodb_connection_string
```

Never commit your actual MongoDB credentials.

### 4. Start the backend

```bash
cd backend
python -m uvicorn main:app --reload
```

Backend URL: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### 5. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173

### 6. Run backend tests

From the backend directory:

```bash
python -m pytest -v
```

## Model Explainability

SHAP TreeExplainer was used to analyze feature contributions for the trained Random Forest model.

Important features identified include:
- V14
- V12
- V4
- V3
- V11
- V10
- V17
- V16

These contributions explain model behavior, not causal relationships.

## Limitations

- The dataset uses anonymized PCA components rather than real-world transaction attributes.
- The model is trained on a public benchmark dataset.
- Predictions are based on the available dataset features.
- The project is a learning and portfolio prototype, not a production financial fraud prevention system.
- Real-world deployment would require additional transaction features, stronger validation, monitoring, security controls, and compliance measures.

## Future Improvements

- Real-time transaction ingestion.
- More advanced feature engineering.
- Model retraining and drift monitoring.
- Authentication and role-based access control.
- Improved fraud investigation workflows.
- Cloud deployment and production monitoring.

## Testing

The backend currently includes automated API and database tests, covering:
- Successful API requests.
- Input validation.
- Prediction functionality.
- Transaction history and statistics.
- Invalid transaction IDs.
- Database failure handling.

The current backend test suite contains 20 tests.

## Disclaimer

FraudShield AI is an educational and portfolio project. Its predictions should not be used as the sole basis for real financial decisions.

---

**FraudShield AI – Applying Machine Learning to Financial Fraud Detection.**