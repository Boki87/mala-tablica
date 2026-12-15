"""Offline A4 renderer. See docs/resources.md for dependencies."""
import io
import json
import os
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps
from reportlab.graphics.barcode import qrencoder
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

OUT = Path("printables")
FONTS = Path(os.getenv("NOTO_DIR", "/usr/share/fonts/noto"))
W, H = A4
M = 40
RIGHT = W - M
TEAL, INK = "#155e58", "#173834"
FONT = FONTS / "NotoSans-Bold.ttf"


def share():
    image = Image.new("RGB", (1200, 630), "#f3f7f5")
    draw = ImageDraw.Draw(image)
    mark = Image.open("icons/icon-512.png").resize((166, 166), Image.Resampling.LANCZOS)
    image.paste(mark, (517, 69), mark.convert("RGBA"))
    for y, size, label in [(308, 90, "Mala tablica"), (414, 48, "Množenje i deljenje"), (527, 34, "tablica.rs")]:
        draw.text((600, y), label, anchor="mm", font=ImageFont.truetype(FONT, size), fill=TEAL)
    image.save("icons/share.png", optimize=True)


def qr(canvas, url):
    code = qrencoder.QRCode(None, qrencoder.QRErrorCorrectLevel.M)
    code.addData(url)
    code.make()
    n = code.getModuleCount()
    step = 60 / (n + 8)
    canvas.setFillColorRGB(0, 0, 0)
    for row in range(n):
        for col in range(n):
            if code.isDark(row, col):
                canvas.rect(RIGHT - (n + 4 - col) * step, M + (n + 3 - row) * step,
                            step + .05, step + .05, stroke=0, fill=1)


def render(doc, key, matrix):
    text = doc["text"]
    tasks = doc["tasks"]
    color = doc["category"] == "color"
    blank = doc["category"] == "blank"
    ink = INK if color else "#171717"
    accent = TEAL if color else ink
    file = doc["keyFile" if key else "file"]
    canvas = Canvas(str(OUT / (file + ".pdf")), pagesize=A4, invariant=1, pageCompression=1)
    canvas.setAuthor("Mala Tablica · tablica.rs")
    canvas.setTitle(text["title"] + (" · " + text["key"] if key else ""))
    canvas.setSubject(text["check" if key else "instruction"])
    boxes = []

    def label(x, y, value, size=12, bold=False, fill=ink, align="left"):
        value = str(value)
        font = "Bold" if bold else "Regular"
        width = pdfmetrics.stringWidth(value, font, size)
        left = x - width * {"left": 0, "right": 1, "center": .5}[align]
        box = (left, y - size * .26, left + width, y + size * .8)
        assert box[0] >= M - .1 and box[2] <= RIGHT + .1 and box[1] >= M - 1 and box[3] <= H - M, (file, value, box)
        for a, b, c, d in boxes:
            assert box[0] >= c or box[2] <= a or box[1] >= d or box[3] <= b, (file, value, box)
        boxes.append(box)
        canvas.setFont(font, size)
        canvas.setFillColor(HexColor(fill))
        canvas.drawString(left, y, value)

    def line(x, y, x2, y2, width=.7, stroke="#666666"):
        canvas.setStrokeColor(HexColor(stroke))
        canvas.setLineWidth(width)
        canvas.line(x, y, x2, y2)

    label(M, 791, text["key" if key else "kind"].upper(), 11, True, accent)
    if tasks:
        label(RIGHT, 791, "A4", 10, True, align="right")
    label(M, 751, text["title"], 24 if tasks else 26, True, accent)
    label(M, 724, text["check" if key else "instruction"], 13)
    if (tasks or blank) and not key:
        label(M, 681, text["name"], 12, True)
        line(M + 32, 679, 321, 679)
        label(348, 681, text["date"], 12, True)
        line(399, 679, RIGHT, 679)
    if tasks:
        rows = len(tasks) // 2
        pitch = 460 / rows
        size = {10: 19, 15: 16, 25: 13}[rows]
        line(W / 2, 185, W / 2, 651, .55, "#bdbdbd")
        for i, problem in enumerate(tasks):
            col, row = divmod(i, rows)
            x = M + 10 + col * 277
            y = 644 - (row + .5) * pitch - size * .32
            op = "·" if problem["operation"] == "multiply" else ":"
            label(x + 22, y, f"{i+1}.", 10, fill="#494949", align="right")
            label(x + 139, y, f'{problem["left"]} {op} {problem["right"]} =', size, align="right")
            if key:
                label(x + 155, y, problem["answer"], size, True)
            else:
                line(x + 151, y - 2, x + 215, y - 2)
        if not key:
            label(M, 149, text["score"], 12, True)
            line(188, 147, 234, 147)
            label(244, 149, f"/ {len(tasks)}", 12, True)
            if text["tip"]:
                label(M, 124, text["tip"], 11)
    else:
        cell = (W - 2 * M) / 11
        top = 651 if blank else 688
        for row in range(11):
            for col in range(11):
                x, y = M + cell * col, top - cell * (row + 1)
                header = not row or not col
                if color:
                    bg = TEAL if header else "#ffe8b9" if row == col else "#edf7f3" if row % 2 else "#ffffff"
                    canvas.setFillColor(HexColor(bg))
                    canvas.rect(x, y, cell, cell, fill=1, stroke=0)
                if header or not blank:
                    value = (row or col or "·") if header else matrix[row-1][col-1]
                    label(x + cell/2, y + cell/2 - 6, value, 17, header or row == col,
                          "#ffffff" if color and header else ink, "center")
        for j in range(12):
            pos = cell * j
            style = (1.4 if j == 1 else .6, "#94b5a8" if color else "#636363")
            line(M + pos, top, M + pos, top - 11*cell, *style)
            line(M, top - pos, RIGHT, top - pos, *style)
        if not blank:
            label(M, 145, text["pattern"], 13, True, accent)
            label(M, 123, text["example"], 11)
            label(RIGHT, 132, "4 · 4 = 16      5 · 5 = 25", 15, True, accent, "right")
    line(M, 107, RIGHT, 107, .7)
    label(M, 84, "Mala Tablica · tablica.rs", 11, True, accent)
    label(M, 64, doc["url"], 10)
    label(M, 45, text["permission"], 9)
    canvas.linkURL(doc["url"], (M, 60, M + 300, 77), relative=0)
    qr(canvas, doc["url"])
    canvas.showPage()
    canvas.save()


