from flask import Blueprint, jsonify

verification_bp = Blueprint("verification", __name__)

@verification_bp.route("/test", methods=["GET"])
def test_route():
    return jsonify({"message": "Verification module working"})