"""
Test sozlamalari (admin paneldan o'zgartiriladi).
instance/quiz_settings.json faylida saqlanadi (DB migratsiyasi shart emas).

mode:
  - "difficulty": qiyinlik bo'yicha aralash taqsimlash (hard/medium oralig'i, qolgani easy)
  - "random":     qiyinlikka qaramasdan to'liq tasodifiy
"""
import json
import os
import re

from flask import current_app


def _path() -> str:
    os.makedirs(current_app.instance_path, exist_ok=True)
    return os.path.join(current_app.instance_path, "quiz_settings.json")


def get_settings() -> dict:
    s = {
        "questions_per_attempt": int(current_app.config.get("QUESTIONS_PER_ATTEMPT", 20)),
        "duration_minutes": int(current_app.config.get("QUIZ_DURATION_MINUTES", 20)),
        "mode": "difficulty",
        "hard_min": 10, "hard_max": 15,
        "medium_min": 0, "medium_max": 0,
        "email_domain": "",  # bo'sh = istalgan pochta; masalan "kompaniya.uz"
    }
    try:
        with open(_path(), encoding="utf-8") as f:
            s.update(json.load(f))
    except (FileNotFoundError, ValueError):
        pass
    return s


def save_settings(data: dict, active_total: int):
    """Qaytaradi: (settings, error)."""
    cur = get_settings()
    keys = ["questions_per_attempt", "duration_minutes", "hard_min", "hard_max", "medium_min", "medium_max"]
    try:
        new = {k: int(data.get(k, cur[k])) for k in keys}
    except (TypeError, ValueError):
        return None, "Qiymatlar son bo'lishi kerak."

    new["mode"] = data.get("mode", cur["mode"])
    if new["mode"] not in ("difficulty", "random"):
        return None, "Rejim noto'g'ri."

    dom = str(data.get("email_domain", cur.get("email_domain", "")) or "").strip().lower().lstrip("@")
    if dom and not re.fullmatch(r"[a-z0-9-]+(\.[a-z0-9-]+)+", dom):
        return None, "Pochta domeni noto'g'ri (masalan: kompaniya.uz)."
    new["email_domain"] = dom

    total = new["questions_per_attempt"]
    if not 1 <= total <= 200:
        return None, "Savollar soni 1 dan 200 gacha bo'lishi kerak."
    if not 1 <= new["duration_minutes"] <= 300:
        return None, "Davomiylik 1 dan 300 daqiqagacha bo'lishi kerak."
    for lvl in ("hard", "medium"):
        lo, hi = new[f"{lvl}_min"], new[f"{lvl}_max"]
        if lo < 0 or hi < lo or hi > total:
            return None, "Qiyinlik oralig'i noto'g'ri (min ≤ max ≤ savollar soni)."
    if new["hard_min"] + new["medium_min"] > total:
        return None, "Minimal qiyin va o'rta savollar yig'indisi savollar sonidan oshib ketdi."
    if total > active_total:
        return None, f"Faol savollar soni ({active_total}) testdagi savollar sonidan ({total}) kam."

    with open(_path(), "w", encoding="utf-8") as f:
        json.dump(new, f, ensure_ascii=False, indent=2)
    return new, None