def raster(file, width):
    result = subprocess.run(["pdftoppm", "-gray", "-scale-to-x", str(width), "-scale-to-y", "-1",
                             "-singlefile", str(file)], check=True, stdout=subprocess.PIPE)
    return Image.open(io.BytesIO(result.stdout))


def check(doc, key, file, matrix):
    import zxingcpp
    from pypdf import PdfReader
    pdf = PdfReader(file)
    assert len(pdf.pages) == 1 and pdf.metadata.title.startswith(doc["text"]["title"])
    page = pdf.pages[0]
    assert abs(float(page.mediabox.width) - W) < .01 and abs(float(page.mediabox.height) - H) < .01
    content = page.extract_text().splitlines()
    assert doc["text"]["permission"] in content and doc["url"] in content
    assert not any("\ufffd" in row or "\x00" in row for row in content)
    tokens = " ".join(content).split()
    if doc["tasks"]:
        pos = tokens.index("1.")
        for i, task in enumerate(doc["tasks"]):
            op = "·" if task["operation"] == "multiply" else ":"
            expected = [f"{i+1}.", str(task["left"]), op, str(task["right"]), "="]
            if key:
                expected.append(str(task["answer"]))
            assert tokens[pos:pos+len(expected)] == expected, (file, expected)
            pos += len(expected)
    else:
        start = tokens.index("·")
        expected = ["·"] + list(map(str, range(1, 11)))
        for i, row in enumerate(matrix, 1):
            expected.append(str(i))
            if doc["category"] != "blank":
                expected.extend(map(str, row))
        assert tokens[start:start+len(expected)] == expected
        if doc["category"] == "blank":
            assert tokens[start+len(expected)] == "Mala"
    preview = raster(file, 1240)
    box = ImageOps.invert(preview).getbbox()
    assert min(box[0], box[1], preview.width-box[2], preview.height-box[3]) >= 70, file
    code = zxingcpp.read_barcode(preview.crop((1000, 1510, 1240, preview.height)))
    assert code and code.text == doc["url"], file


def main():
    if "--share" in sys.argv:
        share()
        return
    data = json.load(sys.stdin)
    checking = "--check" in sys.argv
    if not checking:
        for weight in ["Regular", "Bold"]:
            pdfmetrics.registerFont(TTFont(weight, str(FONTS / f"NotoSans-{weight}.ttf")))
        OUT.mkdir(exist_ok=True)
    count = 0
    for doc in data["documents"]:
        for key in ([False, True] if doc["keyFile"] else [False]):
            stem = OUT / doc["keyFile" if key else "file"]
            file = stem.with_suffix(".pdf")
            if checking:
                check(doc, key, file, data["matrix"])
            else:
                render(doc, key, data["matrix"])
                if not key:
                    png = subprocess.check_output(["pdftoppm", "-png", "-singlefile", "-scale-to", "850", str(file)])
                    Image.open(io.BytesIO(png)).save(stem.with_suffix(".webp"), quality=86, method=6)
            count += 1
    print("Validated" if checking else "Generated", count, "PDFs")


if __name__ == "__main__":
    main()
