"""
Bir martalik migratsiya: questions jadvaliga `difficulty` ustunini qo'shadi.
"""
import os
import sqlite3

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "instance", "quiz.db")

con = sqlite3.connect(DB_PATH)
cur = con.cursor()
cols = [r[1] for r in cur.execute("PRAGMA table_info(questions)")]
if "difficulty" in cols:
    print("difficulty ustuni allaqachon mavjud.")
else:
    cur.execute("ALTER TABLE questions ADD COLUMN difficulty VARCHAR(10) NOT NULL DEFAULT 'medium'")
    con.commit()
    print("difficulty ustuni qo'shildi. Barcha mavjud savollar 'medium' qilindi.")
con.close()