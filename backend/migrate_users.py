"""
Bir martalik migratsiya: `users` jadvalini yaratadi va attempts jadvaliga `user_id` ustunini qo'shadi.
Ishga tushirish (backend papkasida):  python migrate_users.py
"""
import os
import sqlite3

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "instance", "quiz.db")

con = sqlite3.connect(DB_PATH)
cur = con.cursor()

cur.execute(
    """
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email VARCHAR(200) NOT NULL UNIQUE,
        phone VARCHAR(20) NOT NULL UNIQUE,
        full_name VARCHAR(200) NOT NULL,
        department VARCHAR(200) NOT NULL,
        created_at DATETIME,
        last_login_at DATETIME
    )
    """
)
print("users jadvali tayyor.")

cols = [r[1] for r in cur.execute("PRAGMA table_info(attempts)")]
if "user_id" not in cols:
    cur.execute("ALTER TABLE attempts ADD COLUMN user_id INTEGER REFERENCES users(id)")
    print("attempts.user_id ustuni qo'shildi.")
else:
    print("attempts.user_id allaqachon mavjud.")

con.commit()
con.close()