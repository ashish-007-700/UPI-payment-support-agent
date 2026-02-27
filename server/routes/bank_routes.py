"""
Bank API Routes — Endpoints that simulate a real bank server.
Member 1's dispute resolution agent calls these to verify transactions.
"""

from flask import Blueprint, request, jsonify
from services import bank_service

bank_bp = Blueprint("bank", __name__)


@bank_bp.route("/verify/<transaction_id>", methods=["GET"])
def verify_transaction(transaction_id):
    """
    Verify a transaction — returns full bank-side details.
    GET /bank/verify/TXN20260227001
    """
    result, error = bank_service.verify_transaction(transaction_id)
    if error:
        return jsonify({"success": False, "error": error}), 404
    return jsonify({"success": True, "data": result}), 200


@bank_bp.route("/check-debit/<transaction_id>", methods=["GET"])
def check_debit(transaction_id):
    """
    Check if money was debited from customer's account.
    GET /bank/check-debit/TXN20260227001
    """
    result, error = bank_service.check_debit(transaction_id)
    if error:
        return jsonify({"success": False, "error": error}), 404
    return jsonify({"success": True, "data": result}), 200


@bank_bp.route("/initiate-refund", methods=["POST"])
def initiate_refund():
    """
    Initiate a refund for a transaction.
    POST /bank/initiate-refund
    Body: { "transaction_id": "TXN...", "amount": 500.00 (optional) }
    """
    data = request.get_json()
    if not data or "transaction_id" not in data:
        return jsonify({"success": False, "error": "transaction_id is required"}), 400

    result, error = bank_service.initiate_refund(
        data["transaction_id"],
        data.get("amount")
    )
    if error:
        return jsonify({"success": False, "error": error}), 400
    return jsonify({"success": True, "data": result}), 200


@bank_bp.route("/refund-status/<refund_id>", methods=["GET"])
def refund_status(refund_id):
    """
    Check the status of a refund.
    GET /bank/refund-status/REF...
    """
    result, error = bank_service.get_refund_status(refund_id)
    if error:
        return jsonify({"success": False, "error": error}), 404
    return jsonify({"success": True, "data": result}), 200


@bank_bp.route("/complete-refund", methods=["POST"])
def complete_refund():
    """
    Mark a refund as completed (simulate bank finishing the refund).
    POST /bank/complete-refund
    Body: { "refund_id": "REF..." }
    """
    data = request.get_json()
    if not data or "refund_id" not in data:
        return jsonify({"success": False, "error": "refund_id is required"}), 400

    result, error = bank_service.complete_refund(data["refund_id"])
    if error:
        return jsonify({"success": False, "error": error}), 400
    return jsonify({"success": True, "data": result}), 200


@bank_bp.route("/transactions", methods=["GET"])
def list_transactions():
    """
    List all bank transactions (optional filter by status).
    GET /bank/transactions?status=DEBITED&limit=50
    """
    status = request.args.get("status")
    limit = int(request.args.get("limit", 100))
    transactions = bank_service.get_all_transactions(status, limit)
    return jsonify({"success": True, "count": len(transactions), "data": transactions}), 200
