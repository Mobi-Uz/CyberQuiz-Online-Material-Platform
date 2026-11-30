"""
PDF eksport (reportlab): natijalar, reyting va bitta xodim hisoboti.
O'zbekcha va ruscha matn uchun Unicode shrift kerak: DejaVu Sans / Liberation / Arial
avtomatik qidiriladi. Topilmasa Helvetica (faqat lotin) ishlatiladi.
Shrift qo'lda berish uchun: app/assets/fonts/DejaVuSans.ttf va DejaVuSans-Bold.ttf
"""
import os
from datetime import datetime, timedelta
from io import BytesIO
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

TZ_OFFSET_HOURS = 5  # O'zbekiston vaqti (UTC+5)
ORANGE = colors.HexColor("#f97316")

_HERE = os.path.dirname(os.path.abspath(__file__))
_FONTS = [
    (os.path.join(_HERE, "..", "assets", "fonts", "DejaVuSans.ttf"), os.path.join(_HERE, "..", "assets", "fonts", "DejaVuSans-Bold.ttf")),
    ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
    ("/usr/share/fonts/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf"),
    ("/usr/share/fonts/TTF/DejaVuSans.ttf", "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf"),
    ("/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"),
    ("C:/Windows/Fonts/arial.ttf", "C:/Windows/Fonts/arialbd.ttf"),
    ("/System/Library/Fonts/Supplemental/Arial.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"),
    ("/Library/Fonts/Arial.ttf", "/Library/Fonts/Arial Bold.ttf"),
]
_cache = {}


def _fonts():
    if _cache:
        return _cache["f"], _cache["fb"]
    candidates = list(_FONTS)
    try:  # matplotlib bilan birga DejaVu keladi
        import matplotlib
        d = os.path.join(matplotlib.get_data_path(), "fonts", "ttf")
        candidates.append((os.path.join(d, "DejaVuSans.ttf"), os.path.join(d, "DejaVuSans-Bold.ttf")))
    except Exception:
        pass
    for reg, bold in candidates:
        if os.path.exists(reg):
            pdfmetrics.registerFont(TTFont("QFont", reg))
            pdfmetrics.registerFont(TTFont("QFont-Bold", bold if os.path.exists(bold) else reg))
            _cache.update(f="QFont", fb="QFont-Bold")
            return "QFont", "QFont-Bold"
    _cache.update(f="Helvetica", fb="Helvetica-Bold")
    return "Helvetica", "Helvetica-Bold"


L = {
    "uz": {
        "results": "Test natijalari", "rating": "Reyting", "attempt": "Xodim natijasi",
        "generated": "Yaratilgan", "participants": "Ishtirokchilar", "avg": "O'rtacha natija",
        "no": "№", "name": "F.I.Sh.", "dept": "Bo'lim", "correct": "To'g'ri", "wrong": "Noto'g'ri",
        "percent": "Foiz", "time": "Vaqt", "date": "Sana", "status": "Holat", "place": "O'rin",
        "submitted": "Yakunlangan", "auto_submitted": "Vaqt tugadi", "in_progress": "Jarayonda",
        "started": "Boshlangan", "finished": "Yuborilgan", "result": "Natija",
        "correct_mark": "to'g'ri javob", "chosen_mark": "tanlangan", "no_answer": "Javob berilmagan",
        "level": {"easy": "Oson", "medium": "O'rta", "hard": "Qiyin"},
        "rule": "Tartib: ko'p to'g'ri javob → kam vaqt → yuqori foiz",
    },
    "ru": {
        "results": "Результаты теста", "rating": "Рейтинг", "attempt": "Результат сотрудника",
        "generated": "Создано", "participants": "Участники", "avg": "Средний результат",
        "no": "№", "name": "Ф.И.О.", "dept": "Отдел", "correct": "Верно", "wrong": "Неверно",
        "percent": "Процент", "time": "Время", "date": "Дата", "status": "Статус", "place": "Место",
        "submitted": "Завершён", "auto_submitted": "Время истекло", "in_progress": "В процессе",
        "started": "Начат", "finished": "Отправлен", "result": "Результат",
        "correct_mark": "правильный ответ", "chosen_mark": "выбрано", "no_answer": "Ответ не дан",
        "level": {"easy": "Лёгкий", "medium": "Средний", "hard": "Сложный"},
        "rule": "Порядок: больше правильных → меньше времени → выше процент",
    },
}


