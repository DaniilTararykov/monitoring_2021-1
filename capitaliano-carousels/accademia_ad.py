"""Accademia Italiana (Interior & Product Design) ads, 4:5 (1080×1350): three concepts.

python3 accademia_ad.py OUT_DIR  writes OUT_DIR/accademia-N.html; node shoot.js OUT_DIR 1350 makes the PNGs.
Facts from the user's post and accademiaitaliana.com/en (FAQ «Tuition Fees 2027/2028», extra-EU, enrolment included):
Foundation 8 500 €, бакалавриат 13 900 €/год, магистратура 14 400 €/год; Флоренция и Рим; с 1984; диплом MUR; стипендии до 30 %.
"""
import pathlib, re, sys

PUB = pathlib.Path(__file__).resolve().parent.parent / "capitaliano-video" / "public"
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
PRICE = "102&nbsp;575&nbsp;₽"

def face(fam, name, weights):
    return "".join(
        f"@font-face {{ font-family: {fam}; src: url({PUB}/fonts/{name}-{s}-{w}-normal.woff2); font-weight: {w};"
        + (" unicode-range: U+0400-045F;" if s == "cyrillic" else "") + " }\n"
        for w in weights for s in ("cyrillic", "latin"))

CSS = face("IT", "inter-tight", (400, 500, 700)) + face("PF", "playfair-display", (800,)) + face("CV", "caveat", (700,)) + """
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --g: rgb(47,141,79); --dg: #1B5E34; --ink: #333; --red: #D9434B; --pink: #FDE6E6; --mint: #A3D9B1; --cream: #FFFCF9; }
body { width: 1080px; height: 1350px; overflow: hidden; font-family: IT; color: var(--ink); position: relative; letter-spacing: -0.02em;
       background: var(--cream); background-image: radial-gradient(#EADFD3 2.5px, transparent 2.5px); background-size: 36px 36px; background-position: 18px 18px; }
.pent { position: absolute; }
.pad { position: absolute; inset: 70px 70px; }
.top { display: flex; align-items: center; justify-content: space-between; }
.logo { height: 58px; }
.logo-pill { background: var(--cream); border-radius: 999px; padding: 12px 26px; }
.logo-pill img { height: 46px; display: block; }
.tag { display: inline-block; background: var(--g); color: #fff; font-weight: 500; font-size: 28px; padding: 14px 28px; border-radius: 999px; }
.kick { font-size: 38px; font-weight: 700; color: var(--red); }
h1 { font-size: 84px; line-height: 1; font-weight: 700; letter-spacing: -0.045em; }
h1 em { color: var(--g); font-style: normal; }
.sub { font-size: 30px; font-weight: 500; color: #777; margin-top: 18px; }
.help { position: absolute; left: 0; right: 0; bottom: 0; background: var(--g); color: #fff; border-radius: 36px; padding: 30px 44px;
        box-shadow: 0 30px 60px rgba(27,94,52,.25); }
.help .h { font-size: 34px; font-weight: 700; }
.help .row { display: flex; align-items: baseline; gap: 26px; margin-top: 6px; }
.help .v { font-size: 80px; font-weight: 700; letter-spacing: -0.05em; line-height: 1.05; white-space: nowrap; }
.help .s { font-size: 29px; font-weight: 500; opacity: .9; }
/* 1: track */
.track { position: relative; margin-top: 40px; }
.track::before { content: ""; position: absolute; left: 203px; top: 40px; bottom: 40px; width: 6px; border-radius: 3px; background: linear-gradient(var(--mint), var(--dg)); }
.stn { display: flex; align-items: center; gap: 0; height: 128px; position: relative; }
.stn .d { width: 250px; font-size: 58px; font-weight: 700; letter-spacing: -0.04em; color: var(--dg); text-align: left; white-space: nowrap; }
.stn .d small { font-size: 28px; font-weight: 500; }
.stn .pin { position: absolute; left: 190px; width: 32px; height: 32px; border-radius: 50%; background: #fff; border: 7px solid var(--g); }
.stn .c { flex: 1; background: #fff; border-radius: 26px; padding: 18px 28px; box-shadow: 0 8px 24px rgba(27,94,52,.1); margin-left: 0; }
.stn .c { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.stn .c .fee { flex: none; background: var(--pink); color: var(--red); font-size: 26px; font-weight: 700; padding: 10px 18px; border-radius: 999px; white-space: nowrap; }
.stn .c b { display: block; font-size: 34px; font-weight: 700; }
.stn .c span { display: block; font-size: 26px; color: #666; margin-top: 4px; }
.stn .d { padding-left: 0; }
/* 2: blueprint */
body.bp { background: var(--dg); background-image: linear-gradient(rgba(255,255,255,.07) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.07) 2px, transparent 2px),
          linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px);
          background-size: 120px 120px, 120px 120px, 30px 30px, 30px 30px; color: var(--cream); }
.bp h1 { font-family: PF; font-weight: 800; letter-spacing: -0.02em; font-size: 72px; line-height: 1.04; }
.bp h1 em { color: var(--pink); font-family: CV; font-weight: 700; font-size: 96px; }
.bp .sub { color: rgba(255,252,249,.75); }
.bp .help { background: var(--cream); color: var(--ink); }
.bp .help .v { color: var(--dg); } .bp .help .s { color: var(--g); }
/* 3: swatches */
.chips { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; margin-top: 46px; }
.chip { background: #fff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 28px rgba(27,94,52,.14); }
.chip:nth-child(odd) { transform: rotate(-2.5deg); } .chip:nth-child(even) { transform: rotate(2deg) translateY(14px); }
.chip .sw { height: 250px; display: flex; align-items: center; justify-content: center; font-size: 96px; }
.chip .nm { padding: 18px 18px 20px; }
.chip .code { font-size: 19px; font-weight: 700; letter-spacing: .1em; color: #A39887; }
.chip .t { font-size: 27px; font-weight: 700; line-height: 1.12; margin-top: 6px; color: var(--ink); }
.perks { display: flex; flex-direction: column; gap: 14px; margin-top: 64px; }
.perk { display: flex; align-items: center; gap: 18px; font-size: 32px; font-weight: 500; }
.perk i { flex: none; width: 48px; height: 48px; border-radius: 50%; background: var(--g); color: #fff; font-style: normal; font-weight: 700; font-size: 26px; display: flex; align-items: center; justify-content: center; }
"""

