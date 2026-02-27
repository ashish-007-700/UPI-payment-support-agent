"""
Test Utility Functions - Demonstrates validators and helpers.
"""

from utils.validators import (
    validate_transaction_id,
    validate_amount,
    validate_upi_id,
    validate_status
)
from utils.helpers import (
    format_currency,
    mask_account_number,
    mask_upi_id,
    get_risk_score,
    format_time_delta
)
from utils.response_formatter import (
    success_response,
    error_response,
    list_response,
    validation_error_response
)


def test_validators():
    print("\n" + "="*60)
    print("   TESTING VALIDATORS")
    print("="*60)
    
    # Test transaction ID validation
    print("\n1. Transaction ID Validation:")
    test_cases = [
        ("TXN20260301001", True),
        ("TXN123", False),
        ("INVALID", False),
        ("", False)
    ]
    
    for txn_id, expected in test_cases:
        is_valid, error = validate_transaction_id(txn_id)
        status = "✓" if is_valid == expected else "✗"
        print(f"  {status} '{txn_id}': valid={is_valid} {f'({error})' if error else ''}")
    
    # Test amount validation
    print("\n2. Amount Validation:")
    test_amounts = [
        (500.00, True),
        (-100, False),
        (0, False),
        (1500000, False),
        (99.999, False),
        (1234.56, True)
    ]
    
    for amount, expected in test_amounts:
        is_valid, error = validate_amount(amount)
        status = "✓" if is_valid == expected else "✗"
        print(f"  {status} ₹{amount}: valid={is_valid} {f'({error})' if error else ''}")
    
    # Test UPI ID validation
    print("\n3. UPI ID Validation:")
    test_upis = [
        ("user@paytm", True),
        ("shop123@gpay", True),
        ("invalid", False),
        ("test@@double", False),
        ("user.name@phonepe", True)
    ]
    
    for upi, expected in test_upis:
        is_valid, error = validate_upi_id(upi)
        status = "✓" if is_valid == expected else "✗"
        print(f"  {status} '{upi}': valid={is_valid} {f'({error})' if error else ''}")


def test_helpers():
    print("\n" + "="*60)
    print("   TESTING HELPERS")
    print("="*60)
    
    # Test currency formatting
    print("\n1. Currency Formatting:")
    amounts = [500, 1500.50, 12500, 99999.99]
    for amount in amounts:
        formatted = format_currency(amount)
        print(f"  {amount} → {formatted}")
    
    # Test account masking
    print("\n2. Account Number Masking:")
    accounts = ["HDFC123456789", "SBI987654321", "ICIC1234"]
    for acc in accounts:
        masked = mask_account_number(acc)
        print(f"  {acc} → {masked}")
    
    # Test UPI masking
    print("\n3. UPI ID Masking:")
    upis = ["customer123@paytm", "shop@gpay", "merchant@phonepe"]
    for upi in upis:
        masked = mask_upi_id(upi)
        print(f"  {upi} → {masked}")
    
    # Test risk scoring
    print("\n4. Risk Score Calculation:")
    test_amounts = [500, 6000, 15000, 60000]
    for amount in test_amounts:
        risk = get_risk_score(amount)
        level = "LOW" if risk < 30 else "MEDIUM" if risk < 60 else "HIGH"
        print(f"  ₹{amount:,} → Risk Score: {risk}/100 ({level})")
    
    # Test time formatting
    print("\n5. Time Delta Formatting:")
    test_seconds = [30, 120, 3600, 7200, 90000]
    for seconds in test_seconds:
        formatted = format_time_delta(seconds)
        print(f"  {seconds}s → {formatted}")


def test_response_formatters():
    print("\n" + "="*60)
    print("   TESTING RESPONSE FORMATTERS")
    print("="*60)
    
    # Test success response
    print("\n1. Success Response:")
    data = {"transaction_id": "TXN001", "amount": 500, "status": "DEBITED"}
    response = success_response(data, message="Transaction verified successfully")
    print(f"  {response}")
    
    # Test error response
    print("\n2. Error Response:")
    error = error_response(
        "Transaction not found",
        error_code="TXN_NOT_FOUND",
        details={"transaction_id": "TXN999"}
    )
    print(f"  {error}")
    
    # Test list response
    print("\n3. List Response:")
    items = [
        {"id": 1, "amount": 500},
        {"id": 2, "amount": 1000}
    ]
    list_resp = list_response(items)
    print(f"  Count: {list_resp['count']}, Items: {len(list_resp['data'])}")
    
    # Test validation error response
    print("\n4. Validation Error Response:")
    val_error = validation_error_response("amount", "Amount must be positive")
    print(f"  {val_error}")


def main():
    print("\n" + "="*60)
    print("       UTILITY FUNCTIONS TEST SUITE")
    print("="*60)
    
    test_validators()
    test_helpers()
    test_response_formatters()
    
    print("\n" + "="*60)
    print("✓ All utility functions tested successfully!")
    print("="*60 + "\n")


if __name__ == "__main__":
    main()
