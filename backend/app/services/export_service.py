"""Excel eksport yordamchisi."""
from io import BytesIO

from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill


def build_results_excel(attempts) -> BytesIO:
    wb = Workbook()
    ws = wb.active
    ws.title = "Natijalar"

    headers = [
        "№", "F.I.Sh.", "Bo'lim", "To'g'ri", "Noto'g'ri",
        "Foiz (%)", "Sarflangan vaqt (s)", "Sana/vaqt", "Holat",
    ]
    ws.append(headers)

    header_font = Font(bold=True, color="FFFFFF")
    header_fill = PatternFill("solid", fgColor="1F4E78")
    for cell in ws[1]:
        cell.font = header_font
        cell.fill = header_fill
        cell.alignment = Alignment(horizontal="center", vertical="center")

    for i, a in enumerate(attempts, start=1):
        ws.append([
            i,
            a.full_name,
            a.department,
            a.correct_count,
            a.incorrect_count,
            a.score_percent,
            a.duration_seconds,
            a.submitted_at.strftime("%Y-%m-%d %H:%M:%S") if a.submitted_at else "",
            a.status,
        ])

    widths = [6, 28, 24, 10, 12, 10, 20, 20, 16]
    for idx, w in enumerate(widths, start=1):
        ws.column_dimensions[chr(64 + idx)].width = w

    stream = BytesIO()
    wb.save(stream)
    stream.seek(0)
    return stream