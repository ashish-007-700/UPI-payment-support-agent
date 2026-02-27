"""
Merchant API Routes — Endpoints that simulate a real merchant server.
Member 1's dispute resolution agent calls these to verify payment receipt.
"""

from flask import Blueprint, request, jsonify
from services import merchant_service

merchant_bp = Blueprint("merchant", __name__)


@merchant_bp.route("/verify-payment/<transaction_id>", methods=["GET"])
def verify_payment(transaction_id):
    """
    Verify if merchant received payment for a transaction.
    GET /merchant/verify-payment/TXN20260227001
    """
    result, error = merchant_service.verify_payment(transaction_id)
    if error:
        return jsonify({"success": False, "error": error}), 404
    return jsonify({"success": True, "data": result}), 200


@merchant_bp.route("/order-status/<order_id>", methods=["GET"])
def order_status(order_id):
    """
    Check status of a merchant order.
    GET /merchant/order-status/ORD20260227001
    """
    result, error = merchant_service.get_order_status(order_id)
    if error:
        return jsonify({"success": False, "error": error}), 404
    return jsonify({"success": True, "data": result}), 200


@merchant_bp.route("/confirm-receipt", methods=["POST"])
def confirm_receipt():
    """
    Merchant confirms they received the payment.
    POST /merchant/confirm-receipt
    Body: { "transaction_id": "TXN..." }
    """
    data = request.get_json()
    if not data or "transaction_id" not in data:
        return jsonify({"success": False, "error": "transaction_id is required"}), 400

    result, error = merchant_service.confirm_receipt(data["transaction_id"])
    if error:
        return jsonify({"success": False, "error": error}), 400
    return jsonify({"success": True, "data": result}), 200


@merchant_bp.route("/orders", methods=["GET"])
def list_orders():
    """
    List all merchant orders (optional filter by payment_status).
    GET /merchant/orders?payment_status=NOT_RECEIVED&limit=50
    """
    payment_status = request.args.get("payment_status")
    limit = int(request.args.get("limit", 100))
    orders = merchant_service.get_all_orders(payment_status, limit)
    return jsonify({"success": True, "count": len(orders), "data": orders}), 200
