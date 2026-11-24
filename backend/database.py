
import os
from pymongo import MongoClient
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get MongoDB connection string
MONGO_URI = os.getenv("MONGO_URI")

if not MONGO_URI:
    raise RuntimeError("MONGO_URI is not configured in the .env file")

# Create MongoDB client
client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=5000,
    connectTimeoutMS=5000
)

# Select database and collection
db = client["fraudshield"]
predictions_collection = db["predictions"]


def check_database_connection():
    """Check whether MongoDB is reachable."""
    try:
        client.admin.command("ping")
        return True
    except Exception:
        return False
