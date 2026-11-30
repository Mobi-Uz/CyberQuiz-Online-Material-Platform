"""
Quiz HTTP qatlami.
Biznes-logika services/quiz_service.py da.
"""
from flask import Blueprint, jsonify, request, session

from ..services import quiz_service
from ..utils.security import answer_limiter

quiz_bp = Blueprint("quiz", __name__)


def _get_active_attempt():
    attempt = quiz_service.get_attempt(session.get("attempt_id"))
    if not attempt:
        return None, ("Test topilmadi. Iltimos, qaytadan boshlang.", 404)
    return attempt, None


@quiz_bp.get("/current")
def get_current():
    attempt, err = _get_active_attempt()
    if err:
        return jsonify(error=err[0]), err[1]

    if quiz_service.auto_submit_if_expired(attempt):
        return jsonify(status="auto_submitted", attempt_id=attempt.id)

    if attempt.status != "in_progress":
        return jsonify(status=attempt.status, attempt_id=attempt.id)

    return jsonify(
        status="in_progress",
        attempt_id=attempt.id,
        ends_at=attempt.ends_at.isoformat() + "Z",
        total_questions=attempt.total_questions,
    )

@quiz_bp.get("/questions")
def list_questions():
    attempt, err = _get_active_attempt()
    if err:
        return jsonify(error=err[0]), err[1]

    if quiz_service.auto_submit_if_expired(attempt):
        return jsonify(status="auto_submitted"), 409

    if attempt.status != "in_progress":
        return jsonify(error="Test allaqachon yakunlangan."), 409

    lang = request.args.get("lang", "ru").lower()

    if lang not in ("ru", "uz"):
        lang = "ru"

    return jsonify(
        attempt_id=attempt.id,
        ends_at=attempt.ends_at.isoformat() + "Z",
        language=lang,
        questions=quiz_service.build_questions_payload(
            attempt,
            lang=lang
        ),
    )


@quiz_bp.post("/answer")
def save_answer_route():
    ip = request.remote_addr or "unknown"
    if not answer_limiter.is_allowed(ip):
        return jsonify(error="Juda ko'p so'rov."), 429

    attempt, err = _get_active_attempt()
    if err:
        return jsonify(error=err[0]), err[1]

    if quiz_service.auto_submit_if_expired(attempt):
        return jsonify(error="Vaqt tugadi. Test avtomatik yuborildi."), 409

    if attempt.status != "in_progress":
        return jsonify(error="Test allaqachon yakunlangan."), 409

    data = request.get_json(silent=True) or {}
    question_id = data.get("question_id")
    selected = (data.get("selected_option") or "").upper()

    if selected not in ("A", "B", "C", "D"):
        return jsonify(error="Noto'g'ri variant."), 400

    ok, msg = quiz_service.save_answer(attempt, question_id, selected)
    if not ok:
        return jsonify(error=msg), 400

    # To'g'ri/noto'g'ri qaytarmaymiz!
    return jsonify(ok=True)


@quiz_bp.post("/submit")
def submit():
    attempt, err = _get_active_attempt()
    if err:
        return jsonify(error=err[0]), err[1]

    if attempt.status != "in_progress":
        return jsonify(
            status=attempt.status,
            correct_count=attempt.correct_count,
            incorrect_count=attempt.incorrect_count,
            score_percent=attempt.score_percent,
            total_questions=attempt.total_questions,
        )

    quiz_service.finalize_attempt(attempt, auto=False)
    return jsonify(
        status="submitted",
        correct_count=attempt.correct_count,
        incorrect_count=attempt.incorrect_count,
        score_percent=attempt.score_percent,
        total_questions=attempt.total_questions,
        duration_seconds=attempt.duration_seconds,
    )


@quiz_bp.get("/result")
def result():
    attempt, err = _get_active_attempt()
    if err:
        return jsonify(error=err[0]), err[1]

    quiz_service.auto_submit_if_expired(attempt)

    if attempt.status == "in_progress":
        return jsonify(error="Test hali yakunlanmagan."), 409

    return jsonify(quiz_service.build_result_payload(attempt))


@quiz_bp.get("/leaderboard")
def leaderboard():
    from ..models import Attempt, User

    user_id = session.get("user_id")
    if not user_id:
        return jsonify(error="Avtorizatsiya talab qilinadi."), 401

    user = User.query.get(user_id)
    if not user:
        return jsonify(error="Foydalanuvchi topilmadi."), 401

    my_attempt = (
        Attempt.query
        .filter_by(user_id=user_id)
        .filter(Attempt.status.in_(["submitted", "auto_submitted"]))
        .order_by(Attempt.id.desc())
        .first()
    )

    if not my_attempt:
        return jsonify(
            error="Siz hali testni yakunlamagansiz. Reytingni ko'rish uchun testni topshiring.",
            status="not_finished",
        ), 403

    attempts = (
        Attempt.query
        .filter(Attempt.status.in_(["submitted", "auto_submitted"]))
        .all()
    )

    # Reyting tartibi: to'g'ri javob -> vaqt -> foiz
    attempts.sort(key=lambda a: (
        -(a.correct_count or 0),
        a.duration_seconds or 10**9,
        -(a.score_percent or 0.0),
    ))

    # Avatarlar: bitta so'rovda (reytingda hamma ko'rinishi uchun)
    user_ids = {a.user_id for a in attempts if a.user_id}
    users = {u.id: u for u in User.query.filter(User.id.in_(user_ids)).all()} if user_ids else {}

    rating = []
    my_place = None
    for idx, a in enumerate(attempts, start=1):
        is_me = a.user_id == user_id
        if is_me:
            my_place = idx
        owner = users.get(a.user_id)
        rating.append({
            "place": idx,
            "id": a.id,
            "full_name": a.full_name,
            "department": a.department,
            "avatar": (owner.avatar if owner and owner.avatar else "bottts"),
            "correct_count": a.correct_count,
            "incorrect_count": a.incorrect_count,
            "total_questions": a.total_questions,
            "score_percent": a.score_percent,
            "duration_seconds": a.duration_seconds,
            "is_me": is_me,
        })

    # Mening atrofimdagi 5 kishi (oldin va keyin)
    my_neighbors = []
    if my_place:
        start = max(0, my_place - 3)
        end = min(len(rating), my_place + 2)
        my_neighbors = rating[start:end]

    # Umumiy statistika
    total_participants = len(rating)
    avg_score = round(sum(r["score_percent"] for r in rating) / total_participants, 1) if total_participants else 0
    avg_time = int(sum(r["duration_seconds"] for r in rating) / total_participants) if total_participants else 0
    max_score = max((r["score_percent"] for r in rating), default=0)

    return jsonify(
        my_result={
            "place": my_place,
            "correct_count": my_attempt.correct_count,
            "total_questions": my_attempt.total_questions,
            "duration_seconds": my_attempt.duration_seconds,
            "score_percent": my_attempt.score_percent,
        },
        stats={
            "total_participants": total_participants,
            "avg_score": avg_score,
            "avg_time": avg_time,
            "max_score": max_score,
        },
        my_neighbors=my_neighbors,
        rating=rating,
    )