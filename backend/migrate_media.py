"""
Bir martalik migratsiya: questions jadvaliga media_type va media_url ustunlarini qo'shadi.
Ishga tushirish (backend papkasida):  python migrate_media.py
"""
import os
import sqlite3

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "instance", "quiz.db")

con = sqlite3.connect(DB_PATH)
cur = con.cursor()
cols = [r[1] for r in cur.execute("PRAGMA table_info(questions)")]

if "media_type" not in cols:
    cur.execute("ALTER TABLE questions ADD COLUMN media_type VARCHAR(10) NOT NULL DEFAULT 'none'")
    print("media_type ustuni qo'shildi.")
else:
    print("media_type allaqachon mavjud.")

if "media_url" not in cols:
    cur.execute("ALTER TABLE questions ADD COLUMN media_url VARCHAR(500)")
    print("media_url ustuni qo'shildi.")
else:
    print("media_url allaqachon mavjud.")

con.commit()
con.close()