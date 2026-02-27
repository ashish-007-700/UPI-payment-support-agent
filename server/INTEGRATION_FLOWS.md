# UPI Dispute Resolution System - Integration Flows

## Team Structure

### Member 1: Dispute Resolution Agent (Port 5000)
- **Role**: Smart agent that detects UPI transaction issues and triggers auto-refunds
- **Stack**: Your choice (Python/Node.js recommended)
- **Consumes**: Member 2's Bank & Merchant APIs

### Member 2: Mock Bank & Merchant APIs (Port 5001) ✅ COMPLETED
- **Role**: Simulates external bank and merchant systems
- **Stack**: Flask + MongoDB
- **Provides**: 10 REST API endpoints for transaction verification

---

## Member 2's API Structure (Port 5001)

### Bank APIs (6 endpoints)

#### 1. Verify Transaction
```
GET /bank/verify/{transaction_id}
```
**Purpose**: Get full bank-side transaction details  
**Returns**: Status (DEBITED/NOT_DEBITED/PENDING), amount, UPIs, timestamp

#### 2. Check Debit Status
```
GET /bank/check-debit/{transaction_id}
```
**Purpose**: Simple check if money was debited from customer  
**Returns**: Boolean `debited` field

#### 3. Initiate Refund
```
POST /bank/initiate-refund
Body: {
  "transaction_id": "TXN20260301001",
  "amount": 500.00,
  "reason": "Payment not received by merchant"
}
```
**Purpose**: Start refund process  
**Returns**: `refund_id` for tracking

#### 4. Check Refund Status
```
GET /bank/refund-status/{refund_id}
```
**Purpose**: Track refund progress  
**Returns**: Status (PROCESSING/COMPLETED)

#### 5. Complete Refund
```
POST /bank/complete-refund
Body: {
  "refund_id": "REF71CA689BBBC9"
}
```
**Purpose**: Mark refund as completed  
**Returns**: Completion confirmation

#### 6. List Transactions
```
GET /bank/transactions?status=DEBITED&limit=50
```
**Purpose**: Get all bank transactions (for testing/debugging)  
**Returns**: Array of transactions

### Merchant APIs (4 endpoints)

#### 1. Verify Payment
```
GET /merchant/verify-payment/{transaction_id}
```
**Purpose**: Check if merchant received payment  
**Returns**: Payment status (RECEIVED/NOT_RECEIVED/PENDING)

#### 2. Get Order Status
```
GET /merchant/order-status/{order_id}
```
**Purpose**: Check order details by order ID  
**Returns**: Order status, payment status, amount

#### 3. Confirm Receipt
```
POST /merchant/confirm-receipt
Body: {
  "transaction_id": "TXN20260301003"
}
```
**Purpose**: Merchant confirms payment receipt  
**Returns**: Acknowledgment confirmation

#### 4. List Orders
```
GET /merchant/orders?payment_status=PAID&limit=50
```
**Purpose**: Get all merchant orders (for testing/debugging)  
**Returns**: Array of orders

---

## Member 1's Dispute Resolution Agent Flow

### Core Logic Flow

```
┌─────────────────────────────────────────────────────────────┐
│  DISPUTE RESOLUTION AGENT (Member 1 - Port 5000)           │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ User reports issue:
                           │ "Money debited but not received"
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Step 1: Verify Bank Transaction                            │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  Call: GET /bank/verify/{transaction_id}                    │
│  Response: { status: "DEBITED", amount: 1500 }              │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ Status = DEBITED?
                           ▼ YES
┌─────────────────────────────────────────────────────────────┐
│  Step 2: Check Merchant Payment Status                      │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  Call: GET /merchant/verify-payment/{transaction_id}        │
│  Response: { payment_status: "NOT_RECEIVED" }               │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ Payment status = NOT_RECEIVED?
                           ▼ YES
┌─────────────────────────────────────────────────────────────┐
│  Step 3: Decision Matrix - INITIATE AUTO-REFUND            │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  Condition: Bank DEBITED + Merchant NOT_RECEIVED = REFUND   │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Step 4: Initiate Refund                                    │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  Call: POST /bank/initiate-refund                           │
│  Body: { transaction_id, amount, reason }                   │
│  Response: { refund_id: "REF71CA689BBBC9" }                 │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Step 5: Monitor Refund Status (Optional)                   │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  Call: GET /bank/refund-status/{refund_id}                  │
│  Response: { refund_status: "PROCESSING" }                  │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Step 6: Complete Refund                                    │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  Call: POST /bank/complete-refund                           │
│  Body: { refund_id }                                        │
│  Response: { status: "COMPLETED" }                          │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
                    ✅ REFUND SUCCESS
```

