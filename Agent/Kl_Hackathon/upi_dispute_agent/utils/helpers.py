# utils/helpers.py

import uuid
from datetime import datetime


def generate_id(prefix: str) -> str:
    """
    Generate a unique ID with a prefix.
    Example: DSP_8F3A91BC
    """
    return f"{prefix}_{uuid.uuid4().hex[:8].upper()}"


def current_timestamp() -> str:
    """
    Returns current UTC timestamp in ISO format.
    """
    return datetime.utcnow().isoformat()


def success_response(message: str, data: dict = None) -> dict:
    """
    Standard success response format.
    """
    return {
        "success": True,
        "message": message,
        "data": data,
        "timestamp": current_timestamp()
    }


def error_response(message: str, status_code: int = 400) -> tuple:
    """
    Standard error response format.
    Returns (response_dict, status_code)
    """
    return {
        "success": False,
        "error": message,
        "timestamp": current_timestamp()
    }, status_code


def log_message(stage: str, transaction_id: str, message: str) -> str:
    """
    Standard formatted log message.
    """
    return f"[{stage}] TXN:{transaction_id} → {message}"