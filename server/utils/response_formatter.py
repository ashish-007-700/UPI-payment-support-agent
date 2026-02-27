"""
Response Formatter — Standardizes all API responses.
Ensures consistent format across all bank and merchant endpoints.
"""

from datetime import datetime, timezone


def success_response(data, message=None):
    """
    Format a successful API response.
    
    Args:
        data: The response data (dict or list)
        message: Optional success message
    
    Returns:
        Standardized success response dict
    """
    response = {
        "success": True,
        "data": data,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    
    if message:
        response["message"] = message
    
    return response


def error_response(error_message, error_code=None, details=None):
    """
    Format an error API response.
    
    Args:
        error_message: Human-readable error message
        error_code: Optional error code (e.g., "TXN_NOT_FOUND")
        details: Optional additional error details
    
    Returns:
        Standardized error response dict
    """
    response = {
        "success": False,
        "error": error_message,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    
    if error_code:
        response["error_code"] = error_code
    
    if details:
        response["details"] = details
    
    return response


def paginated_response(items, total_count, page=1, limit=100):
    """
    Format a paginated list response.
    
    Args:
        items: List of items for current page
        total_count: Total number of items
        page: Current page number
        limit: Items per page
    
    Returns:
        Standardized paginated response dict
    """
    total_pages = (total_count + limit - 1) // limit  # Ceiling division
    
    return {
        "success": True,
        "data": items,
        "pagination": {
            "page": page,
            "limit": limit,
            "total_items": total_count,
            "total_pages": total_pages,
            "has_next": page < total_pages,
            "has_prev": page > 1
        },
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


def list_response(items, count=None):
    """
    Format a simple list response.
    
    Args:
        items: List of items
        count: Optional item count (will be calculated if not provided)
    
    Returns:
        Standardized list response dict
    """
    if count is None:
        count = len(items)
    
    return {
        "success": True,
        "count": count,
        "data": items,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


def validation_error_response(field, message):
    """
    Format a validation error response.
    
    Args:
        field: Field name that failed validation
        message: Validation error message
    
    Returns:
        Standardized validation error response dict
    """
    return error_response(
        error_message=f"Validation error: {message}",
        error_code="VALIDATION_ERROR",
        details={"field": field, "message": message}
    )


def not_found_response(resource_type, resource_id):
    """
    Format a 404 not found response.
    
    Args:
        resource_type: Type of resource (e.g., "Transaction", "Order")
        resource_id: ID that wasn't found
    
    Returns:
        Standardized not found response dict
    """
    return error_response(
        error_message=f"{resource_type} not found",
        error_code="NOT_FOUND",
        details={"resource_type": resource_type, "resource_id": resource_id}
    )
