from database.db import db
from datetime import datetime
import bcrypt
import uuid

collection = db["users"]


# ---------------------------------------------------------
# Create User (Register)
# ---------------------------------------------------------
def create_user(data):
    """
    Creates a new user with hashed password.
    Returns user_id on success, None if email already exists.
    """
    email = data.get("email")
    
    # Check if user already exists
    if collection.find_one({"email": email}):
        return None
    
    # Generate unique user ID
    user_id = f"USER{uuid.uuid4().hex[:8].upper()}"
    
    # Hash password
    password = data.get("password")
    hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
    
    user = {
        "user_id": user_id,
        "name": data.get("name"),
        "email": email,
        "password": hashed_password,
        "created_at": datetime.utcnow(),
        "is_active": True
    }
    
    collection.insert_one(user)
    
    return user_id


# ---------------------------------------------------------
# Get User by Email
# ---------------------------------------------------------
def get_user_by_email(email):
    """
    Fetch a user by email.
    """
    if not email:
        return None
    
    return collection.find_one({"email": email})


# ---------------------------------------------------------
# Get User by ID
# ---------------------------------------------------------
def get_user_by_id(user_id):
    """
    Fetch a user by user_id.
    """
    if not user_id:
        return None
    
    return collection.find_one({"user_id": user_id})


# ---------------------------------------------------------
# Verify Password
# ---------------------------------------------------------
def verify_password(plain_password, hashed_password):
    """
    Verify a plain password against a hashed password.
    """
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password)


# ---------------------------------------------------------
# Update User (Optional - for future use)
# ---------------------------------------------------------
def update_user(user_id, update_data):
    """
    Update user information.
    """
    collection.update_one(
        {"user_id": user_id},
        {"$set": update_data}
    )
    
    return True