---

## Scenario-Based Flows

### Scenario 1: Money Lost (Auto-Refund)
**Transaction ID**: TXN20260301001  
**Issue**: Customer's ₹1500 debited but merchant didn't receive

```python
# Member 1's Code Flow
def resolve_dispute(transaction_id):
    # Step 1: Check bank
    bank_resp = requests.get(f"http://localhost:5001/bank/verify/{transaction_id}")
    bank_status = bank_resp.json()['data']['status']  # "DEBITED"
    amount = bank_resp.json()['data']['amount']  # 1500
    
    # Step 2: Check merchant
    merchant_resp = requests.get(f"http://localhost:5001/merchant/verify-payment/{transaction_id}")
    merchant_status = merchant_resp.json()['data']['payment_status']  # "NOT_RECEIVED"
    
    # Step 3: Decision logic
    if bank_status == "DEBITED" and merchant_status == "NOT_RECEIVED":
        # Step 4: Initiate refund
        refund_resp = requests.post(
            "http://localhost:5001/bank/initiate-refund",
            json={
                "transaction_id": transaction_id,
                "amount": amount,
                "reason": "Payment not received by merchant"
            }
        )
        refund_id = refund_resp.json()['data']['refund_id']
        
        # Step 5: Complete refund
        complete_resp = requests.post(
            "http://localhost:5001/bank/complete-refund",
            json={"refund_id": refund_id}
        )
        
        return "AUTO-REFUND SUCCESSFUL"
```

### Scenario 2: Clean Success (No Action)
**Transaction ID**: TXN20260301002  
**Status**: Money debited AND merchant received = All good

```python
def resolve_dispute(transaction_id):
    bank_resp = requests.get(f"http://localhost:5001/bank/verify/{transaction_id}")
    merchant_resp = requests.get(f"http://localhost:5001/merchant/verify-payment/{transaction_id}")
    
    if bank_resp.json()['data']['status'] == "DEBITED" and \
       merchant_resp.json()['data']['payment_status'] == "RECEIVED":
        return "NO ISSUE DETECTED - Transaction successful"
```

### Scenario 3: Never Debited (No Action)
**Transaction ID**: TXN20260301003  
**Status**: Bank never debited = Customer didn't lose money

```python
def resolve_dispute(transaction_id):
    bank_resp = requests.get(f"http://localhost:5001/bank/verify/{transaction_id}")
    
    if bank_resp.json()['data']['status'] == "NOT_DEBITED":
        return "NO REFUND NEEDED - Money never debited"
```

### Scenario 4: Double Debit (Partial Refund)
**Transaction IDs**: TXN20260301004A, TXN20260301004B  
**Issue**: Customer charged twice (₹2500 × 2), merchant received once

```python
def resolve_double_debit(txn_id_a, txn_id_b):
    # Check both transactions
    bank_resp_a = requests.get(f"http://localhost:5001/bank/verify/{txn_id_a}")
    bank_resp_b = requests.get(f"http://localhost:5001/bank/verify/{txn_id_b}")
    
    # Both debited?
    if both_are_debited:
        # Refund one
        refund_resp = requests.post(
            "http://localhost:5001/bank/initiate-refund",
            json={
                "transaction_id": txn_id_b,
                "amount": 2500,
                "reason": "Duplicate debit detected"
            }
        )
        return "DUPLICATE REFUND INITIATED"
```