def nbsp(body):
    return re.sub(r"(?<=[\s>])([А-Яа-яЁё]{1,2}) ", "\\1&nbsp;", body)

FLAG = '<div style="position:absolute;left:0;right:0;top:0;height:16px;z-index:5;background:linear-gradient(90deg,#009246 0 33.33%,#fff 33.33% 66.66%,#CE2B37 66.66%)"></div>'

def page(n, body, cls=""):
    body = FLAG + body
    (OUT / f"accademia-{n}.html").write_text(f"<html><head><style>{CSS}</style></head><body class='{cls}'>{nbsp(body)}</body></html>")

MINT = f'<img class="pent" src="{PUB}/shapes/pentagon-mint.png" style="width:440px;right:-150px;top:-130px;transform:rotate(18deg)">'
PINK = f'<img class="pent" src="{PUB}/shapes/pentagon-pink.png" style="width:380px;left:-200px;top:1010px;transform:rotate(-14deg)">'
TOP = f'<div class="top"><img class="logo" src="{PUB}/logo.png"><div class="tag" style="background:var(--red);font-weight:700">Поступление в Италию 🇮🇹</div></div>'
HELP = f"""<div class="help"><div class="h">Поможем поступить в Италию: Accademia Italiana</div>
  <div class="row"><div class="v">{PRICE}</div><div class="s">рассрочка до 5 месяцев</div></div></div>"""

# 1. The whole track on one line.
stations = [("9", "мес", "Foundation Year", "язык и основы дизайна", "8&nbsp;500&nbsp;€"),
            ("3", "года", "Бакалавриат", "интерьеры, мебель, 3D", "13&nbsp;900&nbsp;€/год"),
            ("2", "года", "Магистратура", "интерьер и свет", "14&nbsp;400&nbsp;€/год"),
            ("PhD", "", "Докторантура", "исследования в дизайне", "")]
page(1, MINT + PINK + f"""
<div class="pad">{TOP}
  <div class="kick" style="margin-top:56px">Хотите проектировать интерьеры?</div>
  <h1 style="margin-top:14px">Учитесь на дизайнера<br><em>в Италии</em></h1>
  <div class="sub">Accademia Italiana · Флоренция и Рим · с 1984 года</div>
  <div class="track">{"".join(f'<div class="stn"><div class="d"{" style=font-size:50px" if a=="PhD" else ""}>{a}<small> {b}</small></div><div class="pin"></div><div class="c"><div><b>{t}</b><span>{s}</span></div>{f'<div class="fee">{fee}</div>' if fee else ''}</div></div>' for a, b, t, s, fee in stations)}</div>
  {HELP}
</div>""")

