"""Istituto Marangoni ad, 4:5 (1080×1350), same style as foundation_ad.py.

python3 marangoni_ad.py OUT_DIR  writes OUT_DIR/marangoni-1.html; node shoot.js OUT_DIR 1350 makes the PNG.
Fees: Marangoni admission pack 2025-26 (Milano, 3-year courses, international): ~20-26k € a year + 4 000 € enrolment.
"""
import pathlib, re, sys

PUB = pathlib.Path(__file__).resolve().parent.parent / "capitaliano-video" / "public"
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
PRICE = "102&nbsp;575&nbsp;₽"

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
.top { display: flex; align-items: center; justify-content: space-between; }
.logo { height: 58px; }
.tag { display: inline-block; background: var(--g); color: #fff; font-weight: 500; font-size: 30px; padding: 14px 30px; border-radius: 999px; }
h1 { font-size: 88px; line-height: 1; font-weight: 700; letter-spacing: -0.045em; }
h1 em { color: var(--g); font-style: normal; }
.label { position: relative; margin: 44px 0 0 30px; width: 880px; background: #fff; border-radius: 18px 30px 30px 18px;
         box-shadow: 0 6px 14px rgba(0,0,0,.05), 0 30px 60px rgba(27,94,52,.18); transform: rotate(-3deg); display: flex; }
.label .hole { position: absolute; left: 34px; top: 50%; width: 34px; height: 34px; margin-top: -17px; border-radius: 50%; background: var(--cream); box-shadow: inset 0 2px 5px rgba(0,0,0,.15); }
.label .string { position: absolute; left: -60px; top: 50%; width: 120px; border-top: 4px solid var(--red); transform: rotate(-24deg); transform-origin: right; margin-top: -2px; }
.label .l { padding: 28px 30px 28px 100px; border-right: 3px dashed #E8E0D6; width: 430px; }
.label .r { padding: 28px 36px; flex: 1; }
.label .cap { font-size: 22px; font-weight: 700; letter-spacing: .08em; color: #A39887; }
.label .name { font-size: 52px; font-weight: 700; line-height: 1; letter-spacing: -0.04em; margin-top: 10px; color: var(--dg); }
.label .city { font-size: 30px; font-weight: 500; margin-top: 14px; }
.label .meta { font-size: 26px; color: #777; margin-top: 18px; line-height: 1.3; }
.label ul { list-style: none; margin-top: 12px; display: flex; flex-direction: column; gap: 8px; }
.label li { font-size: 32px; font-weight: 500; }
.label li::before { content: "✂ "; color: var(--red); font-size: 26px; }
.facts { display: flex; gap: 20px; margin-top: 50px; }
.fact { flex: 1; border-radius: 30px; padding: 22px 30px 24px; }
.fact .k { font-size: 24px; font-weight: 700; letter-spacing: .03em; }
.fact .t { font-size: 29px; line-height: 1.3; margin-top: 10px; }
.fact .big { font-size: 60px; font-weight: 700; letter-spacing: -0.04em; line-height: 1; margin-top: 12px; white-space: nowrap; }
.help { position: absolute; left: 0; right: 0; bottom: 0; background: var(--g); color: #fff; border-radius: 36px; padding: 32px 44px;
        box-shadow: 0 30px 60px rgba(27,94,52,.25); }
.help .h { font-size: 36px; font-weight: 700; }
.help .row { display: flex; align-items: baseline; gap: 26px; margin-top: 8px; }
.help .v { font-size: 84px; font-weight: 700; letter-spacing: -0.05em; line-height: 1.05; white-space: nowrap; }
.help .s { font-size: 30px; font-weight: 500; opacity: .9; }
"""

def nbsp(body):
    return re.sub(r"(?<=[\s>])([А-Яа-яЁё]{1,2}) ", "\\1&nbsp;", body)

body = f"""
<img class="pent" src="{PUB}/shapes/pentagon-mint.png" style="width:440px;right:-150px;top:-130px;transform:rotate(18deg)">
<img class="pent" src="{PUB}/shapes/pentagon-pink.png" style="width:380px;left:-200px;top:1010px;transform:rotate(-14deg)">
<div class="pad">
  <div class="top"><img class="logo" src="{PUB}/logo.png"><div class="tag">Мода и дизайн 🇮🇹</div></div>
  <div style="margin-top:40px;font-size:40px;font-weight:700;color:var(--red)">Мечтаете работать в&nbsp;моде?</div>
  <h1 style="margin-top:14px">Учитесь ей там,<br>где её <em>создают</em></h1>
  <div class="label"><div class="string"></div><div class="hole"></div>
    <div class="l"><div class="cap">MADE IN ITALY</div><div class="name">Istituto Marangoni</div>
      <div class="city">Милан · Флоренция</div><div class="meta">3 года · на английском<br>или итальянском</div></div>
    <div class="r"><div class="cap">СОСТАВ</div><ul><li>Fashion Design</li><li>Styling</li><li>Interior Design</li><li>Communication</li></ul></div>
  </div>
  <div class="facts">
    <div class="fact" style="background:#fff;box-shadow:0 10px 30px rgba(27,94,52,.1)"><div class="k" style="color:var(--g)">ЧТО НУЖНО</div>
      <div class="t">✓ Аттестат школы<br>✓ Английский B1–B2<br>✓ Портфолио</div></div>
    <div class="fact" style="background:var(--pink)"><div class="k" style="color:var(--red)">ОБУЧЕНИЕ ПЛАТНОЕ</div>
      <div class="big">20–26 тыс. €</div><div class="t" style="margin-top:8px">за год, частный институт</div></div>
  </div>
  <div class="help"><div class="h">Поможем поступить в Istituto Marangoni</div>
    <div class="row"><div class="v">{PRICE}</div><div class="s">рассрочка до 5 месяцев</div></div></div>
</div>"""
(OUT / "marangoni-1.html").write_text(f"<html><head><style>{CSS}</style></head><body>{nbsp(body)}</body></html>")
print("ok")

# 2-3. Fashion-magazine cover: serif masthead, cover lines, a round price sticker, a barcode.
SERIF = "".join(
    f"@font-face {{ font-family: PF; src: url({PUB}/fonts/playfair-display-{s}-800-normal.woff2); font-weight: 800;"
    + (" unicode-range: U+0400-045F;" if s == "cyrillic" else "") + " }\n" for s in ("cyrillic", "latin"))
SERIF += "".join(
    f"@font-face {{ font-family: CV; src: url({PUB}/fonts/caveat-{s}-700-normal.woff2); font-weight: 700;"
    + (" unicode-range: U+0400-045F;" if s == "cyrillic" else "") + " }\n" for s in ("cyrillic", "latin"))
MAG = SERIF + """
body.mag { --bg: #1B5E34; --fg: #FFFCF9; --mute: rgba(255,252,249,.7); --rule: rgba(255,252,249,.28); --acc: #FDE6E6;
           background: var(--bg); background-image: none; color: var(--fg); }
body.mag.light { --bg: #FFFCF9; --fg: #1B5E34; --mute: #6b6b6b; --rule: #E3D9CD; --acc: #D9434B; }
.mast { font-family: PF; font-weight: 800; font-size: 246px; line-height: .8; letter-spacing: -0.04em; margin-top: 30px; margin-left: -6px; }
.issue { display: flex; justify-content: space-between; font-size: 24px; font-weight: 700; letter-spacing: .14em; color: var(--mute);
         border-top: 2px solid var(--rule); border-bottom: 2px solid var(--rule); padding: 12px 0; margin-top: 30px; }
.hand { font-family: CV; font-weight: 700; font-size: 64px; color: var(--acc); line-height: 1; transform: rotate(-3deg); display: inline-block; }
.cover h2 { font-family: PF; font-weight: 800; font-size: 86px; line-height: .98; letter-spacing: -0.02em; margin-top: 8px; }
.lines { margin-top: 26px; width: 610px; }
.ln { border-top: 2px solid var(--rule); padding: 12px 0 13px; }
.ln .k { font-size: 22px; font-weight: 700; letter-spacing: .12em; color: var(--mute); }
.ln .t { font-size: 34px; font-weight: 500; margin-top: 6px; line-height: 1.2; }
.ln .t b { font-weight: 700; }
.sticker { position: absolute; right: -6px; bottom: 120px; width: 330px; height: 330px; border-radius: 50%; background: #D9434B; color: #fff;
           display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; transform: rotate(10deg);
           box-shadow: 0 24px 50px rgba(0,0,0,.28); outline: 3px dashed rgba(255,255,255,.55); outline-offset: -16px; }
.sticker .a { font-size: 27px; font-weight: 700; line-height: 1.15; }
.sticker .p { font-size: 62px; font-weight: 700; letter-spacing: -0.04em; margin-top: 8px; white-space: nowrap; }
.sticker .b { font-size: 23px; font-weight: 500; margin-top: 6px; opacity: .92; }
.bar { position: absolute; left: 0; bottom: 0; display: flex; align-items: flex-end; gap: 20px; }
.bar .code { width: 150px; height: 64px; background: repeating-linear-gradient(90deg, var(--fg) 0 3px, transparent 3px 6px, var(--fg) 6px 7px, transparent 7px 11px, var(--fg) 11px 15px, transparent 15px 17px); }
.bar .logo-pill { background: #FFFCF9; border-radius: 999px; padding: 10px 22px; }
.bar .logo-pill img { height: 40px; display: block; }
"""

def cover(n, cls):
    b = f"""
<div class="pad">
  <div class="issue"><span>CAPITALIANO</span><span>МОДА · ДИЗАЙН · ИТАЛИЯ</span><span>2027</span></div>
  <div class="mast">MILANO</div>
  <div class="cover" style="margin-top:36px">
    <div class="hand">Мечтаете о моде?</div>
    <h2>Поступите в<br>Istituto Marangoni</h2>
  </div>
  <div class="lines">
    <div class="ln"><div class="k">ГДЕ И СКОЛЬКО</div><div class="t">Милан или Флоренция, <b>3 года</b></div></div>
    <div class="ln"><div class="k">НАПРАВЛЕНИЯ</div><div class="t">Fashion Design, Styling, Interior, Communication</div></div>
    <div class="ln"><div class="k">ЧТО НУЖНО</div><div class="t">Аттестат, английский B1–B2, портфолио</div></div>
    <div class="ln"><div class="k">ОБУЧЕНИЕ ПЛАТНОЕ</div><div class="t"><b>20–26 тыс. €</b> за год</div></div>
  </div>
  <div class="sticker"><div class="a">Поможем<br>поступить</div><div class="p">{PRICE}</div><div class="b">рассрочка до 5 мес.</div></div>
  <div class="bar"><div class="logo-pill"><img src="{PUB}/logo.png"></div><div class="code"></div></div>
</div>"""
    (OUT / f"marangoni-{n}.html").write_text(f"<html><head><style>{CSS}{MAG}</style></head><body class='mag {cls}'>{nbsp(b)}</body></html>")

cover(2, "")
cover(3, "light")
