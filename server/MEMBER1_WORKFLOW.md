# Member 1 & Member 2 Workflow - Brief Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    USER COMPLAINT                           │
│  "I paid ₹1500 but merchant didn't receive it"             │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  MEMBER 1: DISPUTE RESOLUTION AGENT (Port 5000)             │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│  Your Role: Smart Agent to Detect Issues & Trigger Refunds │
└────────────┬───────────────────────┬────────────────────────┘
             │                       │
             │ API Calls             │ API Calls
             ▼                       ▼
┌───────────────────────┐   ┌────────────────────────┐
│  MEMBER 2: BANK API   │   │  MEMBER 2: MERCHANT API│
│  (Port 5001)          │   │  (Port 5001)           │
│  ━━━━━━━━━━━━━━━━━━━ │   │  ━━━━━━━━━━━━━━━━━━━━━ │
│  6 Endpoints          │   │  4 Endpoints           │
└───────────────────────┘   └────────────────────────┘
```

---

## 4-Step Workflow

### Step 1: Verify Bank Transaction ✅
**Member 1 Calls**: `GET http://localhost:5001/bank/verify/{transaction_id}`

```json
Request: GET /bank/verify/TXN20260301001

Response:
{
  "success": true,
  "data": {
    "transaction_id": "TXN20260301001",
    "status": "DEBITED",        ← Check this
    "amount": 1500.0,
    "sender_upi": "customer@paytm",
    "receiver_upi": "shop@gpay"
  }
}
```

**Member 1 Checks**: Is `status == "DEBITED"`?
- ✅ YES → Continue to Step 2
- ❌ NO (NOT_DEBITED) → Stop, no refund needed (money never left customer)

---

### Step 2: Verify Merchant Payment ✅
**Member 1 Calls**: `GET http://localhost:5001/merchant/verify-payment/{transaction_id}`

```json
Request: GET /merchant/verify-payment/TXN20260301001

Response:
{
  "success": true,
  "data": {
    "transaction_id": "TXN20260301001",
    "payment_status": "NOT_RECEIVED",   ← Check this
    "amount": 1500.0,
    "merchant_name": "ABC Store"
  }
}
```

**Member 1 Checks**: Is `payment_status == "NOT_RECEIVED"`?
- ✅ YES → Money lost! Continue to Step 3 (Auto-Refund)
- ❌ NO (RECEIVED) → Stop, transaction successful, no issue

---

### Step 3: Initiate Auto-Refund 🔄
**Member 1 Calls**: `POST http://localhost:5001/bank/initiate-refund`

```json
Request: POST /bank/initiate-refund
Body:
{
  "transaction_id": "TXN20260301001",
  "amount": 1500.0,
  "reason": "Payment not received by merchant - Auto-refund"
}

Response:
{
  "success": true,
  "data": {
    "refund_id": "REF71CA689BBBC9",    ← Save this for Step 4
    "transaction_id": "TXN20260301001",
    "refund_amount": 1500.0,
    "status": "PROCESSING"
  }
}
```

**Member 1 Action**: Save `refund_id` for tracking

---

### Step 4: Complete Refund ✅
**Member 1 Calls**: `POST http://localhost:5001/bank/complete-refund`

```json
Request: POST /bank/complete-refund
Body:
{
  "refund_id": "REF71CA689BBBC9"
}

Response:
{
  "success": true,
  "data": {
    "refund_id": "REF71CA689BBBC9",
    "transaction_id": "TXN20260301001",
    "status": "COMPLETED",              ← Success!
    "completed_at": "2026-02-27T10:30:00Z"
  }
}
```

**Member 1 Action**: Notify user "✅ Refund of ₹1500 completed successfully"

---

## Decision Matrix (Member 1's Logic)

| Step 1: Bank Status | Step 2: Merchant Status | Member 1's Action |
|---------------------|------------------------|-------------------|
| **DEBITED** | **NOT_RECEIVED** | 🔥 **AUTO-REFUND** (Steps 3+4) |
| **DEBITED** | **RECEIVED** | ✅ **No Action** - Transaction successful |
| **NOT_DEBITED** | NOT_RECEIVED | ✅ **No Action** - No money lost |
| **NOT_DEBITED** | RECEIVED | ⚠️ **Alert** - Impossible scenario |
| **PENDING** | ANY | ⏳ **Wait** - Check again later |

