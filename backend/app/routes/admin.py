"""
Administrator paneli:
- login (session asosida)
- natijalar ro'yxati
- reyting (to'g'ri javob -> vaqt -> foiz)
- Excel eksport
- bitta xodim tafsilotlari (qaysi savolga nima javob bergan)
- savollar bazasi (CRUD, CSV import, qiyinlik)
- test sozlamalari (savollar soni, davomiylik, qiyinlik taqsimoti)
- loglar va savollar statistikasi
- media (rasm/GIF yuklash, YouTube) va PDF eksport
- foydalanuvchilar (xodim hisoblari) boshqaruvi: ro'yxat, testni tiklash, o'chirish, tozalash
"""
import os
import re
import uuid
from datetime import datetime

from flask import (
    Blueprint, jsonify, request, current_app, session, send_file, send_from_directory
)
from sqlalchemy import func

from ..models import db, Attempt, AttemptQuestion, Answer, Question, User
from ..utils.security import admin_login_limiter
from ..services.export_service import build_results_excel
from ..services.pdf_service import build_results_pdf, build_rating_pdf, build_attempt_pdf
from ..services.settings_service import get_settings, save_settings
from ..services.question_picker import pool_counts, LEVELS

admin_bp = Blueprint("admin", __name__)


def _require_admin():
    if not session.get("is_admin"):
        return jsonify(error="Avtorizatsiya talab qilinadi."), 401
    return None


@admin_bp.post("/login")
def admin_login():
    ip = request.remote_addr or "unknown"
    if not admin_login_limiter.is_allowed(ip):
        return jsonify(error="Juda ko'p urinish. 5 daqiqadan keyin qayta urinib ko'ring."), 429

    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = (data.get("password") or "").strip()

    if (username == current_app.config["ADMIN_USERNAME"]
            and password == current_app.config["ADMIN_PASSWORD"]):
        session["is_admin"] = True
        return jsonify(ok=True)

    return jsonify(error="Login yoki parol noto'g'ri."), 401


@admin_bp.post("/logout")
def admin_logout():
    session.pop("is_admin", None)
    return jsonify(ok=True)


@admin_bp.get("/me")
def admin_me():
    return jsonify(is_admin=bool(session.get("is_admin")))


@admin_bp.get("/results")
def results():
    guard = _require_admin()
    if guard:
        return guard

    department = request.args.get("department")
    query = Attempt.query

    if department:
        query = query.filter(
            Attempt.department.ilike(f"%{department}%")
        )

    attempts = query.order_by(
        Attempt.submitted_at.desc().nullslast()
    ).all()

    # Urinishga tegishli user avatarlarini olish
    user_ids = list({
        a.user_id for a in attempts if a.user_id
    })

    users = User.query.filter(User.id.in_(user_ids)).all() if user_ids else []
    avatar_map = {u.id: (u.avatar or "bottts") for u in users}

    return jsonify(results=[
        {
            "id": a.id,
            "full_name": a.full_name,
            "avatar": avatar_map.get(a.user_id, "bottts"),
            "department": a.department,
            "status": a.status,
            "correct_count": a.correct_count,
            "incorrect_count": a.incorrect_count,
            "score_percent": a.score_percent,
            "total_questions": a.total_questions,
            "duration_seconds": a.duration_seconds,
            "started_at": a.started_at.isoformat() + "Z"
                if a.started_at else None,
            "submitted_at": a.submitted_at.isoformat() + "Z"
                if a.submitted_at else None,
        }
        for a in attempts
    ])

@admin_bp.get("/rating")
def rating():
    """
    Reyting:
    1. Ko'p to'g'ri javob
    2. Kam vaqt
    3. Yuqori foiz

    Faqat yakunlangan testlar.
    """
    guard = _require_admin()
    if guard:
        return guard

    attempts = Attempt.query.filter(
        Attempt.status.in_(["submitted", "auto_submitted"])
    ).all()

    attempts.sort(key=lambda a: (
        -(a.correct_count or 0),
        a.duration_seconds or 10**9,
        -(a.score_percent or 0.0),
    ))

    user_ids = list({
        a.user_id for a in attempts if a.user_id
    })

    users = User.query.filter(User.id.in_(user_ids)).all() if user_ids else []
    avatar_map = {u.id: (u.avatar or "bottts") for u in users}

    return jsonify(rating=[
        {
            "place": idx,
            "id": a.id,
            "full_name": a.full_name,
            "avatar": avatar_map.get(a.user_id, "bottts"),
            "department": a.department,
            "correct_count": a.correct_count,
            "incorrect_count": a.incorrect_count,
            "score_percent": a.score_percent,
            "total_questions": a.total_questions,
            "duration_seconds": a.duration_seconds,
            "submitted_at": a.submitted_at.isoformat() + "Z"
                if a.submitted_at else None,
        }
        for idx, a in enumerate(attempts, start=1)
    ])