### Scenario 5: Amount Mismatch (Partial Refund)
**Transaction ID**: TXN20260301005  
**Issue**: ₹1000 debited, ₹950 received (₹50 difference)

```python
def resolve_amount_mismatch(transaction_id):
    bank_resp = requests.get(f"http://localhost:5001/bank/verify/{transaction_id}")
    merchant_resp = requests.get(f"http://localhost:5001/merchant/verify-payment/{transaction_id}")
    
    bank_amount = bank_resp.json()['data']['amount']  # 1000
    merchant_amount = merchant_resp.json()['data']['amount']  # 950
    
    if bank_amount > merchant_amount:
        difference = bank_amount - merchant_amount  # 50
        
        # Refund difference
        refund_resp = requests.post(
            "http://localhost:5001/bank/initiate-refund",
            json={
                "transaction_id": transaction_id,
                "amount": difference,
                "reason": "Amount mismatch - refunding difference"
            }
        )
        return f"PARTIAL REFUND: ₹{difference}"
```

### Scenario 6: Pending Transaction (Manual Review)
**Transaction ID**: TXN20260301006  
**Status**: Still processing on both sides

```python
def resolve_pending(transaction_id):
    bank_resp = requests.get(f"http://localhost:5001/bank/verify/{transaction_id}")
    
    if bank_resp.json()['data']['status'] == "PENDING":
        return "MANUAL REVIEW REQUIRED - Transaction pending"
```

---

## Decision Matrix for Member 1

| Bank Status | Merchant Status | Action | Reason |
|------------|-----------------|--------|--------|
| DEBITED | NOT_RECEIVED | ✅ **AUTO-REFUND** | Money lost |
| DEBITED | RECEIVED | ✅ No action | Success |
| NOT_DEBITED | NOT_RECEIVED | ✅ No action | No loss |
| NOT_DEBITED | RECEIVED | ⚠️ Manual review | Impossible case |
| PENDING | ANY | ⚠️ Wait/Manual | Still processing |
| DEBITED | PENDING | ⚠️ Wait/Manual | Processing |

---

## Complete Integration Code Example (Member 1)

