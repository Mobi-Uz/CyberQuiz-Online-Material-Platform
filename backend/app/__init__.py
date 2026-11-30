import os
from flask import Flask, jsonify
from flask_cors import CORS
from .config import Config
from .models import db

def create_app(config_class=Config):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(config_class)

    os.makedirs(app.instance_path, exist_ok=True)
    os.makedirs(os.path.join(os.path.dirname(__file__), "..", "instance"), exist_ok=True)

    db.init_app(app)
    CORS(app, supports_credentials=True, origins=["*"])  # keyinchalik aniq domen qo'yamiz

    # Blueprintlar
    from .routes.quiz import quiz_bp
    from .routes.auth import auth_bp
    from .routes.admin import admin_bp

    app.register_blueprint(quiz_bp, url_prefix="/api/quiz")
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")

    @app.get("/api/health")
    def health():
        return jsonify(status="ok")

    with app.app_context():
        db.create_all()

    return app