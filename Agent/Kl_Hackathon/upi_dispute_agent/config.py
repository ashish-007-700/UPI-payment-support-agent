import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # MongoDB Atlas full connection string
    MONGO_URI = os.getenv("MONGO_URI")

    # Database name (fallback if not defined separately)
    DATABASE_NAME = os.getenv("DATABASE_NAME", "UPI_handle")

    # JWT Secret Key for authentication
    JWT_SECRET = os.getenv("JWT_SECRET", "your-secret-key-change-in-production-2026")

    # Business configuration
    MAX_RETRY_COUNT = int(os.getenv("MAX_RETRY_COUNT", 3))

    # Environment mode (optional but useful)
    DEBUG = os.getenv("DEBUG", "True") == "True"
    
    # Member 2's API URLs (Mock Bank & Merchant APIs)
    BANK_API_URL = os.getenv("BANK_API_URL", "http://localhost:5001/bank")
    MERCHANT_API_URL = os.getenv("MERCHANT_API_URL", "http://localhost:5001/merchant")