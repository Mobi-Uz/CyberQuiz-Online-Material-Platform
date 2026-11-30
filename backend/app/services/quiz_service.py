"""
Quiz biznes-logikasi:
- attemptni olish/tekshirish
- vaqt tugaganini tekshirish va avtomatik submit
- javoblarni yakunlash va hisoblash
- savollar payloadini tayyorlash
- javob saqlash/o'zgartirish
"""
from datetime import datetime

from ..models import db, Attempt, AttemptQuestion, Answer, Question, QuestionTranslation


def get_attempt(attempt_id: int | None) -> Attempt | None:
    if not attempt_id:
        return None
    return Attempt.query.get(attempt_id)


def get_last_attempt(user_id: int) -> Attempt | None:
    return (
        Attempt.query
        .filter_by(user_id=user_id)
        .order_by(Attempt.id.desc())
        .first()
    )


def is_expired(attempt: Attempt) -> bool:
    return datetime.utcnow() >= attempt.ends_at


def finalize_attempt(attempt: Attempt, auto: bool = False) -> None:
    """
    Javoblarni tekshiradi, natijalarni hisoblaydi, holatni yangilaydi.
    Faqat status == 'in_progress' bo'lsa ishlaydi.
    """
    if attempt.status != "in_progress":
        return

    # 1. Attemptga tegishli barcha savollarni olamiz
    aq_list = AttemptQuestion.query.filter_by(attempt_id=attempt.id).all()
    
    # 2. Xodim bergan javoblarni dictionary ga yig'amiz (question_id -> answer object)
    answers_map = {
        a.question_id: a
        for a in Answer.query.filter_by(attempt_id=attempt.id).all()
    }

    correct = 0
    incorrect = 0

    # 3. Har bir savolni tekshiramiz
    for aq in aq_list:
        question = Question.query.get(aq.question_id)
        answer = answers_map.get(aq.question_id)

        if answer and answer.selected_option:
            # Javob berilgan. To'g'riligini tekshiramiz.
            answer.is_correct = (answer.selected_option == question.correct_option)
            if answer.is_correct:
                correct += 1
            else:
                incorrect += 1
        else:
            # Javob berilmagan -> noto'g'ri hisoblanadi
            incorrect += 1

    # 4. Natijalarni attempt obyektiga yozamiz
    attempt.correct_count = correct
    attempt.incorrect_count = incorrect
    
    # Foizni hisoblash (agar savollar soni 0 dan katta bo'lsa)
    attempt.score_percent = (
        round(correct / attempt.total_questions * 100, 2)
        if attempt.total_questions else 0.0
    )
    
    # Statusni yangilash (avtomatik yoki qo'lda)
    attempt.status = "auto_submitted" if auto else "submitted"
    
    # 5. VAQTNI TO'G'RI HISOBLASH
    now = datetime.utcnow()
    attempt.submitted_at = now
    
    if attempt.started_at:
        # Boshlangan vaqtdan hozirgacha o'tgan sekundlar
        attempt.duration_seconds = int((now - attempt.started_at).total_seconds())
    else:
        attempt.duration_seconds = 0

    # 6. Bazaga saqlash
    db.session.commit()





def auto_submit_if_expired(attempt: Attempt) -> bool:
    """
    Vaqt tugagan bo'lsa avtomatik submit qiladi.
    Qaytaradi: True agar submit bo'lgan bo'lsa.
    """
    if attempt.status != "in_progress":
        return False
    if not is_expired(attempt):
        return False
    finalize_attempt(attempt, auto=True)
    return True


def build_questions_payload(attempt: Attempt, lang: str = "ru") -> list[dict]:
    """Attempt savollarini xodim tilida qaytaradi."""
    lang = lang if lang in ("ru", "uz") else "ru"

    aq_list = (
        AttemptQuestion.query.filter_by(attempt_id=attempt.id)
        .order_by(AttemptQuestion.order_index)
        .all()
    )

    answers_map = {
        a.question_id: a.selected_option
        for a in Answer.query.filter_by(attempt_id=attempt.id).all()
    }

    result = []

    for aq in aq_list:
        q = Question.query.get(aq.question_id)

        # Original RU qiymatlari
        question_text = q.text
        options = {
            "A": q.option_a,
            "B": q.option_b,
            "C": q.option_c,
            "D": q.option_d,
        }

        # UZ so'ralganda tarjima mavjud bo'lsa ishlatamiz
        if lang == "uz":
            translation = QuestionTranslation.query.filter_by(
                question_id=q.id,
                lang="uz"
            ).first()

            if translation:
                question_text = translation.text
                options = {
                    "A": translation.option_a,
                    "B": translation.option_b,
                    "C": translation.option_c,
                    "D": translation.option_d,
                }

        result.append({
            "order": aq.order_index,
            "question_id": q.id,
            "text": question_text,
            "options": options,
            "media_type": q.media_type,
            "media_url": q.media_url,
            "selected": answers_map.get(q.id),
        })

    return result




def save_answer(attempt: Attempt, question_id: int, selected: str) -> tuple[bool, str | None]:
    """
    Javobni saqlaydi yoki o'zgartiradi (submit qilinmaguncha).
    Qaytaradi: (ok, error_message).
    """
    aq = AttemptQuestion.query.filter_by(
        attempt_id=attempt.id, question_id=question_id
    ).first()
    if not aq:
        return False, "Savol bu testga tegishli emas."

    answer = Answer.query.filter_by(
        attempt_id=attempt.id, question_id=question_id
    ).first()
    if answer:
        answer.selected_option = selected
        answer.answered_at = datetime.utcnow()
    else:
        db.session.add(Answer(
            attempt_id=attempt.id,
            question_id=question_id,
            selected_option=selected,
        ))
    db.session.commit()
    return True, None


def build_result_payload(attempt: Attempt) -> dict:
    """Yakuniy natija payloadi (frontend uchun)."""
    return {
        "status": attempt.status,
        "full_name": attempt.full_name,
        "department": attempt.department,
        "correct_count": attempt.correct_count,
        "incorrect_count": attempt.incorrect_count,
        "score_percent": attempt.score_percent,
        "total_questions": attempt.total_questions,
        "duration_seconds": attempt.duration_seconds,
        "submitted_at": (
            attempt.submitted_at.isoformat() + "Z"
            if attempt.submitted_at else None
        ),
    }


def abandon_attempt(attempt: Attempt) -> None:
    """
    Urinishni bekor qiladi (sahifa yangilandi, brauzer yopildi va h.k.).
    Statusni 'abandoned' ga o'zgartiradi — bu urinish hisoblanmaydi,
    lekin xodim qayta boshlashi mumkin bo'ladi.
    """
    if attempt.status != "in_progress":
        return
    attempt.status = "abandoned"
    attempt.submitted_at = datetime.utcnow()
    db.session.commit()


def can_start_new_attempt(identity_key: str) -> bool:
    """
    Xodim yangi test boshlashi mumkinmi?
    - Faqat 'submitted' yoki 'auto_submitted' bo'lsa — yo'q (tugatgan).
    - 'abandoned' yoki umuman yo'q bo'lsa — ha.
    - 'in_progress' bo'lsa — ha (eski urinish abandoned qilinadi).
    """
    last = (
        Attempt.query
        .filter_by(identity_key=identity_key)
        .order_by(Attempt.id.desc())
        .first()
    )
    if not last:
        return True
    return last.status not in ("submitted", "auto_submitted")
