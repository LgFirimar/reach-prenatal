"""Build Canva-importable, editable PPTX files of the REACH poster and handout card.

Canva: Create a design -> Import file -> choose the .pptx. Text stays editable.
Run: python3 scripts/make-canva-pptx.py   (needs python-pptx; regenerate QR first if the URL changes)
"""
from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

ROOT = Path(__file__).resolve().parent.parent
LOGO = ROOT / "public/logo-full.png"
QR = ROOT / "print/reach-app-qr.png"
OUT = ROOT / "print/canva"
URL = "https://lgfirimar.github.io/reach-prenatal/"
NAVY, BLUE, MINT, INK, GREY, RED = (RGBColor.from_string(c) for c in
    ("134B7D", "386D9C", "C0E9DB", "112639", "45566A", "B3261E"))
FONT = "Lato"


def rect(slide, x, y, w, h, color):
    s = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, x, y, w, h)
    s.fill.solid(); s.fill.fore_color.rgb = color; s.line.fill.background()
    return s


def text(slide, x, y, w, h, lines):
    """lines: list of (text, size_pt, color, bold)."""
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame; tf.word_wrap = True
    for i, (t, size, color, bold) in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = PP_ALIGN.CENTER
        r = p.add_run(); r.text = t
        r.font.size = Pt(size); r.font.color.rgb = color; r.font.bold = bold; r.font.name = FONT
    return tb


def centered_pic(slide, path, page_w, y, w):
    return slide.shapes.add_picture(str(path), int((page_w - w) / 2), y, width=w)


def poster():
    prs = Presentation(); W, H = Inches(8.5), Inches(11)
    prs.slide_width, prs.slide_height = W, H
    s = prs.slides.add_slide(prs.slide_layouts[6])
    rect(s, 0, 0, W, Inches(0.12), NAVY)
    rect(s, 0, H - Inches(0.3), W, Inches(0.3), MINT)
    logo = centered_pic(s, LOGO, W, Inches(0.35), Inches(1.6))
    text(s, Inches(0.6), logo.top + logo.height + Inches(0.05), W - Inches(1.2), Inches(1.0), [
        ("Scan for the REACH app", 32, BLUE, True),
        ("Free · No account · Works without internet", 16, INK, False)])
    frame = rect(s, int((W - Inches(4.1)) / 2), Inches(3.05), Inches(4.1), Inches(4.1), RGBColor(255, 255, 255))
    frame.line.color.rgb = BLUE; frame.line.width = Pt(3)
    centered_pic(s, QR, W, Inches(3.15), Inches(3.9))
    text(s, Inches(0.6), Inches(7.35), W - Inches(1.2), Inches(2.2), [
        ("Your next steps at the clinic", 15, INK, False),
        ("What is free · What to bring", 15, INK, False),
        ("What to do in an emergency", 15, INK, False),
        ("Emergency? Call 911.", 16, RED, True)])
    text(s, Inches(0.6), Inches(10.1), W - Inches(1.2), Inches(0.4), [(URL, 11, GREY, False)])
    prs.save(OUT / "reach-poster-letter.pptx")


def card():
    """4 x 6 in handout card (portrait), for reception / exam rooms."""
    prs = Presentation(); W, H = Inches(4), Inches(6)
    prs.slide_width, prs.slide_height = W, H
    s = prs.slides.add_slide(prs.slide_layouts[6])
    rect(s, 0, 0, W, Inches(0.08), NAVY)
    rect(s, 0, H - Inches(0.15), W, Inches(0.15), MINT)
    logo = centered_pic(s, LOGO, W, Inches(0.18), Inches(0.85))
    text(s, Inches(0.2), logo.top + logo.height, W - Inches(0.4), Inches(0.7), [
        ("Scan for the REACH app", 18, BLUE, True),
        ("Free · No account · Works offline", 10, INK, False)])
    centered_pic(s, QR, W, Inches(1.75), Inches(2.5))
    text(s, Inches(0.2), Inches(4.35), W - Inches(0.4), Inches(1.2), [
        ("Next steps · What is free · What to bring", 10, INK, False),
        ("Emergency? Call 911.", 12, RED, True),
        (URL, 7, GREY, False)])
    prs.save(OUT / "reach-card-4x6.pptx")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    poster(); card()
    print("wrote", *sorted(p.name for p in OUT.glob("*.pptx")))
