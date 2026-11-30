"""
Xodim uchun savollarni tanlash: qiyinlik bo'yicha aralash taqsimlash.
"""
import random

from ..models import db, Question

LEVELS = ("easy", "medium", "hard")


def pool_counts() -> dict:
    rows = (
        db.session.query(Question.difficulty, db.func.count(Question.id))
        .filter(Question.is_active.is_(True))
        .group_by(Question.difficulty)
        .all()
    )
    counts = {lvl: 0 for lvl in LEVELS}
    for lvl, n in rows:
        counts[lvl] = n
    return counts


def _plan(cfg: dict) -> dict:
    total = cfg["questions_per_attempt"]
    hard = min(random.randint(cfg["hard_min"], cfg["hard_max"]), total)
    medium = min(random.randint(cfg["medium_min"], cfg["medium_max"]), total - hard)
    return {"hard": hard, "medium": medium, "easy": total - hard - medium}


def pick_questions(cfg: dict):
    """Qaytaradi: (questions, error)."""
    total = cfg["questions_per_attempt"]
    not_enough = "Bazada yetarli savol yo'q. Administratorga murojaat qiling."

    if cfg["mode"] == "random":
        qs = (
            Question.query.filter_by(is_active=True)
            .order_by(db.func.random()).limit(total).all()
        )
        return (qs, None) if len(qs) >= total else (None, not_enough)

    pools = {
        lvl: Question.query.filter_by(is_active=True, difficulty=lvl)
        .order_by(db.func.random()).all()
        for lvl in LEVELS
    }
    plan = _plan(cfg)

    chosen, short = [], 0
    for lvl in ("hard", "medium", "easy"):
        take = pools[lvl][: plan[lvl]]
        chosen += take
        pools[lvl] = pools[lvl][plan[lvl]:]
        short += plan[lvl] - len(take)

    # Yetishmagan qismini qolgan havzalardan to'ldirish
    for lvl in ("hard", "medium", "easy"):
        if short <= 0:
            break
        extra = pools[lvl][:short]
        chosen += extra
        short -= len(extra)

    if short > 0:
        return None, not_enough

    random.shuffle(chosen)
    return chosen, None