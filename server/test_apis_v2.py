"""
Comprehensive API Test Suite for Mock Bank & Merchant APIs
Tests all endpoints with various scenarios
"""

import requests
import time
from datetime import datetime

# Base URL
BASE_URL = "http://localhost:5001"

# Test counters
tests_passed = 0
tests_failed = 0
test_results = []

def print_header(text):
    """Print formatted header"""
    print("\n" + "="*60)
    print(f"   {text}")
    print("="*60)

def print_test(test_name, passed, details=""):
    """Print test result"""
    global tests_passed, tests_failed
    symbol = "✓" if passed else "✗"
    status = "PASS" if passed else "FAIL"
    
    if passed:
        tests_passed += 1
    else:
        tests_failed += 1
    
    test_results.append({
        'test': test_name,
        'passed': passed,
        'details': details
    })
    
    print(f"  {symbol} {test_name}: {status}")
    if details and not passed:
        print(f"    Details: {details}")

def test_bank_verify():
    """Test Bank Verify Transaction Endpoint"""
    print_header("TESTING BANK API - VERIFY TRANSACTION")
    
    # Test 1: Valid transaction (Money Lost scenario)
    try:
        response = requests.get(
            f"{BASE_URL}/bank/verify/TXN20260301001",
            timeout=10
        )
        passed = (response.status_code == 200 and 
                 response.json().get('success') == True and
                 response.json()['data']['status'] == 'DEBITED')
        print_test("Verify valid transaction (TXN20260301001)", passed, 
                  f"Status: {response.status_code}")
    except Exception as e:
        print_test("Verify valid transaction", False, str(e))
    
    # Test 2: Transaction not found
    try:
        response = requests.get(
            f"{BASE_URL}/bank/verify/TXN99999999",
            timeout=10
        )
        passed = (response.status_code == 404 and 
                 response.json().get('success') == False)
        print_test("Verify non-existent transaction", passed,
                  f"Status: {response.status_code}")
    except Exception as e:
        print_test("Verify non-existent transaction", False, str(e))
    
    # Test 3: Invalid transaction format
    try:
        response = requests.get(
            f"{BASE_URL}/bank/verify/INVALID",
            timeout=10
        )
        passed = (response.status_code == 404)
        print_test("Verify with invalid transaction_id", passed,
                  f"Status: {response.status_code}")
    except Exception as e:
        print_test("Verify with invalid transaction_id", False, str(e))

def test_bank_check_debit():
    """Test Bank Check Debit Endpoint"""
    print_header("TESTING BANK API - CHECK DEBIT")
    
    # Test 1: Debited transaction
    try:
        response = requests.get(
            f"{BASE_URL}/bank/check-debit/TXN20260301001",
            timeout=10
        )
        passed = (response.status_code == 200 and 
                 response.json().get('success') == True and
                 response.json()['data']['debited'] == True)
        print_test("Check debited transaction", passed,
                  f"Debited: {response.json()['data']['debited']}")
    except Exception as e:
        print_test("Check debited transaction", False, str(e))
    
    # Test 2: Not debited transaction
    try:
        response = requests.get(
            f"{BASE_URL}/bank/check-debit/TXN20260301003",
            timeout=10
        )
        passed = (response.status_code == 200 and 
                 response.json().get('success') == True and
                 response.json()['data']['debited'] == False)
        print_test("Check not debited transaction", passed,
                  f"Debited: {response.json()['data']['debited']}")
    except Exception as e:
        print_test("Check not debited transaction", False, str(e))

def test_bank_initiate_refund():
    """Test Bank Initiate Refund Endpoint"""
    print_header("TESTING BANK API - INITIATE REFUND")
    
    # Test 1: Valid refund initiation
    try:
        response = requests.post(
            f"{BASE_URL}/bank/initiate-refund",
            json={
                "transaction_id": "TXN20260301001",
                "amount": 500.00,
                "reason": "Automated test refund"
            },
            timeout=10
        )
        passed = (response.status_code == 200 and 
                 response.json().get('success') == True and
                 'refund_id' in response.json()['data'])
        refund_id = response.json()['data'].get('refund_id', 'N/A') if passed else 'N/A'
        print_test("Initiate valid refund", passed,
                  f"Refund ID: {refund_id}")
    except Exception as e:
        print_test("Initiate valid refund", False, str(e))
    
    # Test 2: Refund with invalid amount
    try:
        response = requests.post(
            f"{BASE_URL}/bank/initiate-refund",
            json={
                "transaction_id": "TXN20260301001",
                "amount": -100,
                "reason": "Invalid amount"
            },
            timeout=10
        )
        passed = (response.status_code == 400)
        print_test("Initiate refund with negative amount", passed,
                  f"Status: {response.status_code}")
    except Exception as e:
        print_test("Initiate refund with negative amount", False, str(e))