```python
import requests

BASE_URL = "http://localhost:5001"

class DisputeResolver:
    def __init__(self):
        self.base_url = BASE_URL
    
    def resolve_transaction_dispute(self, transaction_id):
        """
        Main dispute resolution logic
        """
        print(f"\n🔍 Investigating transaction: {transaction_id}")
        
        # Step 1: Verify bank transaction
        bank_data = self.check_bank_transaction(transaction_id)
        if not bank_data:
            return {"status": "ERROR", "message": "Transaction not found in bank"}
        
        bank_status = bank_data['status']
        amount = bank_data['amount']
        
        print(f"  → Bank Status: {bank_status}")
        print(f"  → Amount: ₹{amount}")
        
        # Step 2: Check merchant payment
        merchant_data = self.check_merchant_payment(transaction_id)
        if not merchant_data:
            merchant_status = "NOT_FOUND"
        else:
            merchant_status = merchant_data['payment_status']
        
        print(f"  → Merchant Status: {merchant_status}")
        
        # Step 3: Decision logic
        if bank_status == "DEBITED" and merchant_status == "NOT_RECEIVED":
            print("  ⚠️  Issue Detected: Money debited but not received")
            print("  🔄 Initiating auto-refund...")
            
            # Step 4: Initiate refund
            refund_result = self.initiate_refund(transaction_id, amount)
            if refund_result:
                refund_id = refund_result['refund_id']
                print(f"  ✅ Refund Initiated: {refund_id}")
                
                # Step 5: Complete refund
                complete_result = self.complete_refund(refund_id)
                if complete_result:
                    print(f"  ✅ Refund Completed Successfully")
                    return {
                        "status": "REFUNDED",
                        "refund_id": refund_id,
                        "amount": amount
                    }
        
        elif bank_status == "DEBITED" and merchant_status == "RECEIVED":
            print("  ✅ No Issue: Transaction successful")
            return {"status": "SUCCESS", "message": "No action needed"}
        
        elif bank_status == "NOT_DEBITED":
            print("  ✅ No Issue: Money never debited")
            return {"status": "NO_DEBIT", "message": "No refund needed"}
        
        elif bank_status == "PENDING":
            print("  ⚠️  Transaction Pending: Manual review required")
            return {"status": "PENDING", "message": "Wait for settlement"}
        
        return {"status": "UNKNOWN", "message": "Unhandled scenario"}
    
    def check_bank_transaction(self, transaction_id):
        """Call Member 2's bank verify API"""
        try:
            response = requests.get(f"{self.base_url}/bank/verify/{transaction_id}")
            if response.status_code == 200:
                return response.json()['data']
        except Exception as e:
            print(f"Error: {e}")
        return None
    
    def check_merchant_payment(self, transaction_id):
        """Call Member 2's merchant verify API"""
        try:
            response = requests.get(f"{self.base_url}/merchant/verify-payment/{transaction_id}")
            if response.status_code == 200:
                return response.json()['data']
        except Exception as e:
            print(f"Error: {e}")
        return None
    
    def initiate_refund(self, transaction_id, amount):
        """Call Member 2's initiate refund API"""
        try:
            response = requests.post(
                f"{self.base_url}/bank/initiate-refund",
                json={
                    "transaction_id": transaction_id,
                    "amount": amount,
                    "reason": "Automated dispute resolution - merchant not received"
                }
            )
            if response.status_code == 200:
                return response.json()['data']
        except Exception as e:
            print(f"Error: {e}")
        return None
    
    def complete_refund(self, refund_id):
        """Call Member 2's complete refund API"""
        try:
            response = requests.post(
                f"{self.base_url}/bank/complete-refund",
                json={"refund_id": refund_id}
            )
            if response.status_code == 200:
                return response.json()['data']
        except Exception as e:
            print(f"Error: {e}")
        return None

# Usage Example
if __name__ == "__main__":
    resolver = DisputeResolver()
    
    # Test with money lost scenario
    result = resolver.resolve_transaction_dispute("TXN20260301001")
    print(f"\n📊 Final Result: {result}")
```

---

## Testing Member 2's APIs (Before Integration)

Member 1 can test all APIs independently:

```bash
# 1. Test Bank Verify
curl http://localhost:5001/bank/verify/TXN20260301001

# 2. Test Merchant Verify
curl http://localhost:5001/merchant/verify-payment/TXN20260301001

# 3. Test Initiate Refund
curl -X POST http://localhost:5001/bank/initiate-refund \
  -H "Content-Type: application/json" \
  -d '{"transaction_id":"TXN20260301001","amount":1500,"reason":"Test"}'

# 4. Test Refund Status
curl http://localhost:5001/bank/refund-status/REF71CA689BBBC9

# 5. Test Complete Refund
curl -X POST http://localhost:5001/bank/complete-refund \
  -H "Content-Type: application/json" \
  -d '{"refund_id":"REF71CA689BBBC9"}'
```

---

## Available Test Data (Seeded)

| Transaction ID | Bank Status | Merchant Status | Scenario |
|---------------|-------------|-----------------|----------|
| TXN20260301001 | DEBITED | NOT_RECEIVED | Money Lost ✅ Refund |
| TXN20260301002 | DEBITED | RECEIVED | Clean Success |
| TXN20260301003 | NOT_DEBITED | NOT_RECEIVED | Never Debited |
| TXN20260301004A | DEBITED | N/A | Double Debit (Part 1) |
| TXN20260301004B | DEBITED | RECEIVED | Double Debit (Part 2) |
| TXN20260301005 | DEBITED | RECEIVED | Amount Mismatch |
| TXN20260301006 | PENDING | PENDING | Pending Transaction |
| TXN20260301007 | DEBITED | NOT_RECEIVED | Auto-Refund Case 2 |
| TXN20260301008 | DEBITED | NOT_RECEIVED | Auto-Refund Case 3 |
| TXN20260301009 | DEBITED | NOT_RECEIVED | Auto-Refund Case 4 |

---

## API Response Formats

