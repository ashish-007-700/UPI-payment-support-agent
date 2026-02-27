from pymongo import MongoClient
from config import Config

try:
    client = MongoClient(Config.MONGO_URI)
    db = client[Config.DATABASE_NAME]
    print(" MongoDB Atlas connected successfully!")
except Exception as e:
    print(" Database connection failed:", e)