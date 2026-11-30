from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class Question(db.Model):
    __tablename__ = "questions"
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.Text, nullable=False)
    option_a = db.Column(db.String(500), nullable=False)
    option_b = db.Column(db.String(500), nullable=False)
    option_c = db.Column(db.String(500), nullable=False)
    option_d = db.Column(db.String(500), nullable=False)
    correct_option = db.Column(db.String(1), nullable=False)  # 'A'|'B'|'C'|'D'
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    # Qiyinlik darajasi: 'easy' | 'medium' | 'hard'
    difficulty = db.Column(db.String(10), default="medium", server_default="medium", nullable=False)
    # Media: 'none' | 'image' (rasm/GIF) | 'youtube' (media_url = video ID)
    media_type = db.Column(db.String(10), default="none", server_default="none", nullable=False)
    media_url = db.Column(db.String(500), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class QuestionTranslation(db.Model):
    __tablename__ = "question_translations"

    id = db.Column(db.Integer, primary_key=True)

    question_id = db.Column(
        db.Integer,
        db.ForeignKey("questions.id", ondelete="CASCADE"),
        nullable=False
    )

    lang = db.Column(
        db.String(2),
        nullable=False
    )  # ru | uz

    text = db.Column(db.Text, nullable=False)
    option_a = db.Column(db.String(500), nullable=False)
    option_b = db.Column(db.String(500), nullable=False)
    option_c = db.Column(db.String(500), nullable=False)
    option_d = db.Column(db.String(500), nullable=False)

    question = db.relationship(
        "Question",
        backref=db.backref(
            "translations",
            cascade="all, delete-orphan"
        )
    )

    __table_args__ = (
        db.UniqueConstraint(
            "question_id",
            "lang",
            name="uq_question_translation_lang"
        ),
    )

class User(db.Model):
    """Xodim hisobi: ish elektron pochtasi + telefon raqam. Bitta hisob = bitta test."""
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(200), unique=True, nullable=False, index=True)
    phone = db.Column(db.String(20), unique=True, nullable=False)   # faqat raqamlar: 998901234567
    full_name = db.Column(db.String(200), nullable=False)
    department = db.Column(db.String(200), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login_at = db.Column(db.DateTime, nullable=True)
    avatar = db.Column(db.String(200), nullable=True, default="bottts")

class Attempt(db.Model):
    """Har bir xodimning test urinishi (bitta hisob = bitta urinish)."""
    __tablename__ = "attempts"
    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(200), nullable=False)
    department = db.Column(db.String(200), nullable=False)
    # Unikal identifikator: full_name + department (normalize qilingan)
    identity_key = db.Column(db.String(400), nullable=False, index=True)
    # Hisob bilan bog'lanish (eski urinishlarda bo'sh bo'lishi mumkin)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True, index=True)

    status = db.Column(db.String(20), default="in_progress", nullable=False)
    # in_progress | submitted | auto_submitted

    started_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    ends_at = db.Column(db.DateTime, nullable=False)      # server tomondagi deadline
    submitted_at = db.Column(db.DateTime, nullable=True)

    total_questions = db.Column(db.Integer, default=0)
    correct_count = db.Column(db.Integer, default=0)
    incorrect_count = db.Column(db.Integer, default=0)
    score_percent = db.Column(db.Float, default=0.0)
    duration_seconds = db.Column(db.Integer, default=0)

    # IP va user-agent (audit uchun)
    ip_address = db.Column(db.String(64))
    user_agent = db.Column(db.String(500))

    answers = db.relationship("Answer", backref="attempt", cascade="all, delete-orphan")

class AttemptQuestion(db.Model):
    """Har bir urinish uchun tanlangan 20 ta savol (tartibi bilan)."""
    __tablename__ = "attempt_questions"
    id = db.Column(db.Integer, primary_key=True)
    attempt_id = db.Column(db.Integer, db.ForeignKey("attempts.id"), nullable=False)
    question_id = db.Column(db.Integer, db.ForeignKey("questions.id"), nullable=False)
    order_index = db.Column(db.Integer, nullable=False)  # 1..20

class Answer(db.Model):
    """Xodimning javobi (yuborilmaguncha o'zgartirish mumkin)."""
    __tablename__ = "answers"
    id = db.Column(db.Integer, primary_key=True)
    attempt_id = db.Column(db.Integer, db.ForeignKey("attempts.id"), nullable=False)
    question_id = db.Column(db.Integer, db.ForeignKey("questions.id"), nullable=False)
    selected_option = db.Column(db.String(1), nullable=True)  # 'A'|'B'|'C'|'D'|None
    is_correct = db.Column(db.Boolean, nullable=True)         # faqat submitda to'ldiriladi
    answered_at = db.Column(db.DateTime, default=datetime.utcnow)

    __table_args__ = (
        db.UniqueConstraint("attempt_id", "question_id", name="uq_attempt_question"),
    )