### Success Response
```json
{
  "success": true,
  "data": {
    "transaction_id": "TXN20260301001",
    "status": "DEBITED",
    "amount": 1500.0,
    "currency": "INR"
  },
  "timestamp": "2026-02-27T10:30:00Z"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Transaction not found in bank records",
  "timestamp": "2026-02-27T10:30:00Z"
}
```

---

## Realistic Features (Member 2's APIs)

1. **Network Delays**: 100ms - 6s response times (simulates real APIs)
2. **Warnings**: High-value transactions get warning flags
3. **Edge Cases**: Duplicate detection, amount mismatches
4. **Risk Scoring**: Transactions rated LOW/MEDIUM/HIGH risk
5. **Data Masking**: Account numbers and UPI IDs partially masked

---

## Next Steps for Member 1

1. ✅ **Test Connection**: Verify you can reach `http://localhost:5001`
2. ✅ **Test Individual APIs**: Use curl/Postman to test each endpoint
3. ✅ **Build Decision Logic**: Implement the decision matrix
4. ✅ **Handle Edge Cases**: Double debit, amount mismatch, pending
5. ✅ **Add Logging**: Track all API calls for debugging
6. ✅ **Error Handling**: Handle network failures, timeouts
7. ✅ **Build UI**: Create interface for users to check dispute status

---

## Architecture Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                    USER INTERFACE                            │
│              (Web/Mobile - Member 3/4)                       │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         │ Reports dispute:
                         │ "Money debited but not received"
                         ▼
┌──────────────────────────────────────────────────────────────┐
│         DISPUTE RESOLUTION AGENT (Member 1)                  │
│                   Port 5000                                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  • Receives user complaints                            │ │
│  │  • Calls Bank & Merchant APIs                          │ │
│  │  • Applies decision logic                              │ │
│  │  • Triggers auto-refunds                               │ │
│  │  • Logs all actions                                    │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────┬───────────────────────┬───────────────────────┘
               │                       │
               │ HTTP Requests         │ HTTP Requests
               ▼                       ▼
┌────────────────────────┐   ┌────────────────────────┐
│   BANK API             │   │   MERCHANT API         │
│   (Member 2)           │   │   (Member 2)           │
│   Port 5001            │   │   Port 5001            │
│  ┌──────────────────┐  │   │  ┌──────────────────┐  │
│  │ • Verify Txn     │  │   │  │ • Verify Payment │  │
│  │ • Check Debit    │  │   │  │ • Order Status   │  │
│  │ • Initiate Refund│  │   │  │ • Confirm Receipt│  │
│  │ • Refund Status  │  │   │  │ • List Orders    │  │
│  │ • Complete Refund│  │   │  └──────────────────┘  │
│  │ • List Txns      │  │   │                        │
│  └──────────────────┘  │   │                        │
└────────┬───────────────┘   └────────┬───────────────┘
         │                             │
         │ MongoDB                     │ MongoDB
         ▼                             ▼
┌────────────────────┐        ┌────────────────────┐
│ bank_transactions  │        │ merchant_orders    │
│   Collection       │        │   Collection       │
└────────────────────┘        └────────────────────┘
```

---

## Contact & Coordination

**Member 2 Status**: ✅ **READY FOR INTEGRATION**

- Server running on: `http://localhost:5001`
- Database: MongoDB Atlas (seeded with 10 txns, 9 orders)
- All 10 APIs tested and working
- Test suite: 95.2% pass rate (20/21 tests passing)

**Member 1 Can Start**: 
- Use the code examples above
- Test with seeded data
- Build your decision logic
- We can debug together during integration

---

## Quick Start for Member 1

```python
# 1. Install requests
pip install requests

# 2. Test connection
import requests
r = requests.get("http://localhost:5001/bank/transactions")
print(r.json())  # Should see list of transactions

# 3. Test dispute resolution flow
from dispute_resolver import DisputeResolver
resolver = DisputeResolver()
result = resolver.resolve_transaction_dispute("TXN20260301001")
print(result)  # Should see refund initiated
```

---

**Member 2 APIs Ready! Member 1 can begin integration. 🚀**
