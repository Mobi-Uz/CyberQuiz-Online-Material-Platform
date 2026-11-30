"""
Xodim hisobi va testni boshlash:
- POST /login   : ish elektron pochtasi + telefon raqam (yangi bo'lsa F.I.Sh., bo'lim va avatar ham)
- GET  /me      : joriy foydalanuvchi va test holati
- POST /logout  : chiqish
- POST /start   : testni BOSHIDAN boshlash (bitta hisob = bitta urinish; tugatilgan bo'lsa 409)
- GET  /config  : ochiq sozlamalar (ish pochtasi domeni)
- POST /profile : avatarni o'zgartirish

Muhim: /start har safar mavjud urinishni joyida qayta tiklaydi (yangi qator qo'shmaydi),
shuning uchun attempts.identity_key bo'yicha eski UNIQUE indeks bo'lsa ham IntegrityError chiqmaydi.
"""
import re
import threading
from datetime import datetime, timedelta

from flask import Blueprint, current_app, jsonify, request, session
from sqlalchemy.exc import IntegrityError

from ..models import db, Answer, Attempt, AttemptQuestion, User
from ..services import quiz_service
from ..services.settings_service import get_settings
from ..services.question_picker import pick_questions
from ..utils.security import start_limiter

auth_bp = Blueprint("auth", __name__)

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]{2,}$")

# frontend: components/Avatar.tsx dagi AVATAR_STYLES bilan bir xil bo'lishi kerak
ALLOWED_AVATARS = {
    "adventurer", "adventurer-neutral", "avataaars", "avataaars-neutral",
    "big-ears", "big-ears-neutral", "big-ears-plus", "big-smile",
    "bottts", "bottts-neutral", "croodles", "croodles-neutral",
    "fun-emoji", "thumbs", "toy-face", "lorelei", "lorelei-neutral",
    "micah", "miniavs", "notionists", "notionists-neutral", "open-peeps",
    "personas", "pixel-art", "pixel-art-neutral", "identicon", "initials",
    "rings", "shapes", "glass",
}
DEFAULT_AVATAR = "bottts"

# Ikki parallel /start (masalan, dev rejimida React StrictMode yoki ikki marta bosish) bir-biriga xalaqit bermasin
_start_lock = threading.Lock()


def _norm_phone(raw):
    digits = re.sub(r"\D", "", raw or "")
    if len(digits) == 9:          # 901234567 -> 998901234567
        digits = "998" + digits
    return digits if 10 <= len(digits) <= 15 else None


def _current_user():
    uid = session.get("user_id")
    return User.query.get(uid) if uid else None


def _test_info(user):
    attempt = Attempt.query.filter_by(user_id=user.id).order_by(Attempt.id.desc()).first()
    if not attempt or attempt.status == "abandoned":
        return {"status": "none", "attempt_id": None, "ends_at": None}

    quiz_service.auto_submit_if_expired(attempt)
    
    # Qolgan vaqtni serverdan hisoblab beramiz
    ends_at = attempt.ends_at.isoformat() + "Z" if attempt.status == "in_progress" else None
    
    return {
        "status": attempt.status,
        "attempt_id": attempt.id,
        "ends_at": ends_at,
    }


def _payload(user):
    return {
        "user": {
            "id": user.id, "email": user.email, "phone": user.phone,
            "full_name": user.full_name, "department": user.department,
            "avatar": user.avatar or DEFAULT_AVATAR,
        },
        "test": _test_info(user),
    }


def _bind_session(user):
    """Sessiyani hisobga bog'laydi va uning urinishini (bo'lsa) ulaydi."""
    session.permanent = True
    session["user_id"] = user.id
    attempt = (
        Attempt.query
        .filter_by(user_id=user.id)
        .order_by(Attempt.id.desc())
        .first()
    )
    if attempt:
        session["attempt_id"] = attempt.id
    else:
        session.pop("attempt_id", None)


@auth_bp.get("/config")
def public_config():
    return jsonify(email_domain=get_settings().get("email_domain", ""))


@auth_bp.post("/login")
def login():
    ip = request.remote_addr or "unknown"
    if not start_limiter.is_allowed(ip):
        return jsonify(error="Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring."), 429

    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    phone = _norm_phone(data.get("phone"))

    if not EMAIL_RE.match(email) or len(email) > 200:
        return jsonify(error="Ish elektron pochtasini to'g'ri kiriting."), 400
    if not phone:
        return jsonify(error="Telefon raqamni to'g'ri kiriting."), 400

    domain = get_settings().get("email_domain") or ""
    if domain and not email.endswith("@" + domain):
        return jsonify(error=f"Faqat @{domain} ish pochtasi qabul qilinadi."), 400

    user = User.query.filter_by(email=email).first()
    if user:
        if user.phone != phone:
            return jsonify(error="Elektron pochta yoki telefon raqam noto'g'ri."), 401
    else:
        full_name = (data.get("full_name") or "").strip()
        department = (data.get("department") or "").strip()
        if not full_name or not department:
            return jsonify(needs_profile=True)          # yangi xodim: F.I.Sh. va bo'lim kerak
        if len(full_name) < 3 or len(department) < 2:
            return jsonify(error="F.I.Sh. va bo'limni to'liq kiriting."), 400
        if User.query.filter_by(phone=phone).first():
            return jsonify(error="Bu telefon raqam boshqa hisobga biriktirilgan."), 409
        # ro'yxatdan o'tishda tanlangan avatar (oldin e'tiborsiz qoldirilardi)
        avatar = data.get("avatar")
        avatar = avatar if avatar in ALLOWED_AVATARS else DEFAULT_AVATAR
        user = User(email=email, phone=phone, full_name=full_name, department=department, avatar=avatar)
        db.session.add(user)

    user.last_login_at = datetime.utcnow()
    try:
        db.session.commit()
    except Exception:
        current_app.logger.exception("login commit failed")
        db.session.rollback()
        raise

    _bind_session(user)
    return jsonify(_payload(user))