def _dt(v):
    if not v:
        return "—"
    if isinstance(v, str):
        try:
            v = datetime.fromisoformat(v.rstrip("Z"))
        except ValueError:
            return v
    return (v + timedelta(hours=TZ_OFFSET_HOURS)).strftime("%d.%m.%Y %H:%M")


def _mmss(s):
    s = int(s or 0)
    return f"{s // 60}:{s % 60:02d}"


def _styles():
    f, fb = _fonts()
    return {
        "title": ParagraphStyle("t", fontName=fb, fontSize=18, leading=22, textColor=colors.HexColor("#c2410c")),
        "sub": ParagraphStyle("s", fontName=f, fontSize=9, leading=13, textColor=colors.HexColor("#6b7280")),
        "cell": ParagraphStyle("c", fontName=f, fontSize=9, leading=11),
        "q": ParagraphStyle("q", fontName=fb, fontSize=10.5, leading=14, spaceBefore=6, spaceAfter=3),
        "opt": ParagraphStyle("o", fontName=f, fontSize=9.5, leading=13, leftIndent=6, rightIndent=6, spaceAfter=2, borderPadding=3),
    }


def _p(text, style):
    return Paragraph(escape(str(text)), style)


def _doc(buf, title, landscape_mode):
    size = landscape(A4) if landscape_mode else A4
    return SimpleDocTemplate(buf, pagesize=size, leftMargin=12 * mm, rightMargin=12 * mm,
                             topMargin=14 * mm, bottomMargin=16 * mm, title=title)


def _footer(canvas, doc):
    f, _ = _fonts()
    canvas.saveState()
    canvas.setFont(f, 8)
    canvas.setFillColor(colors.HexColor("#9ca3af"))
    canvas.drawString(12 * mm, 8 * mm, "CyberQuiz")
    canvas.drawRightString(doc.pagesize[0] - 12 * mm, 8 * mm, str(doc.page))
    canvas.restoreState()


def _table(data, widths, extra=None):
    f, fb = _fonts()
    t = Table(data, colWidths=[w * mm for w in widths], repeatRows=1)
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), ORANGE), ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), fb), ("FONTNAME", (0, 1), (-1, -1), f), ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#fff7ed")]),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#e5e7eb")),
        ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]
    t.setStyle(TableStyle(style + (extra or [])))
    return t


def _head(story, s, title, lines):
    story.append(Paragraph(escape(title), s["title"]))
    story.append(Spacer(1, 2 * mm))
    story.append(Paragraph(escape("  ·  ".join(lines)), s["sub"]))
    story.append(Spacer(1, 5 * mm))


def build_results_pdf(rows, lang="uz") -> BytesIO:
    """rows: dict ro'yxati (full_name, department, correct_count, incorrect_count,
    score_percent, duration_seconds, submitted_at, status)."""
    lb, s = L[lang], _styles()
    buf = BytesIO()
    avg = round(sum(r["score_percent"] or 0 for r in rows) / len(rows)) if rows else 0
    story = []
    _head(story, s, lb["results"], [f'{lb["generated"]}: {_dt(datetime.utcnow())}', f'{lb["participants"]}: {len(rows)}', f'{lb["avg"]}: {avg}%'])
    data = [[lb["no"], lb["name"], lb["dept"], lb["correct"], lb["wrong"], lb["percent"], lb["time"], lb["date"], lb["status"]]]
    for i, r in enumerate(rows, 1):
        data.append([i, _p(r["full_name"], s["cell"]), _p(r["department"], s["cell"]), r["correct_count"], r["incorrect_count"],
                     f'{r["score_percent"]}%', _mmss(r["duration_seconds"]), _dt(r["submitted_at"]), lb.get(r["status"], r["status"])])
    story.append(_table(data, [10, 58, 44, 18, 20, 18, 22, 38, 30]))
    _doc(buf, lb["results"], True).build(story, onFirstPage=_footer, onLaterPages=_footer)
    buf.seek(0)
    return buf


