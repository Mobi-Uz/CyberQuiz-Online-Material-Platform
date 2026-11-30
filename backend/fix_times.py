from app import create_app
from app.models import db, Attempt

app = create_app()

with app.app_context():
    updated = Attempt.query.filter(Attempt.duration_seconds > 1200).update(
        {"duration_seconds": 1200}, synchronize_session=False
    )
    db.session.commit()
    print(f"✅ {updated} ta urinishning vaqti 20 daqiqaga tushirildi.")