def test_bank_refund_status():
    """Test Bank Refund Status Endpoint"""
    print_header("TESTING BANK API - REFUND STATUS")
    
    # First initiate a refund to get a refund_id
    try:
        init_response = requests.post(
            f"{BASE_URL}/bank/initiate-refund",
            json={
                "transaction_id": "TXN20260301002",
                "amount": 1000.00,
                "reason": "Test refund for status check"
            },
            timeout=10
        )
        
        if init_response.json().get('success'):
            refund_id = init_response.json()['data']['refund_id']
            
            # Test: Check refund status
            response = requests.get(
                f"{BASE_URL}/bank/refund-status/{refund_id}",
                timeout=10
            )
            passed = (response.status_code == 200 and 
                     response.json().get('success') == True and
                     response.json()['data']['refund_status'] == 'PROCESSING')
            print_test("Check refund status", passed,
                      f"Status: {response.json()['data']['refund_status']}")
        else:
            print_test("Check refund status", False, "Could not initiate refund")
    except Exception as e:
        print_test("Check refund status", False, str(e))
    
    # Test: Non-existent refund
    try:
        response = requests.get(
            f"{BASE_URL}/bank/refund-status/REF999999",
            timeout=10
        )
        passed = (response.status_code == 404)
        print_test("Check non-existent refund status", passed,
                  f"Status: {response.status_code}")
    except Exception as e:
        print_test("Check non-existent refund status", False, str(e))

def test_bank_complete_refund():
    """Test Bank Complete Refund Endpoint"""
    print_header("TESTING BANK API - COMPLETE REFUND")
    
    # First initiate a refund
    try:
        init_response = requests.post(
            f"{BASE_URL}/bank/initiate-refund",
            json={
                "transaction_id": "TXN20260301007",
                "amount": 750.00,
                "reason": "Test refund completion"
            },
            timeout=10
        )
        
        if init_response.json().get('success'):
            refund_id = init_response.json()['data']['refund_id']
            
            # Test: Complete the refund
            response = requests.post(
                f"{BASE_URL}/bank/complete-refund",
                json={"refund_id": refund_id},
                timeout=10
            )
            passed = (response.status_code == 200 and 
                     response.json().get('success') == True and
                     response.json()['data']['status'] == 'COMPLETED')
            print_test("Complete refund", passed,
                      f"Status: {response.json()['data']['status']}")
        else:
            print_test("Complete refund", False, "Could not initiate refund")
    except Exception as e:
        print_test("Complete refund", False, str(e))

def test_bank_list_transactions():
    """Test Bank List Transactions Endpoint"""
    print_header("TESTING BANK API - LIST TRANSACTIONS")
    
    # Test 1: Get all transactions
    try:
        response = requests.get(f"{BASE_URL}/bank/transactions", timeout=10)
        passed = (response.status_code == 200 and 
                 response.json().get('success') == True and
                 len(response.json()['data']) > 0)
        count = len(response.json()['data'])
        print_test("List all transactions", passed,
                  f"Found {count} transactions")
    except Exception as e:
        print_test("List all transactions", False, str(e))
    
    # Test 2: Filter by status
    try:
        response = requests.get(
            f"{BASE_URL}/bank/transactions",
            params={"status": "DEBITED"},
            timeout=10
        )
        passed = (response.status_code == 200 and 
                 response.json().get('success') == True)
        count = len(response.json()['data'])
        print_test("Filter transactions by status", passed,
                  f"Found {count} DEBITED transactions")
    except Exception as e:
        print_test("Filter transactions by status", False, str(e))

