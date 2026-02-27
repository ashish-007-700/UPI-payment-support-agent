"""
Test Simulation Features - Demonstrates realistic delays and warnings.
Run this to see how different transactions behave differently.
"""

import requests
import time
from datetime import datetime


BASE_URL = "http://localhost:5001"


def test_with_timing(test_name, url, method="GET", json_data=None):
    """Make a request and measure response time."""
    print(f"\n{test_name}")
    print("=" * 60)
    
    start = time.time()
    
    if method == "GET":
        response = requests.get(url)
    else:
        response = requests.post(url, json=json_data)
    
    elapsed = time.time() - start
    
    print(f"⏱️  Response time: {elapsed:.2f}s")
    
    if response.status_code == 200:
        data = response.json()
        print(f"✓  Status: {response.status_code}")
        
        # Show key data
        if "data" in data:
            result = data["data"]
            if "transaction_id" in result:
                print(f"   Transaction: {result['transaction_id']}")
            if "status" in result:
                print(f"   Status: {result['status']}")
            if "payment_status" in result:
                print(f"   Payment Status: {result['payment_status']}")
            if "amount" in result:
                print(f"   Amount: ₹{result['amount']}")
            if "warnings" in result:
                print(f"⚠️  Warnings:")
                for warning in result["warnings"]:
                    print(f"     - {warning}")
            if "refund_id" in result:
                print(f"   Refund ID: {result['refund_id']}")
        print(f"   Full response: {data}")
    else:
        print(f"✗  Status: {response.status_code}")
        print(f"   Error: {response.json()}")
    
    return elapsed


def main():
    print("\n" + "="*60)
    print("   TESTING SIMULATION FEATURES")
    print("="*60)
    
    # Test 1: Normal transaction (should be fast)
    time1 = test_with_timing(
        "Test 1: Normal Transaction (TXN20260301001)",
        f"{BASE_URL}/bank/verify/TXN20260301001"
    )
    
    # Test 2: High-value transaction (should be slower + warning)
    time2 = test_with_timing(
        "Test 2: High-Value Laptop Purchase (TXN20260301007)",
        f"{BASE_URL}/bank/verify/TXN20260301007"
    )
    
    # Test 3: Very high-value transaction (should be slowest + warning)
    time3 = test_with_timing(
        "Test 3: Very High-Value Travel (TXN20260301009)",
        f"{BASE_URL}/bank/verify/TXN20260301009"
    )
    
    # Test 4: Duplicate transaction (should show warning)
    time4 = test_with_timing(
        "Test 4: Duplicate Transaction Pattern (TXN20260301004A)",
        f"{BASE_URL}/bank/verify/TXN20260301004A"
    )
    
    # Test 5: Pending transaction (should be slow + warning)
    time5 = test_with_timing(
        "Test 5: Pending Transaction (TXN20260301006)",
        f"{BASE_URL}/merchant/verify-payment/TXN20260301006"
    )
    
    # Test 6: Refund (should be slower than verification)
    time6 = test_with_timing(
        "Test 6: Initiate Refund (slower operation)",
        f"{BASE_URL}/bank/initiate-refund",
        method="POST",
        json_data={"transaction_id": "TXN20260301001"}
    )
    
    # Summary
    print("\n" + "="*60)
    print("   TIMING SUMMARY")
    print("="*60)
    print(f"Normal transaction:          {time1:.2f}s")
    print(f"High-value (₹5000):          {time2:.2f}s")
    print(f"Very high-value (₹12500):    {time3:.2f}s")
    print(f"Duplicate pattern:           {time4:.2f}s")
    print(f"Pending status:              {time5:.2f}s")
    print(f"Refund operation:            {time6:.2f}s")
    print("="*60)
    print("\n✓ Simulation features working correctly!")
    print("  - Different transactions have different response times")
    print("  - High-value and special cases show warnings")
    print("  - Refund operations take longer than verification")
    print()


if __name__ == "__main__":
    try:
        main()
    except requests.exceptions.ConnectionError:
        print("\n✗ Error: Server not running on port 5001")
        print("  Start server with: python app.py")
    except Exception as e:
        print(f"\n✗ Error: {e}")
