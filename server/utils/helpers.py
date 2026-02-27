"""
Helpers — Common utility functions used across the application.
"""

from datetime import datetime, timezone, timedelta
import random
import string


def generate_transaction_id():
    """Generate a unique transaction ID."""
    timestamp = datetime.now().strftime("%Y%m%d")
    random_suffix = ''.join(random.choices(string.digits, k=3))
    return f"TXN{timestamp}{random_suffix}"


def generate_order_id():
    """Generate a unique order ID."""
    timestamp = datetime.now().strftime("%Y%m%d")
    random_suffix = ''.join(random.choices(string.digits, k=3))
    return f"ORD{timestamp}{random_suffix}"


def generate_refund_id():
    """Generate a unique refund ID."""
    random_suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=12))
    return f"REF{random_suffix}"


def format_currency(amount, currency="INR"):
    """
    Format amount as currency string.
    
    Args:
        amount: Numeric amount
        currency: Currency code (default: INR)
    
    Returns:
        Formatted string (e.g., "₹1,500.00")
    """
    if currency == "INR":
        return f"₹{amount:,.2f}"
    else:
        return f"{amount:,.2f} {currency}"


def calculate_time_difference(start_time_iso, end_time_iso=None):
    """
    Calculate time difference between two ISO timestamps.
    
    Args:
        start_time_iso: Start time in ISO format
        end_time_iso: End time in ISO format (default: now)
    
    Returns:
        Dictionary with time difference details
    """
    start = datetime.fromisoformat(start_time_iso.replace('Z', '+00:00'))
    
    if end_time_iso:
        end = datetime.fromisoformat(end_time_iso.replace('Z', '+00:00'))
    else:
        end = datetime.now(timezone.utc)
    
    delta = end - start
    
    total_seconds = int(delta.total_seconds())
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    
    return {
        "total_seconds": total_seconds,
        "hours": hours,
        "minutes": minutes,
        "seconds": seconds,
        "human_readable": format_time_delta(total_seconds)
    }


def format_time_delta(total_seconds):
    """
    Format time difference in human-readable format.
    
    Args:
        total_seconds: Total seconds
    
    Returns:
        Human-readable string (e.g., "2 hours 30 minutes")
    """
    if total_seconds < 60:
        return f"{total_seconds} seconds"
    elif total_seconds < 3600:
        minutes = total_seconds // 60
        return f"{minutes} minute{'s' if minutes != 1 else ''}"
    elif total_seconds < 86400:
        hours = total_seconds // 3600
        minutes = (total_seconds % 3600) // 60
        if minutes > 0:
            return f"{hours} hour{'s' if hours != 1 else ''} {minutes} minute{'s' if minutes != 1 else ''}"
        return f"{hours} hour{'s' if hours != 1 else ''}"
    else:
        days = total_seconds // 86400
        return f"{days} day{'s' if days != 1 else ''}"


def get_timestamp():
    """Get current timestamp in ISO format with UTC timezone."""
    return datetime.now(timezone.utc).isoformat()


def parse_timestamp(timestamp_str):
    """
    Parse ISO timestamp string to datetime object.
    
    Args:
        timestamp_str: ISO format timestamp string
    
    Returns:
        datetime object or None if invalid
    """
    try:
        return datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
    except (ValueError, AttributeError):
        return None


def is_business_hours():
    """
    Check if current time is during business hours (9 AM - 6 PM IST).
    For demo purposes only.
    
    Returns:
        Boolean
    """
    now = datetime.now(timezone.utc)
    ist_offset = timedelta(hours=5, minutes=30)
    ist_time = now + ist_offset
    
    hour = ist_time.hour
    return 9 <= hour < 18


def mask_account_number(account_number):
    """
    Mask account number for security.
    Shows only last 4 digits.
    
    Args:
        account_number: Full account number
    
    Returns:
        Masked account number (e.g., "XXXX1234")
    """
    if not account_number or len(account_number) < 4:
        return "XXXX"
    
    return "X" * (len(account_number) - 4) + account_number[-4:]


def mask_upi_id(upi_id):
    """
    Mask UPI ID for security.
    Shows only first 2 chars and provider.
    
    Args:
        upi_id: Full UPI ID (e.g., "user123@paytm")
    
    Returns:
        Masked UPI ID (e.g., "us***@paytm")
    """
    if not upi_id or '@' not in upi_id:
        return "***@***"
    
    identifier, provider = upi_id.split('@', 1)
    
    if len(identifier) <= 2:
        masked_identifier = identifier
    else:
        masked_identifier = identifier[:2] + "***"
    
    return f"{masked_identifier}@{provider}"


def truncate_text(text, max_length=50, suffix="..."):
    """
    Truncate text to specified length.
    
    Args:
        text: Text to truncate
        max_length: Maximum length
        suffix: Suffix to add if truncated
    
    Returns:
        Truncated text
    """
    if not text or len(text) <= max_length:
        return text
    
    return text[:max_length - len(suffix)] + suffix


def get_risk_score(amount, transaction_type="PAYMENT"):
    """
    Calculate a simple risk score for a transaction.
    For demo purposes only.
    
    Args:
        amount: Transaction amount
        transaction_type: Type of transaction
    
    Returns:
        Risk score (0-100)
    """
    score = 0
    
    # Amount-based risk
    if amount > 50000:
        score += 40
    elif amount > 10000:
        score += 20
    elif amount > 5000:
        score += 10
    
    # Type-based risk
    if transaction_type == "REFUND":
        score += 10
    
    # Random variations for demo
    score += random.randint(0, 20)
    
    return min(score, 100)