def test_merchant_verify_payment():
    """Test Merchant Verify Payment Endpoint"""
    print_header("TESTING MERCHANT API - VERIFY PAYMENT")
    
    # Test 1: Valid payment verification
    try:
        response = requests.get(
            f"{BASE_URL}/merchant/verify-payment/TXN20260301002",
            timeout=10
        )
        passed = (response.status_code == 200 and 
                 response.json().get('success') == True and
                 response.json()['data']['payment_status'] == 'RECEIVED')
        print_test("Verify valid payment", passed,
                  f"Payment status: {response.json()['data']['payment_status']}")
    except Exception as e:
        print_test("Verify valid payment", False, str(e))
    
    # Test 2: Payment not found
    try:
        response = requests.get(
            f"{BASE_URL}/merchant/verify-payment/TXN99999999",
            timeout=10
        )
        passed = (response.status_code == 404)
        print_test("Verify non-existent payment", passed,
                  f"Status: {response.status_code}")
    except Exception as e:
        print_test("Verify non-existent payment", False, str(e))

def test_merchant_order_status():
    """Test Merchant Order Status Endpoint"""
    print_header("TESTING MERCHANT API - ORDER STATUS")
    
    # Test 1: Valid order status
    try:
        response = requests.get(
            f"{BASE_URL}/merchant/order-status/ORD20260301002",
            timeout=10
        )
        passed = (response.status_code == 200 and 
                 response.json().get('success') == True and
                 'payment_status' in response.json()['data'])
        print_test("Get valid order status", passed,
                  f"Payment status: {response.json()['data']['payment_status']}")
    except Exception as e:
        print_test("Get valid order status", False, str(e))
    
    # Test 2: Order not found
    try:
        response = requests.get(
            f"{BASE_URL}/merchant/order-status/ORD99999999",
            timeout=10
        )
        passed = (response.status_code == 404)
        print_test("Get non-existent order status", passed,
                  f"Status: {response.status_code}")
    except Exception as e:
        print_test("Get non-existent order status", False, str(e))

def test_merchant_confirm_receipt():
    """Test Merchant Confirm Receipt Endpoint"""
    print_header("TESTING MERCHANT API - CONFIRM RECEIPT")
    
    # Test: Confirm payment receipt
    try:
        response = requests.post(
            f"{BASE_URL}/merchant/confirm-receipt",
            json={"transaction_id": "TXN20260301003"},
            timeout=10
        )
        passed = (response.status_code == 200 and 
                 response.json().get('success') == True and
                 response.json()['data']['acknowledged'] == True)
        print_test("Confirm payment receipt", passed,
                  f"Acknowledged: {response.json()['data']['acknowledged']}")
    except Exception as e:
        print_test("Confirm payment receipt", False, str(e))

def test_merchant_list_orders():
    """Test Merchant List Orders Endpoint"""
    print_header("TESTING MERCHANT API - LIST ORDERS")
    
    # Test 1: Get all orders
    try:
        response = requests.get(f"{BASE_URL}/merchant/orders", timeout=10)
        passed = (response.status_code == 200 and 
                 response.json().get('success') == True and
                 len(response.json()['data']) > 0)
        count = len(response.json()['data'])
        print_test("List all orders", passed,
                  f"Found {count} orders")
    except Exception as e:
        print_test("List all orders", False, str(e))
    
    # Test 2: Filter by payment status
    try:
        response = requests.get(
            f"{BASE_URL}/merchant/orders",
            params={"payment_status": "PAID"},
            timeout=10
        )
        passed = (response.status_code == 200 and 
                 response.json().get('success') == True)
        count = len(response.json()['data'])
        print_test("Filter orders by payment status", passed,
                  f"Found {count} PAID orders")
    except Exception as e:
        print_test("Filter orders by payment status", False, str(e))