def _attempt_data(attempt):
    """Xodim urinishi: umumiy ma'lumot + savollar/javoblar (media bilan)."""
    aq_list = (
        AttemptQuestion.query.filter_by(attempt_id=attempt.id)
        .order_by(AttemptQuestion.order_index)
        .all()
    )
    answers_map = {
        a.question_id: a
        for a in Answer.query.filter_by(attempt_id=attempt.id).all()
    }
    details = []
    for aq in aq_list:
        q = Question.query.get(aq.question_id)
        ans = answers_map.get(aq.question_id)
        details.append({
            "order": aq.order_index,
            "question": q.text,
            "options": {"A": q.option_a, "B": q.option_b, "C": q.option_c, "D": q.option_d},
            "correct_option": q.correct_option,
            "selected_option": ans.selected_option if ans else None,
            "is_correct": ans.is_correct if ans else None,
            "difficulty": q.difficulty,
            "media_type": q.media_type,
            "media_url": q.media_url,
        })
    info = {
        "id": attempt.id,
        "full_name": attempt.full_name,
        "department": attempt.department,
        "status": attempt.status,
        "correct_count": attempt.correct_count,
        "incorrect_count": attempt.incorrect_count,
        "score_percent": attempt.score_percent,
        "duration_seconds": attempt.duration_seconds,
        "started_at": attempt.started_at.isoformat() + "Z" if attempt.started_at else None,
        "submitted_at": attempt.submitted_at.isoformat() + "Z" if attempt.submitted_at else None,
    }
    return info, details


@admin_bp.get("/attempt/<int:attempt_id>")
def attempt_details(attempt_id: int):
    """Bitta xodimning barcha savollari va javoblari (admin ko'radi)."""
    guard = _require_admin()
    if guard:
        return guard

    attempt = Attempt.query.get(attempt_id)
    if not attempt:
        return jsonify(error="Topilmadi."), 404

    info, details = _attempt_data(attempt)
    return jsonify(attempt=info, details=details)


@admin_bp.get("/export")
def export_excel():
    """Excel faylga yuklash."""
    guard = _require_admin()
    if guard:
        return guard

    attempts = Attempt.query.filter(
        Attempt.status.in_(["submitted", "auto_submitted"])
    ).order_by(Attempt.submitted_at.desc().nullslast()).all()

    stream = build_results_excel(attempts)
    filename = f"quiz_results_{datetime.utcnow().strftime('%Y%m%d_%H%M')}.xlsx"
    return send_file(
        stream,
        as_attachment=True,
        download_name=filename,
        mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )



@admin_bp.get("/question-stats")
def question_stats():
    """Har bir savol bo'yicha to'g'ri javoblar foizi."""
    guard = _require_admin()
    if guard:
        return guard

    rows = (
        db.session.query(
            Question.id,
            Question.text,
            func.count(Answer.id),
            func.sum(
                db.case(
                    (Answer.is_correct == True, 1),  # noqa: E712
                    else_=0,
                )
            ),
        )
        .join(Answer, Answer.question_id == Question.id)
        .join(Attempt, Attempt.id == Answer.attempt_id)
        .filter(
            Attempt.status.in_(["submitted", "auto_submitted"])
        )
        .group_by(Question.id, Question.text)
        .all()
    )

    stats = [
        {
            "id": qid,
            "text": text,
            "answered": answered,
            "correct": int(correct or 0),
            "accuracy": (
                round(int(correct or 0) / answered * 100)
                if answered
                else 0
            ),
        }
        for qid, text, answered, correct in rows
    ]

    stats.sort(key=lambda s: (s["accuracy"], -s["answered"]))

    return jsonify(questions=stats)


