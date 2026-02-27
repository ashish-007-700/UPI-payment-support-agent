from flask import Flask
from flask_cors import CORS
from config import Config
from database.db import test_connection

app = Flask(__name__)
CORS(app)

# --- Health check ---
@app.route("/", methods=["GET"])
def health():
    return {"status": "ok", "service": "Mock Bank & Merchant API", "port": Config.FLASK_PORT}

# --- DB connection check ---
@app.route("/db-status", methods=["GET"])
def db_status():
    return test_connection()

# --- Bank API routes ---
from routes.bank_routes import bank_bp
app.register_blueprint(bank_bp, url_prefix="/bank")

# --- Merchant API routes ---
from routes.merchant_routes import merchant_bp
app.register_blueprint(merchant_bp, url_prefix="/merchant")

if __name__ == "__main__":
    # host='0.0.0.0' makes the server accessible from other machines on the network
    app.run(host='0.0.0.0', debug=Config.FLASK_DEBUG, port=Config.FLASK_PORT)