def build_rating_pdf(rows, lang="uz") -> BytesIO:
    """rows allaqachon reyting tartibida bo'lishi kerak."""
    lb, s = L[lang], _styles()
    buf = BytesIO()
    story = []
    _head(story, s, lb["rating"], [f'{lb["generated"]}: {_dt(datetime.utcnow())}', lb["rule"]])
    data = [[lb["place"], lb["name"], lb["dept"], lb["correct"], lb["percent"], lb["time"], lb["date"]]]
    for i, r in enumerate(rows, 1):
        data.append([i, _p(r["full_name"], s["cell"]), _p(r["department"], s["cell"]),
                     f'{r["correct_count"]}/{r.get("total_questions") or ""}'.rstrip("/"),
                     f'{r["score_percent"]}%', _mmss(r["duration_seconds"]), _dt(r["submitted_at"])])
    medals = ["#fde68a", "#e5e7eb", "#fdba74"]
    extra = [("BACKGROUND", (0, i + 1), (-1, i + 1), colors.HexColor(medals[i])) for i in range(min(3, len(rows)))]
    story.append(_table(data, [16, 70, 52, 24, 22, 24, 40], extra))
    _doc(buf, lb["rating"], True).build(story, onFirstPage=_footer, onLaterPages=_footer)
    buf.seek(0)
    return buf


def build_attempt_pdf(info, details, lang="uz") -> BytesIO:
    """Bitta xodimning savol-javoblari."""
    lb, s = L[lang], _styles()
    f, fb = _fonts()
    buf = BytesIO()
    story = []
    _head(story, s, f'{lb["attempt"]}: {info["full_name"]}', [info["department"], f'{lb["generated"]}: {_dt(datetime.utcnow())}'])

    meta = [
        [lb["result"], f'{info["correct_count"]} / {len(details)}  ({info["score_percent"]}%)'],
        [lb["time"], _mmss(info["duration_seconds"])],
        [lb["status"], lb.get(info["status"], info["status"])],
        [lb["started"], _dt(info.get("started_at"))],
        [lb["finished"], _dt(info.get("submitted_at"))],
    ]
    mt = Table(meta, colWidths=[40 * mm, 120 * mm])
    mt.setStyle(TableStyle([("FONTNAME", (0, 0), (0, -1), fb), ("FONTNAME", (1, 0), (1, -1), f), ("FONTSIZE", (0, 0), (-1, -1), 10),
                            ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#6b7280")),
                            ("LINEBELOW", (0, 0), (-1, -1), 0.25, colors.HexColor("#e5e7eb")),
                            ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
    story += [mt, Spacer(1, 6 * mm)]

    for d in details:
        level = lb["level"].get(d.get("difficulty") or "", "")
        block = [Paragraph(escape(f'{d["order"]}. {d["question"]}') + (f'  <font size="8" color="#9ca3af">[{escape(level)}]</font>' if level else ""), s["q"])]
        for k, txt in d["options"].items():
            ok, chosen = k == d["correct_option"], k == d["selected_option"]
            marks = ([lb["correct_mark"]] if ok else []) + ([lb["chosen_mark"]] if chosen else [])
            label = f"{k}. {txt}" + (f"  ({', '.join(marks)})" if marks else "")
            st = ParagraphStyle("x", parent=s["opt"])
            if ok:
                st.backColor, st.textColor = colors.HexColor("#dcfce7"), colors.HexColor("#166534")
            elif chosen:
                st.backColor, st.textColor = colors.HexColor("#fee2e2"), colors.HexColor("#991b1b")
            block.append(Paragraph(escape(label), st))
        if d["selected_option"] is None:
            block.append(Paragraph(escape(lb["no_answer"]), ParagraphStyle("n", fontName=f, fontSize=8.5, textColor=colors.HexColor("#c2410c"), leftIndent=6)))
        block.append(Spacer(1, 2 * mm))
        story.append(KeepTogether(block))

    _doc(buf, lb["attempt"], False).build(story, onFirstPage=_footer, onLaterPages=_footer)
    buf.seek(0)
    return buf