@admin_bp.get("/logs")
def logs():
    """Kirish/yakunlash hodisalari (eng yangisi birinchi)."""
    guard = _require_admin()
    if guard:
        return guard

    events = []
    for a in Attempt.query.all():
        base = {
            "attempt_id": a.id,
            "full_name": a.full_name,
            "department": a.department,
            "ip": a.ip_address,
            "user_agent": a.user_agent,
        }
        events.append({**base, "type": "start", "at": a.started_at.isoformat() + "Z"})
        if a.submitted_at:
            events.append({
                **base,
                "type": "auto_submit" if a.status == "auto_submitted" else "submit",
                "at": a.submitted_at.isoformat() + "Z",
            })

    events.sort(key=lambda e: e["at"], reverse=True)
    return jsonify(logs=events)


# ============================================================================
# SAVOLLAR BAZASI (CRUD, CSV import, qiyinlik)
# ============================================================================

def _q_dict(q, used=0):
    return {
        "id": q.id, "text": q.text,
        "option_a": q.option_a, "option_b": q.option_b,
        "option_c": q.option_c, "option_d": q.option_d,
        "correct_option": q.correct_option,
        "difficulty": q.difficulty, "is_active": q.is_active,
        "media_type": q.media_type, "media_url": q.media_url,
        "used": used,
    }


_YT_RE = re.compile(r"(?:youtu\.be/|youtube\.com/(?:watch\?(?:.*&)?v=|embed/|shorts/|live/))([A-Za-z0-9_-]{11})")


def _clean_media(d):
    """media_url dan turini aniqlaydi. Qaytaradi: ((type, value), error)."""
    url = (d.get("media_url") or "").strip()
    if not url:
        return ("none", None), None
    m = _YT_RE.search(url)
    if m:
        return ("youtube", m.group(1)), None
    if re.match(r"^https?://", url, re.I) or url.startswith("/api/admin/media/"):
        if len(url) > 500:
            return None, "Media havolasi juda uzun."
        return ("image", url), None
    return None, "Media havolasi noto'g'ri (rasm/GIF yoki YouTube havolasi bo'lishi kerak)."


def _clean_question(d, partial=False):
    """Savol maydonlarini tekshiradi. Qaytaradi: (clean_dict, error)."""
    out = {}
    if not partial or "text" in d:
        v = (d.get("text") or "").strip()
        if len(v) < 3:
            return None, "Savol matni kamida 3 belgidan iborat bo'lsin."
        out["text"] = v
    for k in "abcd":
        key = f"option_{k}"
        if not partial or key in d:
            v = (d.get(key) or "").strip()
            if not v:
                return None, f"{k.upper()} variant bo'sh bo'lmasligi kerak."
            if len(v) > 500:
                return None, "Variant juda uzun (500 belgigacha)."
            out[key] = v
    if not partial or "correct_option" in d:
        v = (d.get("correct_option") or "").strip().upper()
        if v not in ("A", "B", "C", "D"):
            return None, "To'g'ri javob A, B, C yoki D bo'lishi kerak."
        out["correct_option"] = v
    if not partial or "difficulty" in d:
        v = (d.get("difficulty") or "medium").strip().lower()
        if v not in LEVELS:
            return None, "Qiyinlik darajasi noto'g'ri."
        out["difficulty"] = v
    if not partial or "media_url" in d:
        media, err = _clean_media(d)
        if err:
            return None, err
        out["media_type"], out["media_url"] = media
    if "is_active" in d:
        out["is_active"] = bool(d.get("is_active"))
    return out, None


@admin_bp.get("/questions")
def list_questions():
    guard = _require_admin()
    if guard:
        return guard
    usage = dict(
        db.session.query(AttemptQuestion.question_id, func.count(AttemptQuestion.id))
        .group_by(AttemptQuestion.question_id).all()
    )
    qs = Question.query.order_by(Question.id.desc()).all()
    pools = pool_counts()
    return jsonify(
        questions=[_q_dict(q, usage.get(q.id, 0)) for q in qs],
        counts={"total": len(qs), "active": sum(pools.values()), **pools},
    )


@admin_bp.post("/questions")
def create_question():
    guard = _require_admin()
    if guard:
        return guard
    clean, err = _clean_question(request.get_json(silent=True) or {})
    if err:
        return jsonify(error=err), 400
    q = Question(**clean)
    db.session.add(q)
    db.session.commit()
    return jsonify(question=_q_dict(q)), 201


@admin_bp.put("/questions/<int:qid>")
def update_question(qid: int):
    guard = _require_admin()
    if guard:
        return guard
    q = Question.query.get(qid)
    if not q:
        return jsonify(error="Topilmadi."), 404
    clean, err = _clean_question(request.get_json(silent=True) or {}, partial=True)
    if err:
        return jsonify(error=err), 400
    for k, v in clean.items():
        setattr(q, k, v)
    db.session.commit()
    return jsonify(question=_q_dict(q))


