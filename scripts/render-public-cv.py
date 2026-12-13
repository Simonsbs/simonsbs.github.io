"""Render the optional, checked-in portfolio CV after editing its Markdown.

Run npm ci, python -m pip install Markdown playwright, python -m playwright
install chromium, then python scripts/render-public-cv.py. The site build
itself needs only the finished PDF.
"""
from base64 import b64encode
from pathlib import Path

from markdown import markdown
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public/media/Simon_Stirling_Lead_Solution_Architect_CV.md"


def font(name):
    package = ROOT / "node_modules/@fontsource-variable" / name / "files"
    data = (package / f"{name}-latin-wght-normal.woff2").read_bytes()
    return f"""@font-face {{
        font-family: {name};
        font-weight: 300 800;
        src: url(data:font/woff2;base64,{b64encode(data).decode()}) format('woff2');
    }}"""


styles = """
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; }
body { font: 400 11pt/1.4 dm-sans, sans-serif; color: #263c50; }
main { width: 210mm; height: 296.8mm; padding: 14mm 16mm 12mm; display: flex; flex-direction: column; }
main + main { break-before: page; }
article { border-top: 3pt solid #087475; }
h1, h2, h3, strong { color: #0a2339; }
h1, h3 { font: 750 12.3pt/1.3 manrope, sans-serif; }
h1 { font-size: 33pt; letter-spacing: -1.2pt; margin: 6pt 0 0; }
h1 + p { color: #086568; font-size: 17pt; font-weight: 650; }
h1 + p + p { font-size: 11.2pt; margin: 1pt 0 7pt; color: #0a2339; font-weight: 550; }
h1 ~ p:nth-child(-n+6):nth-child(n+4) { font-size: 10.3pt; margin-top: 2pt; }
h1 ~ p:nth-child(4) { padding-top: 6pt; border-top: 1px solid #bfd4d6; }
h2 { font: 800 10.4pt/1.2 manrope, sans-serif; letter-spacing: 1.1pt; text-transform: uppercase;
     color: #086568; padding-bottom: 5pt; margin: 15pt 0 7pt; border-bottom: 1px solid #bfd4d6; }
h3 { margin: 9pt 0 3pt; }
main:first-child h3 + p { font-weight: 550; font-size: 10pt; color: #436271; }
p + p { margin-top: 6pt; }
ul { padding-left: 13pt; margin: 6pt 0 0; }
li { padding-left: 2pt; margin-top: 5pt; }
li::marker { color: #087475; }
strong { font-weight: 700; }
a { color: #086568; font-weight: 600; text-underline-offset: 2px; }
h3 a, strong a { font-weight: inherit; }
footer { margin-top: auto; padding-top: 6pt; border-top: 1px solid #bfd4d6; display: flex;
         justify-content: space-between; font-size: 9pt; color: #436271; }
"""

pages = SOURCE.read_text(encoding="utf-8").split(r"\pagebreak")
if len(pages) != 2:
    raise ValueError("Expected two pages separated by one Markdown page break.")

html = f"""<!doctype html><html lang="en-GB"><meta charset="utf-8">
<title>Simon Stirling | Lead Solution Architect</title>
<style>{font("dm-sans")}{font("manrope")}{styles}</style><body>"""
for number, source in enumerate(pages, start=1):
    html += f"""<main><article>{markdown(source)}</article>
    <footer><span>Simon Stirling &nbsp; / &nbsp; Lead Solution Architect</span>
    <span>bestdev.co.il &nbsp; / &nbsp; {number} of 2</span></footer></main>"""

with sync_playwright() as engine:
    browser = engine.chromium.launch()
    page = browser.new_page()
    page.emulate_media(media="print")
    page.set_content(html + "</body></html>")
    page.evaluate("document.fonts.ready")
    gaps = []
    for number, sheet in enumerate(page.locator("main").all(), start=1):
        spare = sheet.evaluate("""el => el.clientHeight - parseFloat(getComputedStyle(el).paddingTop)
            - parseFloat(getComputedStyle(el).paddingBottom)
            - el.querySelector('article').offsetHeight - el.querySelector('footer').offsetHeight""")
        print(f"Page {number} has {spare:.0f}px before the footer")
        gaps.append(spare)
    if min(gaps) < 12:
        raise ValueError("Shorten the text to leave room for each footer.")
    page.pdf(path=SOURCE.with_suffix(".pdf"), prefer_css_page_size=True,
             print_background=True, tagged=True, outline=True)
    browser.close()