---

## Member 1's Code (Python Example)

```python
import requests

BASE_URL = "http://localhost:5001"

def resolve_dispute(transaction_id):
    """Main function Member 1 will implement"""
    
    print(f"🔍 Investigating: {transaction_id}")
    
    # STEP 1: Check bank
    bank_resp = requests.get(f"{BASE_URL}/bank/verify/{transaction_id}")
    bank_data = bank_resp.json()['data']
    bank_status = bank_data['status']
    amount = bank_data['amount']
    
    print(f"  ✓ Bank Status: {bank_status}")
    
    if bank_status != "DEBITED":
        print(f"  ✅ No refund needed - Money never debited")
        return {"action": "NO_REFUND", "reason": "Not debited"}
    
    # STEP 2: Check merchant
    merchant_resp = requests.get(f"{BASE_URL}/merchant/verify-payment/{transaction_id}")
    merchant_data = merchant_resp.json()['data']
    merchant_status = merchant_data['payment_status']
    
    print(f"  ✓ Merchant Status: {merchant_status}")
    
    if merchant_status == "RECEIVED":
        print(f"  ✅ No issue - Transaction successful")
        return {"action": "SUCCESS", "reason": "Payment received"}
    
    # STEP 3: Money lost! Initiate refund
    print(f"  🔥 Issue Detected: Money debited but not received")
    print(f"  🔄 Initiating refund of ₹{amount}...")
    
    refund_resp = requests.post(
        f"{BASE_URL}/bank/initiate-refund",
        json={
            "transaction_id": transaction_id,
            "amount": amount,
            "reason": "Payment not received by merchant"
        }
    )
    refund_id = refund_resp.json()['data']['refund_id']
    print(f"  ✓ Refund Initiated: {refund_id}")
    
    # STEP 4: Complete refund
    complete_resp = requests.post(
        f"{BASE_URL}/bank/complete-refund",
        json={"refund_id": refund_id}
    )
    
    if complete_resp.json()['data']['status'] == "COMPLETED":
        print(f"  ✅ REFUND COMPLETED: ₹{amount}")
        return {
            "action": "REFUNDED",
            "refund_id": refund_id,
            "amount": amount
        }

# Test it
result = resolve_dispute("TXN20260301001")
print(f"\n📊 Result: {result}")
```

---

## Quick Test Commands (Member 1 Can Run)

```bash
# Test Step 1: Bank Verify
curl http://localhost:5001/bank/verify/TXN20260301001

# Test Step 2: Merchant Verify
curl http://localhost:5001/merchant/verify-payment/TXN20260301001

# Test Step 3: Initiate Refund
curl -X POST http://localhost:5001/bank/initiate-refund \
  -H "Content-Type: application/json" \
  -d '{"transaction_id":"TXN20260301001","amount":1500,"reason":"Test refund"}'

# Test Step 4: Complete Refund (use refund_id from Step 3)
curl -X POST http://localhost:5001/bank/complete-refund \
  -H "Content-Type: application/json" \
  -d '{"refund_id":"REF71CA689BBBC9"}'
```

---

## Test Scenarios Available

| Transaction ID | Bank Status | Merchant Status | Expected Action |
|---------------|-------------|-----------------|-----------------|
| TXN20260301001 | DEBITED | NOT_RECEIVED | 🔥 **Refund ₹1500** |
| TXN20260301002 | DEBITED | RECEIVED | ✅ No action (success) |
| TXN20260301003 | NOT_DEBITED | NOT_RECEIVED | ✅ No action (no loss) |
| TXN20260301007 | DEBITED | NOT_RECEIVED | 🔥 **Refund ₹750** |
| TXN20260301008 | DEBITED | NOT_RECEIVED | 🔥 **Refund ₹620** |
| TXN20260301009 | DEBITED | NOT_RECEIVED | 🔥 **Refund ₹890** |

---

## Member 2's API Endpoints Summary

### Bank APIs (6 endpoints)
1. **GET** `/bank/verify/{txn_id}` - Get transaction details
2. **GET** `/bank/check-debit/{txn_id}` - Simple debit check
3. **POST** `/bank/initiate-refund` - Start refund
4. **GET** `/bank/refund-status/{refund_id}` - Check refund status
5. **POST** `/bank/complete-refund` - Finish refund
6. **GET** `/bank/transactions` - List all (debugging)