@admin_bp.delete("/questions/<int:qid>")
def delete_question(qid: int):
    """Testlarda ishlatilgan bo'lsa arxivlanadi (nofaol), aks holda o'chiriladi."""
    guard = _require_admin()
    if guard:
        return guard
    q = Question.query.get(qid)
    if not q:
        return jsonify(error="Topilmadi."), 404
    if AttemptQuestion.query.filter_by(question_id=qid).count():
        q.is_active = False
        db.session.commit()
        return jsonify(ok=True, archived=True)
    db.session.delete(q)
    db.session.commit()
    return jsonify(ok=True, archived=False)


@admin_bp.post("/questions/bulk")
def bulk_create_questions():
    """Ko'p savolni birdan qo'shish (CSV import)."""
    guard = _require_admin()
    if guard:
        return guard
    items = (request.get_json(silent=True) or {}).get("questions")
    if not isinstance(items, list) or not items:
        return jsonify(error="Savollar ro'yxati bo'sh."), 400
    if len(items) > 500:
        return jsonify(error="Bir vaqtda 500 tagacha savol import qilish mumkin."), 400

    existing = {t.strip().lower() for (t,) in db.session.query(Question.text).all()}
    created, skipped, errors = 0, 0, []
    for i, d in enumerate(items, start=1):
        if not isinstance(d, dict):
            errors.append({"row": i, "error": "Noto'g'ri format."})
            continue
        clean, err = _clean_question(d)
        if err:
            errors.append({"row": i, "error": err})
            continue
        key = clean["text"].lower()
        if key in existing:
            skipped += 1
            continue
        existing.add(key)
        db.session.add(Question(**clean))
        created += 1
    db.session.commit()
    return jsonify(created=created, skipped=skipped, errors=errors)


@admin_bp.post("/questions/bulk-update")
def bulk_update_questions():
    """Tanlangan savollarning qiyinligi yoki faolligini birdan o'zgartirish."""
    guard = _require_admin()
    if guard:
        return guard
    d = request.get_json(silent=True) or {}
    ids = d.get("ids")
    if not isinstance(ids, list) or not ids:
        return jsonify(error="Savollar tanlanmagan."), 400
    changes = {}
    if "difficulty" in d:
        if d["difficulty"] not in LEVELS:
            return jsonify(error="Qiyinlik darajasi noto'g'ri."), 400
        changes["difficulty"] = d["difficulty"]
    if "is_active" in d:
        changes["is_active"] = bool(d["is_active"])
    if not changes:
        return jsonify(error="O'zgartirish ko'rsatilmagan."), 400
    n = Question.query.filter(Question.id.in_(ids)).update(changes, synchronize_session=False)
    db.session.commit()
    return jsonify(ok=True, updated=n)


@admin_bp.get("/settings")
def quiz_settings_get():
    guard = _require_admin()
    if guard:
        return guard
    pools = pool_counts()
    return jsonify(settings=get_settings(), pools=pools, active_total=sum(pools.values()))


@admin_bp.put("/settings")
def quiz_settings_put():
    guard = _require_admin()
    if guard:
        return guard
    active_total = sum(pool_counts().values())
    saved, err = save_settings(request.get_json(silent=True) or {}, active_total)
    if err:
        return jsonify(error=err), 400
    return jsonify(settings=saved)


# ============================================================================
# MEDIA (rasm/GIF yuklash) va PDF EKSPORT
# ============================================================================
_IMG_MAGIC = {"png": b"\x89PNG", "jpg": b"\xff\xd8\xff", "jpeg": b"\xff\xd8\xff", "gif": b"GIF8", "webp": b"RIFF"}
_MAX_UPLOAD = 5 * 1024 * 1024


def _upload_dir():
    path = os.path.join(current_app.instance_path, "uploads")
    os.makedirs(path, exist_ok=True)
    return path