@auth_bp.get("/me")
def me():
    user = _current_user()
    if not user:
        return jsonify(error="Avtorizatsiya talab qilinadi."), 401
    return jsonify(_payload(user))


@auth_bp.post("/logout")
def logout():
    # Logout qilinganda ham joriy urinishni bekor qilamiz
    attempt_id = session.get("attempt_id")
    if attempt_id:
        attempt = quiz_service.get_attempt(attempt_id)
        if attempt and attempt.status == "in_progress":
            quiz_service.abandon_attempt(attempt)

    session.pop("user_id", None)
    session.pop("attempt_id", None)
    return jsonify(ok=True)


def _reset_attempt(attempt, questions, duration):
    """
    Mavjud urinishni boshidan boshlaydi: eski javoblar va savollar o'chiriladi,
    yangi savollar tanlanadi, vaqt qaytadan ketadi. Yangi qator qo'shilmaydi.
    """
    now = datetime.utcnow()
    Answer.query.filter_by(attempt_id=attempt.id).delete(synchronize_session=False)
    AttemptQuestion.query.filter_by(attempt_id=attempt.id).delete(synchronize_session=False)

    attempt.status = "in_progress"
    attempt.started_at = now
    attempt.ends_at = now + timedelta(minutes=duration)
    attempt.submitted_at = None
    attempt.total_questions = len(questions)
    attempt.correct_count = 0
    attempt.incorrect_count = 0
    attempt.score_percent = 0.0
    attempt.duration_seconds = 0
    attempt.ip_address = request.remote_addr or "unknown"
    attempt.user_agent = (request.headers.get("User-Agent") or "")[:500]

    for idx, q in enumerate(questions, start=1):
        db.session.add(AttemptQuestion(attempt_id=attempt.id, question_id=q.id, order_index=idx))


@auth_bp.post("/start")
def start_attempt():
    user = _current_user()
    if not user:
        return jsonify(error="Avtorizatsiya talab qilinadi."), 401

    cfg = get_settings()
    duration = cfg["duration_minutes"]

    with _start_lock:
        last = quiz_service.get_last_attempt(user.id)

        # 1. Yakunlangan test qayta boshlanmaydi
        if last and last.status in ("submitted", "auto_submitted"):
            return jsonify(
                error="Siz testni allaqachon topshirgansiz. Qayta topshirish uchun administratorga murojaat qiling.",
                status=last.status,
            ), 409

        # 2. Agar test jarayonda bo'lsa, YANGI TEST YARATMAYMIZ!
        # Faqat mavjud testni qaytaramiz (vaqt o'zgarmaydi)
        if last and last.status == "in_progress":
            session["attempt_id"] = last.id
            return jsonify(
                attempt_id=last.id,
                ends_at=last.ends_at.isoformat() + "Z",
                duration_minutes=duration,
                total_questions=last.total_questions,
            ), 200

        # 3. Yangi test yaratish (faqat last yo'q bo'lsa yoki abandoned bo'lsa)
        questions, pick_err = pick_questions(cfg)
        if pick_err:
            return jsonify(error=pick_err), 500

        now = datetime.utcnow()
        attempt = Attempt(
            full_name=user.full_name,
            department=user.department,
            identity_key=f"user:{user.id}:{int(now.timestamp())}",
            user_id=user.id,
            status="in_progress",
            started_at=now,
            ends_at=now + timedelta(minutes=duration),
            total_questions=len(questions),
            ip_address=request.remote_addr or "unknown",
            user_agent=(request.headers.get("User-Agent") or "")[:500],
        )
        db.session.add(attempt)
        db.session.flush()
        
        for idx, q in enumerate(questions, start=1):
            db.session.add(AttemptQuestion(attempt_id=attempt.id, question_id=q.id, order_index=idx))
            
        db.session.commit()

        session["attempt_id"] = attempt.id
        return jsonify(
            attempt_id=attempt.id,
            ends_at=attempt.ends_at.isoformat() + "Z",
            duration_minutes=duration,
            total_questions=attempt.total_questions,
        ), 201

@auth_bp.post("/profile")
def update_profile():
    user = _current_user()
    if not user:
        return jsonify(error="Avtorizatsiya talab qilinadi."), 401

    data = request.get_json(silent=True) or {}
    avatar = data.get("avatar")

    if avatar is not None:
        # Frontend 30 ta uslub taklif qiladi; oldin faqat 5 tasi qabul qilinib, qolgani jimgina tashlab yuborilardi
        if avatar not in ALLOWED_AVATARS:
            return jsonify(error="Noto'g'ri avatar uslubi."), 400
        user.avatar = avatar
        db.session.commit()

    return jsonify(_payload(user))
