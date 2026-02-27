from flask import Flask, request
from flask_cors import CORS

from models.transaction_model import (
    create_transaction, 
    mark_as_disputed, 
    get_transaction,
    get_user_transactions,
    get_all_transactions
)
from models.dispute_model import (
    create_dispute,
    get_user_disputes,
    get_all_disputes,
    update_dispute_status
)
from services.verification_service import verify_dispute
from services.auto_verifier import start_scheduler

from routes.auth_routes import auth_bp

from utils.validators import (
    validate_create_transaction,
    validate_dispute_request,
    validate_transaction_id
)

from utils.helpers import success_response, error_response


def create_app():
    app = Flask(__name__)
    
    # Configure CORS to allow frontend origin
    CORS(app, resources={
        r"/*": {
            "origins": ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
            "supports_credentials": True
        }
    })

    # Register authentication blueprint
    app.register_blueprint(auth_bp, url_prefix='/auth')

    @app.route("/")
    def home():
        return success_response("UPI Dispute Verification Engine Running")

    # ==============================
    # CREATE TRANSACTION
    # ==============================
    @app.route("/create-transaction", methods=["POST"])
    def add_transaction():
        data = request.json

        valid, error = validate_create_transaction(data)
        if not valid:
            return error_response(error)

        transaction_id = create_transaction(data)

        return success_response(
            "Transaction created successfully",
            {"transaction_id": transaction_id}
        )

    # ==============================
    # RAISE DISPUTE
    # ==============================
    @app.route("/raise-dispute", methods=["POST"])
    def raise_dispute():
        data = request.json

        # Validate request
        valid, error = validate_dispute_request(data)
        if not valid:
            return error_response(error)

        transaction_id = data["transaction_id"]
        reason = data["reason"]

        # Check transaction exists
        transaction = get_transaction(transaction_id)
        if not transaction:
            return error_response("Transaction not found", 404)

        # Mark transaction as disputed
        mark_as_disputed(transaction_id)

        # Create dispute
        dispute_id = create_dispute(transaction_id, reason)

        # Start scheduler for any future pending disputes
        start_scheduler()

        # Run verification immediately (synchronous) so status is resolved before user sees it
        try:
            update_dispute_status(transaction_id, "IN_PROGRESS")
            result = verify_dispute(transaction_id)
            return success_response(
                "Dispute raised and verification completed",
                {
                    "dispute_id": dispute_id,
                    "verification": {
                        "decision": result.get("decision"),
                        "status": result.get("refund_status") or result.get("resolution", "Completed")
                    }
                }
            )
        except Exception as e:
            import traceback
            print(f"Immediate verification error: {e}")
            traceback.print_exc()
            return success_response(
                "Dispute raised successfully - verification in progress",
                {"dispute_id": dispute_id}
            )

    # ==============================
    # MANUAL VERIFICATION (Testing)
    # ==============================
    @app.route("/verify-dispute/<transaction_id>", methods=["POST"])
    def verify(transaction_id):

        valid, error = validate_transaction_id(transaction_id)
        if not valid:
            return error_response(error)

        result = verify_dispute(transaction_id)

        return success_response(
            "Verification completed",
            result
        )

    # ==============================
    # GET USER TRANSACTIONS
    # ==============================
    @app.route("/transactions", methods=["GET"])
    def get_user_txns():
        """
        Get transactions for the authenticated user.
        GET /transactions?limit=50&user_email=xxx (for testing, returns all transactions)
        """
        # Get user email from request (you'll need to add auth middleware to populate this)
        # For now, we'll use a query parameter for testing
        user_email = request.args.get("user_email")
        limit = int(request.args.get("limit", 50))
        
        if not user_email:
            return error_response("user_email parameter is required", 400)
        
        # TEMPORARY: Return all transactions for testing (comment out to restore user filtering)
        transactions = get_all_transactions(limit)
        
        # ORIGINAL: User-filtered transactions (uncomment to restore)
        # transactions = get_user_transactions(user_email, limit)
        
        return success_response(
            "Transactions fetched successfully",
            {"transactions": transactions, "count": len(transactions)}
        )

    # ==============================
    # GET ALL TRANSACTIONS (Admin)
    # ==============================
    @app.route("/transactions/all", methods=["GET"])
    def get_all_txns():
        """
        Get all transactions (admin endpoint).
        GET /transactions/all?limit=100
        """
        limit = int(request.args.get("limit", 100))
        transactions = get_all_transactions(limit)
        
        return success_response(
            "All transactions fetched successfully",
            {"transactions": transactions, "count": len(transactions)}
        )

    # ==============================
    # GET USER DISPUTES
    # ==============================
    @app.route("/disputes", methods=["GET"])
    def get_user_dispute_list():
        """
        Get disputes for the authenticated user.
        GET /disputes?limit=50
        """
        user_email = request.args.get("user_email")
        limit = int(request.args.get("limit", 50))
        
        if not user_email:
            return error_response("user_email parameter is required", 400)
        
        # TEMPORARY: Return all disputes for testing (comment out to restore user filtering)
        disputes = get_all_disputes(limit)
        
        # ORIGINAL: User-filtered disputes (uncomment to restore)
        # disputes = get_user_disputes(user_email, limit)
        
        return success_response(
            "Disputes fetched successfully",
            {"disputes": disputes, "count": len(disputes)}
        )

    # ==============================
    # GET ALL DISPUTES (Admin)
    # ==============================
    @app.route("/disputes/all", methods=["GET"])
    def get_all_dispute_list():
        """
        Get all disputes (admin endpoint).
        GET /disputes/all?limit=100
        """
        limit = int(request.args.get("limit", 100))
        disputes = get_all_disputes(limit)
        
        return success_response(
            "All disputes fetched successfully",
            {"disputes": disputes, "count": len(disputes)}
        )

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, use_reloader=False)