@admin_bp.post("/upload")
def upload_media():
    """Savolga rasm/GIF yuklash. Qaytaradi: { url }."""
    guard = _require_admin()
    if guard:
        return guard

    f = request.files.get("file")
    if not f or not f.filename:
        return jsonify(error="Fayl tanlanmagan."), 400

    ext = f.filename.rsplit(".", 1)[-1].lower() if "." in f.filename else ""
    if ext not in _IMG_MAGIC:
        return jsonify(error="Faqat PNG, JPG, GIF yoki WEBP rasm yuklash mumkin."), 400

    head = f.stream.read(12)
    f.stream.seek(0)
    if not head.startswith(_IMG_MAGIC[ext]) or (ext == "webp" and head[8:12] != b"WEBP"):
        return jsonify(error="Fayl tarkibi rasmga mos kelmaydi."), 400

    f.stream.seek(0, 2)
    size = f.stream.tell()
    f.stream.seek(0)
    if size > _MAX_UPLOAD:
        return jsonify(error="Fayl hajmi 5 MB dan oshmasligi kerak."), 400

    name = f"{uuid.uuid4().hex}.{ext}"
    f.save(os.path.join(_upload_dir(), name))
    return jsonify(url=f"/api/admin/media/{name}"), 201


@admin_bp.get("/media/<path:filename>")
def serve_media(filename):
    """Yuklangan rasmlar (xodimlar ham ko'rishi kerak, shuning uchun ochiq)."""
    resp = send_from_directory(_upload_dir(), filename)
    resp.headers["Cache-Control"] = "public, max-age=86400"
    resp.headers["X-Content-Type-Options"] = "nosniff"
    return resp


def _lang():
    return "ru" if request.args.get("lang") == "ru" else "uz"


def _row(a):
    return {
        "full_name": a.full_name, "department": a.department, "status": a.status,
        "correct_count": a.correct_count or 0, "incorrect_count": a.incorrect_count or 0,
        "score_percent": a.score_percent or 0, "total_questions": a.total_questions,
        "duration_seconds": a.duration_seconds or 0, "submitted_at": a.submitted_at,
    }


@admin_bp.get("/export/pdf")
def export_pdf():
    """PDF: ?kind=results|rating &lang=uz|ru"""
    guard = _require_admin()
    if guard:
        return guard

    kind = request.args.get("kind", "results")
    attempts = Attempt.query.filter(
        Attempt.status.in_(["submitted", "auto_submitted"])
    ).all()

    if kind == "rating":
        attempts.sort(key=lambda a: (
            -(a.correct_count or 0), a.duration_seconds or 10**9, -(a.score_percent or 0.0),
        ))
        stream = build_rating_pdf([_row(a) for a in attempts], _lang())
    else:
        kind = "results"
        attempts.sort(key=lambda a: a.submitted_at or datetime.min, reverse=True)
        stream = build_results_pdf([_row(a) for a in attempts], _lang())

    filename = f"quiz_{kind}_{datetime.utcnow().strftime('%Y%m%d_%H%M')}.pdf"
    return send_file(stream, as_attachment=True, download_name=filename, mimetype="application/pdf")


@admin_bp.get("/attempt/<int:attempt_id>/pdf")
def attempt_pdf(attempt_id: int):
    """Bitta xodim hisoboti (PDF)."""
    guard = _require_admin()
    if guard:
        return guard

    attempt = Attempt.query.get(attempt_id)
    if not attempt:
        return jsonify(error="Topilmadi."), 404

    info, details = _attempt_data(attempt)
    stream = build_attempt_pdf(info, details, _lang())
    return send_file(stream, as_attachment=True, download_name=f"attempt_{attempt.id}.pdf", mimetype="application/pdf")


# ============================================================================
# FOYDALANUVCHILAR (xodim hisoblari) BOSHQARUVI
#   GET    /users                    -> ro'yxat (test holati bilan)
#   POST   /users/<id>/reset-test    -> faqat testini tiklash (hisob qoladi)
#   DELETE /users/<id>               -> bitta foydalanuvchini o'chirish  (?with_results=0 -> natijalar qoladi)
#   POST   /users/bulk-delete        -> {ids:[...]} yoki {all:true, confirm:"DELETE"}
# ============================================================================

def _chunks(seq, n=500):
    """SQLite o'zgaruvchilar chegarasidan oshmaslik uchun bo'laklarga ajratadi."""
    seq = list(seq)
    for i in range(0, len(seq), n):
        yield seq[i:i + n]


def _delete_attempts(attempt_ids):
    """Urinishlarni va ularga bog'liq javoblar/savollar yozuvlarini o'chiradi."""
    for part in _chunks(attempt_ids):
        Answer.query.filter(Answer.attempt_id.in_(part)).delete(synchronize_session=False)
        AttemptQuestion.query.filter(AttemptQuestion.attempt_id.in_(part)).delete(synchronize_session=False)
        Attempt.query.filter(Attempt.id.in_(part)).delete(synchronize_session=False)

