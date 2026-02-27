from flask import Blueprint, request
import jwt
from datetime import datetime, timedelta
from functools import wraps

from models.user_model import create_user, get_user_by_email, verify_password, get_user_by_id
from utils.helpers import success_response, error_response
from config import Config

auth_bp = Blueprint('auth', __name__)


# ---------------------------------------------------------
# JWT Token Generation
# ---------------------------------------------------------
def generate_token(user_id, email):
    """
    Generate JWT token for authenticated user.
    """
    payload = {
        'user_id': user_id,
        'email': email,
        'exp': datetime.utcnow() + timedelta(days=7),  # Token expires in 7 days
        'iat': datetime.utcnow()
    }
    
    token = jwt.encode(payload, Config.JWT_SECRET, algorithm='HS256')
    return token


# ---------------------------------------------------------
# JWT Token Verification Decorator
# ---------------------------------------------------------
def token_required(f):
    """
    Decorator to protect routes with JWT authentication.
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        
        # Get token from Authorization header
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            try:
                token = auth_header.split(" ")[1]  # Expected format: "Bearer <token>"
            except IndexError:
                return error_response("Invalid token format", 401)
        
        if not token:
            return error_response("Authentication token is missing", 401)
        
        try:
            # Decode token
            payload = jwt.decode(token, Config.JWT_SECRET, algorithms=['HS256'])
            current_user = get_user_by_id(payload['user_id'])
            
            if not current_user:
                return error_response("User not found", 401)
            
            # Remove password from user object
            current_user.pop('password', None)
            current_user.pop('_id', None)
            
        except jwt.ExpiredSignatureError:
            return error_response("Token has expired", 401)
        except jwt.InvalidTokenError:
            return error_response("Invalid token", 401)
        
        return f(current_user, *args, **kwargs)
    
    return decorated


# ---------------------------------------------------------
# REGISTER Route
# ---------------------------------------------------------
@auth_bp.route("/register", methods=["POST"])
def register():
    """
    Register a new user.
    Expected: { "name": "...", "email": "...", "password": "..." }
    """
    data = request.json
    
    # Validate input
    if not data:
        return error_response("Request body is required")
    
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    
    if not name or not email or not password:
        return error_response("Name, email, and password are required")
    
    # Validate email format (basic check)
    if '@' not in email or '.' not in email:
        return error_response("Invalid email format")
    
    # Validate password length
    if len(password) < 6:
        return error_response("Password must be at least 6 characters")
    
    # Create user
    user_id = create_user(data)
    
    if not user_id:
        return error_response("Email already registered", 409)
    
    # Generate token
    token = generate_token(user_id, email)
    
    return success_response(
        "User registered successfully",
        {
            "user_id": user_id,
            "name": name,
            "email": email,
            "token": token
        }
    )


# ---------------------------------------------------------
# LOGIN Route
# ---------------------------------------------------------
@auth_bp.route("/login", methods=["POST"])
def login():
    """
    Login user and return JWT token.
    Expected: { "email": "...", "password": "..." }
    """
    data = request.json
    
    # Validate input
    if not data:
        return error_response("Request body is required")
    
    email = data.get("email")
    password = data.get("password")
    
    if not email or not password:
        return error_response("Email and password are required")
    
    # Get user from database
    user = get_user_by_email(email)
    
    if not user:
        return error_response("Invalid email or password", 401)
    
    # Verify password
    if not verify_password(password, user['password']):
        return error_response("Invalid email or password", 401)
    
    # Check if user is active
    if not user.get('is_active', True):
        return error_response("Account is deactivated", 403)
    
    # Generate token
    token = generate_token(user['user_id'], user['email'])
    
    return success_response(
        "Login successful",
        {
            "user_id": user['user_id'],
            "name": user['name'],
            "email": user['email'],
            "token": token
        }
    )


# ---------------------------------------------------------
# GET CURRENT USER (Protected Route Example)
# ---------------------------------------------------------
@auth_bp.route("/me", methods=["GET"])
@token_required
def get_current_user(current_user):
    """
    Get current authenticated user details.
    Requires valid JWT token in Authorization header.
    """
    return success_response(
        "User details retrieved",
        current_user
    )


# ---------------------------------------------------------
# LOGOUT Route (Optional - client-side token removal)
# ---------------------------------------------------------
@auth_bp.route("/logout", methods=["POST"])
@token_required
def logout(current_user):
    """
    Logout user (mainly for logging purposes).
    Token should be removed on client-side.
    """
    return success_response(
        "Logout successful",
        {"message": "Please remove token from client"}
    )