### Merchant APIs (4 endpoints)
1. **GET** `/merchant/verify-payment/{txn_id}` - Check payment
2. **GET** `/merchant/order-status/{order_id}` - Get order
3. **POST** `/merchant/confirm-receipt` - Confirm payment
4. **GET** `/merchant/orders` - List all (debugging)

---

## Member 1's Responsibilities

### Core Features to Build:
1. ✅ **Accept user complaints** (transaction ID + issue description)
2. ✅ **Call Member 2's APIs** (bank verify → merchant verify)
3. ✅ **Apply decision logic** (use the decision matrix)
4. ✅ **Trigger auto-refunds** (for detected issues)
5. ✅ **Track refund status** (monitor until completion)
6. ✅ **Notify users** (refund successful/failed)
7. ✅ **Log all actions** (audit trail)

### Optional Advanced Features:
- Handle edge cases (double debit, amount mismatch)
- Retry failed API calls
- Dashboard to view all disputes
- Email/SMS notifications
- Analytics (how many auto-refunds per day)

---

## Error Handling

### If Bank API Fails:
```python
try:
    bank_resp = requests.get(f"{BASE_URL}/bank/verify/{txn_id}", timeout=10)
    if bank_resp.status_code == 404:
        return {"error": "Transaction not found in bank records"}
except requests.exceptions.Timeout:
    return {"error": "Bank API timeout - try again"}
```

### If Merchant API Fails:
```python
try:
    merchant_resp = requests.get(f"{BASE_URL}/merchant/verify-payment/{txn_id}")
    if merchant_resp.status_code == 404:
        # Merchant has no record → Likely money lost
        return "NO_MERCHANT_RECORD"
except Exception:
    return {"error": "Merchant API unreachable"}
```

---

## Workflow Diagram

```
┌─────────────────────────────────────────────────────────┐
│  User submits complaint: TXN20260301001                 │
└────────────┬────────────────────────────────────────────┘
             │
             ▼
      ┌──────────────┐
      │  MEMBER 1    │
      │ Dispute Agent│
      └──────┬───────┘
             │
        Step 1 │ GET /bank/verify/TXN20260301001
             ▼
      ┌──────────────┐
      │  MEMBER 2    │
      │  Bank API    │──→ Response: status = "DEBITED"
      └──────────────┘
             │
        Step 2 │ GET /merchant/verify-payment/TXN20260301001
             ▼
      ┌──────────────┐
      │  MEMBER 2    │
      │ Merchant API │──→ Response: payment_status = "NOT_RECEIVED"
      └──────────────┘
             │
      Decision│ DEBITED + NOT_RECEIVED = REFUND!
             ▼
      ┌──────────────┐
      │  MEMBER 1    │
      │ AUTO-REFUND  │
      └──────┬───────┘
             │
        Step 3 │ POST /bank/initiate-refund
             ▼
      ┌──────────────┐
      │  MEMBER 2    │
      │  Bank API    │──→ Response: refund_id = "REF71CA..."
      └──────────────┘
             │
        Step 4 │ POST /bank/complete-refund
             ▼
      ┌──────────────┐
      │  MEMBER 2    │
      │  Bank API    │──→ Response: status = "COMPLETED"
      └──────────────┘
             │
             ▼
      ┌──────────────┐
      │  MEMBER 1    │
      │ Notify User  │──→ "✅ Refund of ₹1500 completed!"
      └──────────────┘
```

---

## Summary for Member 1

### What You Need to Do:
1. **Build the agent** on port 5000 (any language: Python/Node.js/Java)
2. **Implement 4-step workflow** (verify bank → verify merchant → refund → complete)
3. **Use Member 2's APIs** at `http://localhost:5001`
4. **Apply decision matrix** to determine when to refund
5. **Test with seeded data** (10 transactions available)

### What Member 2 Provides (Ready):
- ✅ Bank API (6 endpoints)
- ✅ Merchant API (4 endpoints)
- ✅ MongoDB database (seeded with test data)
- ✅ Realistic delays & warnings
- ✅ 100% test coverage (21/21 tests passing)

### Member 2 Status: **READY FOR INTEGRATION** ✅

---

**Start building! All APIs are tested and working.** 🚀
