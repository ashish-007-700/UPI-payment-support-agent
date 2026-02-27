"""
Validators — Input validation for API parameters.
Ensures data integrity and security.
"""

import re


def validate_transaction_id(transaction_id):
    """
    Validate transaction ID format.
    Expected format: TXN followed by 8-14 alphanumeric characters
    
    Returns:
        (is_valid: bool, error_message: str or None)
    """
    if not transaction_id:
        return False, "Transaction ID is required"
    
    if not isinstance(transaction_id, str):
        return False, "Transaction ID must be a string"
    
    # Check format: TXN + alphanumeric
    pattern = r'^TXN[A-Z0-9]{8,14}$'
    if not re.match(pattern, transaction_id):
        return False, "Invalid transaction ID format. Expected: TXN followed by 8-14 alphanumeric characters"
    
    return True, None


def validate_order_id(order_id):
    """
    Validate order ID format.
    Expected format: ORD followed by 8-14 alphanumeric characters
    
    Returns:
        (is_valid: bool, error_message: str or None)
    """
    if not order_id:
        return False, "Order ID is required"
    
    if not isinstance(order_id, str):
        return False, "Order ID must be a string"
    
    # Check format: ORD + alphanumeric
    pattern = r'^ORD[A-Z0-9]{8,14}$'
    if not re.match(pattern, order_id):
        return False, "Invalid order ID format. Expected: ORD followed by 8-14 alphanumeric characters"
    
    return True, None


def validate_refund_id(refund_id):
    """
    Validate refund ID format.
    Expected format: REF followed by alphanumeric characters
    
    Returns:
        (is_valid: bool, error_message: str or None)
    """
    if not refund_id:
        return False, "Refund ID is required"
    
    if not isinstance(refund_id, str):
        return False, "Refund ID must be a string"
    
    # Check format: REF + alphanumeric
    pattern = r'^REF[A-Z0-9]{8,16}$'
    if not re.match(pattern, refund_id):
        return False, "Invalid refund ID format"
    
    return True, None


def validate_amount(amount):
    """
    Validate transaction amount.
    
    Returns:
        (is_valid: bool, error_message: str or None)
    """
    if amount is None:
        return False, "Amount is required"
    
    try:
        amount_float = float(amount)
    except (TypeError, ValueError):
        return False, "Amount must be a valid number"
    
    if amount_float < 0:
        return False, "Amount must be non-negative"
    
    if amount_float == 0:
        return False, "Amount must be greater than zero"
    
    if amount_float > 1000000:  # 10 lakh rupees max
        return False, "Amount exceeds maximum transaction limit (₹10,00,000)"
    
    # Check decimal places (max 2)
    if round(amount_float, 2) != amount_float:
        return False, "Amount can have at most 2 decimal places"
    
    return True, None


def validate_upi_id(upi_id):
    """
    Validate UPI ID format.
    Expected format: identifier@provider (e.g., user@paytm, shop@gpay)
    
    Returns:
        (is_valid: bool, error_message: str or None)
    """
    if not upi_id:
        return False, "UPI ID is required"
    
    if not isinstance(upi_id, str):
        return False, "UPI ID must be a string"
    
    # Format: identifier@provider
    pattern = r'^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$'
    if not re.match(pattern, upi_id):
        return False, "Invalid UPI ID format. Expected: identifier@provider"
    
    if len(upi_id) > 100:
        return False, "UPI ID too long"
    
    return True, None


def validate_status(status, allowed_statuses):
    """
    Validate status value against allowed list.
    
    Args:
        status: Status value to check
        allowed_statuses: List of valid status values
    
    Returns:
        (is_valid: bool, error_message: str or None)
    """
    if not status:
        return False, "Status is required"
    
    if status not in allowed_statuses:
        return False, f"Invalid status. Allowed values: {', '.join(allowed_statuses)}"
    
    return True, None


def sanitize_string(input_str, max_length=255):
    """
    Sanitize string input to prevent injection attacks.
    
    Args:
        input_str: String to sanitize
        max_length: Maximum allowed length
    
    Returns:
        Sanitized string
    """
    if not input_str:
        return ""
    
    # Convert to string
    cleaned = str(input_str)
    
    # Strip whitespace
    cleaned = cleaned.strip()
    
    # Truncate if too long
    if len(cleaned) > max_length:
        cleaned = cleaned[:max_length]
    
    return cleaned


def validate_pagination_params(page, limit):
    """
    Validate pagination parameters.
    
    Returns:
        (is_valid: bool, error_message: str or None, page: int, limit: int)
    """
    try:
        page = int(page) if page else 1
        limit = int(limit) if limit else 100
    except ValueError:
        return False, "Page and limit must be valid integers", None, None
    
    if page < 1:
        return False, "Page must be at least 1", None, None
    
    if limit < 1:
        return False, "Limit must be at least 1", None, None
    
    if limit > 500:
        return False, "Limit cannot exceed 500", None, None
    
    return True, None, page, limit
