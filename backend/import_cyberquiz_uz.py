"""Safe importer for CyberQuiz Uzbek question translations.
Place this file in backend/ next to app/ and questions JSON, then run with the venv active.
"""
import json
from pathlib import Path
from app import create_app
from app.models import db, Question, QuestionTranslation

DATA_FILE = Path(__file__).with_name("cyberquiz_uz_translations.json")

with DATA_FILE.open(encoding="utf-8") as f:
    items = json.load(f)

app = create_app()
with app.app_context():
    # Validate all IDs before writing anything.
    question_ids = {q.id for q in Question.query.filter(Question.id.in_([x["id"] for x in items])).all()}
    missing = sorted(set(x["id"] for x in items) - question_ids)
    if missing:
        raise SystemExit(f"Import bekor qilindi: DBda mavjud bo'lmagan question IDlar: {missing}")

    created = updated = 0
    try:
        for item in items:
            translation = QuestionTranslation.query.filter_by(
                question_id=item["id"], lang="uz"
            ).first()
            if translation is None:
                translation = QuestionTranslation(question_id=item["id"], lang="uz")
                db.session.add(translation)
                created += 1
            else:
                updated += 1
            translation.text = item["text"]
            translation.option_a = item["option_a"]
            translation.option_b = item["option_b"]
            translation.option_c = item["option_c"]
            translation.option_d = item["option_d"]
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise
    print(f"Import muvaffaqiyatli: {created} yangi, {updated} yangilandi (jami {len(items)}).")
