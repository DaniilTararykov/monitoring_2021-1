"""Foundation Year ad, 4:5 (1080×1350), in the carousels' style.

python3 foundation_ad.py OUT_DIR [PRICE]  writes OUT_DIR/foundation-ad.html; node shoot.js OUT_DIR 1350 makes the PNG.
PRICE is the text of the price line, e.g. "от 9 500 €"; without it a red placeholder shows.
"""
import pathlib, re, sys

PUB = pathlib.Path(__file__).resolve().parent.parent / "capitaliano-video" / "public"
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
PRICE = sys.argv[2] if len(sys.argv) > 2 else None

FONTS = "".join(
    f"@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-{s}-{w}-normal.woff2); font-weight: {w};"
    + (" unicode-range: U+0400-045F;" if s == "cyrillic" else "") + " }\n"
    for w in (400, 500, 700) for s in ("cyrillic", "latin"))

CSS = FONTS + """
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --g: rgb(47,141,79); --dg: #1B5E34; --ink: #333; --red: #D9434B; --pink: #FDE6E6; --cream: #FFFCF9; }
body { width: 1080px; height: 1350px; overflow: hidden; font-family: IT; color: var(--ink); position: relative; letter-spacing: -0.02em;
       background: var(--cream); background-image: radial-gradient(#EADFD3 2.5px, transparent 2.5px); background-size: 36px 36px; background-position: 18px 18px; }
.pent { position: absolute; }
.pad { position: absolute; inset: 70px 70px; }
.tag { display: inline-block; background: var(--g); color: #fff; font-weight: 500; font-size: 30px; padding: 14px 30px; border-radius: 999px; }
h1 { font-size: 92px; line-height: 1; font-weight: 700; letter-spacing: -0.045em; margin-top: 44px; color: var(--ink); }
h1 em { color: var(--g); font-style: normal; }
.lead { font-size: 36px; line-height: 1.32; margin-top: 30px; max-width: 900px; }
.lead b { font-weight: 700; }
.list { margin-top: 34px; display: flex; flex-direction: column; gap: 18px; }
.li { display: flex; gap: 22px; align-items: center; font-size: 34px; line-height: 1.25; font-weight: 500; }
.dot { flex: none; width: 54px; height: 54px; border-radius: 50%; background: var(--g); color: #fff; font-weight: 700; font-size: 30px; display: flex; align-items: center; justify-content: center; }
.with { margin-top: 40px; }
.wk { font-size: 28px; font-weight: 700; color: var(--g); }
.chips { display: flex; gap: 14px; margin-top: 14px; flex-wrap: wrap; }
.chips span { background: #fff; border: 3px solid var(--g); color: var(--dg); font-size: 30px; font-weight: 500; padding: 10px 24px; border-radius: 999px; }
.price { position: absolute; left: 0; right: 0; bottom: 0; background: #fff; border-radius: 36px; padding: 34px 40px; display: flex; align-items: center; justify-content: space-between; gap: 30px;
         box-shadow: 0 6px 14px rgba(0,0,0,.05), 0 30px 60px rgba(27,94,52,.16); }
.price .k { font-size: 28px; font-weight: 500; color: #777; }
.price .v { font-size: 64px; font-weight: 700; color: var(--dg); letter-spacing: -0.04em; line-height: 1.05; margin-top: 4px; white-space: nowrap; }
.price .v.todo { color: var(--red); }
.cta { background: var(--red); color: #fff; font-size: 34px; font-weight: 700; padding: 26px 38px; border-radius: 999px; white-space: nowrap; }
"""

price = (f'<div class="v">{PRICE}</div>' if PRICE
         else '<div class="v todo">ЦЕНА?</div>')

BODY = f"""
<img class="pent" src="{PUB}/shapes/pentagon-mint.png" style="width:440px;right:-150px;top:-130px;transform:rotate(18deg)">
<img class="pent" src="{PUB}/shapes/pentagon-pink.png" style="width:380px;left:-200px;top:1010px;transform:rotate(-14deg)">
<div class="pad">
  <div style="display:flex;align-items:center;justify-content:space-between">
    <img src="{PUB}/logo.png" style="height:58px">
    <div class="tag">Foundation Year 🇮🇹</div>
  </div>
  <h1>Поступайте с&nbsp;нами на&nbsp;<em>Foundation Year</em> в&nbsp;Италию</h1>
  <div class="lead"><b>Подготовительный год в итальянском университете</b> для выпускников школы. Даёт недостающий 12-й год обучения и открывает дорогу на бакалавриат.</div>
  <div class="list">
    <div class="li"><div class="dot">1</div>Итальянский язык и профильные предметы</div>
    <div class="li"><div class="dot">2</div>Учёба и жизнь в Италии уже с первого года</div>
    <div class="li"><div class="dot">3</div>Дальше бакалавриат в Италии</div>
  </div>
  <div class="with">
    <div class="wk">С нами на всех этапах</div>
    <div class="chips"><span>Выбор программы</span><span>Документы</span><span>Виза</span><span>Переезд</span></div>
  </div>
  <div class="price">
    <div><div class="k">Стоимость</div>{price}</div>
    <div class="cta">Узнать подробнее →</div>
  </div>
</div>
"""

body = re.sub(r"(?<=[\s>])([А-Яа-яЁё]{1,2}) ", "\\1&nbsp;", BODY)
(OUT / "foundation-ad.html").write_text(f"<html><head><style>{CSS}</style></head><body>{body}</body></html>")
print("ok")