def test_integration_flow():
    """Test complete integration flow"""
    print_header("TESTING INTEGRATION FLOW")
    
    print("\n  Scenario: User reports failed UPI transaction")
    print("  Flow: Verify bank debit → Check merchant payment → Initiate refund\n")
    
    try:
        # Step 1: Verify transaction at bank
        print("  Step 1: Checking bank transaction status...")
        bank_response = requests.get(
            f"{BASE_URL}/bank/verify/TXN20260301008",
            timeout=10
        )
        bank_debited = bank_response.json()['data']['status'] == 'DEBITED'
        print(f"    → Bank status: {bank_response.json()['data']['status']}")
        
        # Step 2: Check merchant payment
        print("  Step 2: Checking merchant payment status...")
        merchant_response = requests.get(
            f"{BASE_URL}/merchant/verify-payment/TXN20260301008",
            timeout=10
        )
        merchant_received = merchant_response.json()['data']['payment_status'] == 'RECEIVED'
        print(f"    → Merchant payment status: {merchant_response.json()['data']['payment_status']}")
        
        # Step 3: Decision logic
        print("  Step 3: Applying resolution logic...")
        if bank_debited and not merchant_received:
            print("    → Issue detected: Money debited but not received")
            print("    → Action: Initiating refund...")
            
            refund_response = requests.post(
                f"{BASE_URL}/bank/initiate-refund",
                json={
                    "transaction_id": "TXN20260301008",
                    "amount": bank_response.json()['data']['amount'],
                    "reason": "Payment not received by merchant"
                },
                timeout=10
            )
            
            if refund_response.json().get('success'):
                refund_id = refund_response.json()['data']['refund_id']
                print(f"    → Refund initiated: {refund_id}")
                
                # Complete refund
                complete_response = requests.post(
                    f"{BASE_URL}/bank/complete-refund",
                    json={"refund_id": refund_id},
                    timeout=10
                )
                
                if complete_response.json()['data']['status'] == 'COMPLETED':
                    print(f"    → Refund completed successfully")
                    print_test("Integration flow (Money Lost scenario)", True,
                              "Full flow completed: Verify → Detect → Refund → Complete")
                else:
                    print_test("Integration flow", False, "Refund completion failed")
            else:
                print_test("Integration flow", False, "Refund initiation failed")
        else:
            print_test("Integration flow", False, "Unexpected scenario state")
            
    except Exception as e:
        print_test("Integration flow", False, str(e))

def test_realistic_timing():
    """Test realistic network delays"""
    print_header("TESTING REALISTIC DELAYS")
    
    # Test response times
    try:
        start = time.time()
        response = requests.get(
            f"{BASE_URL}/bank/verify/TXN20260301006",
            timeout=10
        )
        elapsed = time.time() - start
        
        # Should have delay between 100ms and 6s
        passed = (0.1 <= elapsed <= 7.0 and response.status_code == 200)
        print_test("Realistic network delay", passed,
                  f"Response time: {elapsed:.2f}s")
        
        # Check for warnings on high-value transactions
        if response.json().get('data', {}).get('warnings'):
            print(f"    → Warnings detected: {response.json()['data']['warnings']}")
            
    except Exception as e:
        print_test("Realistic network delay", False, str(e))

def print_summary():
    """Print test summary"""
    print_header("TEST SUMMARY")
    
    total_tests = tests_passed + tests_failed
    pass_rate = (tests_passed / total_tests * 100) if total_tests > 0 else 0
    
    print(f"\n  Total Tests: {total_tests}")
    print(f"  Passed: {tests_passed} ✓")
    print(f"  Failed: {tests_failed} ✗")
    print(f"  Pass Rate: {pass_rate:.1f}%\n")
    
    if tests_failed > 0:
        print("  Failed Tests:")
        for result in test_results:
            if not result['passed']:
                print(f"    ✗ {result['test']}")
                if result['details']:
                    print(f"      {result['details']}")
    
    print("\n" + "="*60 + "\n")

def main():
    """Run all tests"""
    print("\n" + "="*60)
    print("   MOCK BANK & MERCHANT API - COMPREHENSIVE TEST SUITE")
    print("="*60)
    print(f"\n  Testing against: {BASE_URL}")
    print(f"  Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
    
    # Check if server is running
    try:
        response = requests.get(f"{BASE_URL}/bank/transactions", timeout=5)
        print("  ✓ Server is running and accessible\n")
    except requests.exceptions.ConnectionError:
        print("  ✗ ERROR: Server is not running!")
        print("  Please start the server with: python app.py")
        return
    except Exception as e:
        print(f"  ✗ ERROR: {str(e)}")
        return
    
    # Run all test suites
    test_bank_verify()
    test_bank_check_debit()
    test_bank_initiate_refund()
    test_bank_refund_status()
    test_bank_complete_refund()
    test_bank_list_transactions()
    test_merchant_verify_payment()
    test_merchant_order_status()
    test_merchant_confirm_receipt()
    test_merchant_list_orders()
    test_integration_flow()
    test_realistic_timing()
    
    # Print summary
    print_summary()

if __name__ == "__main__":
    main()