# 2. Blueprint: the floor plan of a designer's career, each room a stage.
W = 'stroke="#FFFCF9" stroke-width="9" stroke-linecap="square" fill="none"'
def room(x, y, n, t, s):
    return (f'<circle cx="{x-6}" cy="{y-62}" r="24" fill="#D9434B"/><text x="{x-6}" y="{y-53}" font-size="26" font-weight="700" fill="#fff" text-anchor="middle" font-family="IT">{n}</text>'
            f'<text x="{x}" y="{y}" font-size="34" font-weight="700" fill="#FFFCF9" text-anchor="middle" font-family="IT">{t}</text>'
            f'<text x="{x}" y="{y+44}" font-size="40" font-weight="700" fill="#FDE6E6" text-anchor="middle" font-family="CV">{s}</text>')
plan = f"""<svg width="940" height="600" viewBox="0 0 940 600" style="display:block;margin-top:34px;overflow:visible">
  <g stroke="rgba(255,252,249,.6)" stroke-width="2"><line x1="20" y1="14" x2="920" y2="14"/><line x1="20" y1="2" x2="20" y2="26"/><line x1="920" y1="2" x2="920" y2="26"/></g>
  <rect x="250" y="0" width="440" height="30" fill="#1B5E34"/>
  <text x="470" y="23" font-size="24" font-weight="700" fill="rgba(255,252,249,.85)" text-anchor="middle" font-family="IT" letter-spacing="2">ПОЛНЫЙ ТРЕК ≈ 6 ЛЕТ + PhD</text>
  <rect x="20" y="50" width="900" height="530" {W}/>
  <path d="M360 50 V130 M360 210 V430 M360 510 V580 M20 280 H360 M360 340 H700 M780 340 H920 M560 340 V430 M560 510 V580" {W}/>
  <g stroke="rgba(255,252,249,.55)" stroke-width="3" fill="none">
    <path d="M360 130 L440 130 M440 130 A80 80 0 0 1 360 210" stroke-dasharray="6 6"/>
    <path d="M700 340 L700 420 M700 420 A80 80 0 0 0 780 340" stroke-dasharray="6 6"/>
  </g>
  <g stroke="rgba(255,252,249,.35)" stroke-width="3" fill="none">
    <rect x="60" y="470" width="150" height="70" rx="12"/><rect x="60" y="470" width="150" height="22" rx="8"/>
    <circle cx="285" cy="505" r="38"/><rect x="760" y="80" width="130" height="60" rx="6"/><line x1="420" y1="300" x2="540" y2="300"/>
  </g>
  {room(190, 175, 1, "Foundation", "9 месяцев")}
  {room(640, 215, 2, "Бакалавриат", "3 года")}
  {room(740, 480, 3, "Магистратура", "2 года")}
  {room(460, 480, 4, "PhD", "наука")}
  {room(190, 385, 5, "Карьера", "Job Placement")}
</svg>"""
page(2, f"""
<div class="pad">
  <div class="top"><div class="logo-pill"><img src="{PUB}/logo.png"></div><div class="tag" style="background:var(--red);font-weight:700">Поступление в Италию 🇮🇹</div></div>
  <h1 style="margin-top:50px">Спроектируйте карьеру<br>дизайнера <em>в Италии</em></h1>
  <div class="sub">Accademia Italiana: Флоренция и Рим, госдиплом Италии</div>
  {plan}
  {HELP}
</div>""", "bp")

# 3. Paint swatches: who you become.
chips = [("#2F8D4F", "🛋️", "IT-01", "Дизайнер интерьеров"), ("#FDE6E6", "🪑", "IT-02", "Дизайнер мебели"),
         ("#A3D9B1", "💡", "IT-03", "Предметный дизайнер"), ("#1B5E34", "📐", "IT-04", "Своя студия")]
page(3, MINT + PINK + f"""
<div class="pad">{TOP}
  <div class="kick" style="margin-top:56px">Выберите свой оттенок профессии</div>
  <h1 style="margin-top:14px">Учитесь дизайну<br><em>в Италии</em></h1>
  <div class="chips">{"".join(f'<div class="chip"><div class="sw" style="background:{c}">{e}</div><div class="nm"><div class="code">{k}</div><div class="t">{t}</div></div></div>' for c, e, k, t in chips)}</div>
  <div class="perks">
    <div class="perk"><i>✓</i>Флоренция или Рим, госдиплом Италии</div>
    <div class="perk"><i>✓</i>Стипендии до 30% и помощь с работой</div>
  </div>
  {HELP}
</div>""")
print("ok")