def _remove_users(user_ids, with_results=True):
    """
    Userlarni o'chiradi.
    with_results=True  -> user va barcha test natijalarini o'chiradi.
    with_results=False -> userni o'chiradi, test natijalarini saqlaydi.
    """
    user_ids = list(set(int(uid) for uid in user_ids))

    if not user_ids:
        return 0, 0

    removed_users = 0
    removed_attempts = 0

    try:
        for part in _chunks(user_ids):
            removed_users += User.query.filter(
                User.id.in_(part)
            ).count()

            attempt_ids = [
                attempt_id
                for (attempt_id,) in db.session.query(Attempt.id)
                .filter(Attempt.user_id.in_(part))
                .all()
            ]

            if attempt_ids:
                if with_results:
                    _delete_attempts(attempt_ids)
                    removed_attempts += len(attempt_ids)
                else:
                    # Natijalarni saqlab, user bilan bog'lanishini uzamiz
                    Attempt.query.filter(
                        Attempt.id.in_(attempt_ids)
                    ).update(
                        {Attempt.user_id: None},
                        synchronize_session=False
                    )

            User.query.filter(
                User.id.in_(part)
            ).delete(synchronize_session=False)

        db.session.commit()
        return removed_users, removed_attempts

    except Exception:
        db.session.rollback()
        raise

    
@admin_bp.get("/users")
def list_users():
    guard = _require_admin()
    if guard:
        return guard

    latest = {}
    for a in Attempt.query.filter(Attempt.user_id.isnot(None)).order_by(Attempt.id).all():
        latest[a.user_id] = a          # oxirgi urinish qoladi

    out = []
    for u in User.query.order_by(User.id.desc()).all():
        a = latest.get(u.id)
        out.append({
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "phone": u.phone,
            "department": u.department,
            "avatar": u.avatar or "bottts",
            "created_at": u.created_at.isoformat() + "Z" if u.created_at else None,
            "last_login_at": u.last_login_at.isoformat() + "Z" if u.last_login_at else None,
            "test_status": a.status if a else "none",
            "attempt_id": a.id if a else None,
            "correct_count": a.correct_count if a else None,
            "total_questions": a.total_questions if a else None,
            "score_percent": a.score_percent if a else None,
        })
    return jsonify(users=out)


@admin_bp.post("/users/<int:uid>/reset-test")
def reset_user_test(uid: int):
    """Foydalanuvchi hisobi qoladi, faqat testi o'chadi — u qaytadan topshira oladi."""
    guard = _require_admin()
    if guard:
        return guard
    if not User.query.get(uid):
        return jsonify(error="Topilmadi."), 404

    attempt_ids = [a for (a,) in db.session.query(Attempt.id).filter(Attempt.user_id == uid).all()]
    _delete_attempts(attempt_ids)
    db.session.commit()
    return jsonify(ok=True, deleted_attempts=len(attempt_ids))


@admin_bp.delete("/users/<int:uid>")
def delete_user(uid: int):
    guard = _require_admin()
    if guard:
        return guard
    if not User.query.get(uid):
        return jsonify(error="Topilmadi."), 404

    with_results = request.args.get("with_results", "1") != "0"
    users, attempts = _remove_users([uid], with_results)
    return jsonify(ok=True, deleted_users=users, deleted_attempts=attempts)


@admin_bp.post("/users/bulk-delete")
def bulk_delete_users():
    """
    Ko'p foydalanuvchini o'chirish.
      {"ids": [1, 2, 3], "with_results": true}
      {"all": true, "confirm": "DELETE", "with_results": true}   # BARCHASINI tozalash
    """
    guard = _require_admin()
    if guard:
        return guard

    d = request.get_json(silent=True) or {}
    with_results = bool(d.get("with_results", True))

    if d.get("all"):
        if d.get("confirm") != "DELETE":
            return jsonify(error="Tasdiqlash so'zi noto'g'ri."), 400
        ids = [i for (i,) in db.session.query(User.id).all()]
    else:
        raw = d.get("ids")
        if not isinstance(raw, list) or not raw:
            return jsonify(error="Foydalanuvchilar tanlanmagan."), 400
        try:
            ids = [int(i) for i in raw]
        except (TypeError, ValueError):
            return jsonify(error="Noto'g'ri ID."), 400

    users, attempts = _remove_users(ids, with_results)
    return jsonify(ok=True, deleted_users=users, deleted_attempts=attempts)