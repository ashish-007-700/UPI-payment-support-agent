def decide(bank_data, merchant_data):
    """
    AI Decision Matrix for UPI Dispute Resolution.
    Acts as mediator between bank and merchant payment verification.
    
    Args:
        bank_data: Dict with keys: status, amount, sender_upi, receiver_upi, timestamp
        merchant_data: Dict with keys: payment_status, amount
    
    Returns:
        str: "REFUND", "NO_REFUND", or "MANUAL_REVIEW"
    """
    
    # Handle API failures
    if not bank_data or not merchant_data:
        return "MANUAL_REVIEW"
    
    bank_status = bank_data.get("status")
    amount = bank_data.get("amount", 0)
    payment_status = merchant_data.get("payment_status")
    
    # High-value transaction check (>10,000 requires manual review)
    if amount > 10000:
        return "MANUAL_REVIEW"
    
    # Case 0: Already refunded → No further action needed
    if bank_status == "REFUNDED":
        return "NO_REFUND"
    
    # Case 1: Transaction still processing at either end
    if bank_status == "PENDING" or payment_status == "PENDING":
        return "MANUAL_REVIEW"
    
    # Case 2: Mismatch - merchant received but bank not debited (fraud/error)
    if bank_status == "NOT_DEBITED" and payment_status == "RECEIVED":
        return "MANUAL_REVIEW"
    
    # Case 3: Money debited but merchant did NOT receive → Clear refund case
    if bank_status == "DEBITED" and payment_status == "NOT_RECEIVED":
        return "REFUND"
    
    # Case 4: Both sides confirm payment successful → No refund needed
    if bank_status == "DEBITED" and payment_status == "RECEIVED":
        return "NO_REFUND"
    
    # Case 5: Money never debited, merchant didn't receive → No refund needed
    if bank_status == "NOT_DEBITED" and payment_status == "NOT_RECEIVED":
        return "NO_REFUND"
    
    # Default: Any unclear case goes to manual review
    return "MANUAL_REVIEW"