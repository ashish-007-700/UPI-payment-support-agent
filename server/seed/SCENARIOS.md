# Seeded Demo Scenarios

## Quick Reference for Hackathon Demo

| Scenario | Transaction ID | Bank Status | Merchant Status | Amount | Expected Agent Action |
|----------|---------------|-------------|-----------------|--------|----------------------|
| **Money Lost** | TXN20260301001 | DEBITED | NOT_RECEIVED | ₹1500 | AUTO-REFUND |
| **Clean Success** | TXN20260301002 | DEBITED | RECEIVED | ₹799 | NO ACTION |
| **Never Debited** | TXN20260301003 | NOT_DEBITED | NOT_RECEIVED | ₹350 | CLOSE DISPUTE |
| **Double Debit** | TXN20260301004A, 004B | DEBITED (×2) | RECEIVED (×1) | ₹2500 | PARTIAL REFUND |
| **Amount Mismatch** | TXN20260301005 | DEBITED ₹1000 | RECEIVED ₹950 | Mismatch | MANUAL REVIEW |
| **Pending** | TXN20260301006 | PENDING | PENDING | ₹450 | WAIT & RECHECK |
| **Multiple Lost** | TXN20260301007-009 | DEBITED | NOT_RECEIVED | Various | AUTO-REFUND |

## Test These Transactions

Use these transaction IDs to test Member 1's agent:

**Auto-Refund Cases:**
- TXN20260301001 (₹1500 - Electronics)
- TXN20260301007 (₹5000 - Laptop)
- TXN20260301008 (₹300 - Snacks)
- TXN20260301009 (₹12500 - Travel)

**Edge Cases:**
- TXN20260301004A (Double debit)
- TXN20260301005 (Amount mismatch)
- TXN20260301006 (Pending status)

**No Action Needed:**
- TXN20260301002 (Clean success)
- TXN20260301003 (Never debited)

## How to Re-seed

```bash
cd server
python seed/seed_data.py
```
