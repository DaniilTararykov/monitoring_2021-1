"""Foundation Year ads, 4:5 (1080×1350), in the carousels' style: several variants.

python3 foundation_ad.py OUT_DIR  writes OUT_DIR/foundation-N.html; node shoot.js OUT_DIR 1350 makes the PNGs.
The price is the package «Поступление в вузы Италии» (Foundation / бакалавриат / магистратура).
"""
import pathlib, re, sys

PUB = pathlib.Path(__file__).resolve().parent.parent / "capitaliano-video" / "public"
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)

PRICE = "102&nbsp;575&nbsp;₽"
MONTH = "20&nbsp;515&nbsp;₽"  # 102 575 / 5
PLAN = "рассрочка до 5 месяцев"

FONTS = "".join(
    f"@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-{s}-{w}-normal.woff2); font-weight: {w};"
    + (" unicode-range: U+0400-045F;" if s == "cyrillic" else "") + " }\n"
    for w in (400, 500, 700) for s in ("cyrillic", "latin"))

CSS = FONTS + """
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --g: rgb(47,141,79); --dg: #1B5E34; --ink: #333; --red: #D9434B; --pink: #FDE6E6; --cream: #FFFCF9; }
body { width: 1080px; height: 1350px; overflow: hidden; font-family: IT; color: var(--ink); position: relative; letter-spacing: -0.02em;
       background: var(--cream); background-image: radial-gradient(#EADFD3 2.5px, transparent 2.5px); background-size: 36px 36px; background-position: 18px 18px; }
body.green { background: var(--g); background-image: radial-gradient(rgba(255,255,255,.12) 2.5px, transparent 2.5px); background-size: 36px 36px; color: #fff; }
.pent { position: absolute; }
.pad { position: absolute; inset: 70px 70px; }
.top { display: flex; align-items: center; justify-content: space-between; }
.logo { height: 58px; }
.logo-pill { background: var(--cream); border-radius: 999px; padding: 12px 26px; }
.logo-pill img { height: 46px; display: block; }
.tag { display: inline-block; background: var(--g); color: #fff; font-weight: 500; font-size: 30px; padding: 14px 30px; border-radius: 999px; }
h1 { font-size: 92px; line-height: 1; font-weight: 700; letter-spacing: -0.045em; margin-top: 44px; }
h1 em { color: var(--g); font-style: normal; }
.lead { font-size: 36px; line-height: 1.32; margin-top: 30px; }
.lead b { font-weight: 700; }
.list { margin-top: 34px; display: flex; flex-direction: column; gap: 18px; }
.li { display: flex; gap: 22px; align-items: center; font-size: 34px; line-height: 1.25; font-weight: 500; }
.dot { flex: none; width: 54px; height: 54px; border-radius: 50%; background: var(--g); color: #fff; font-weight: 700; font-size: 30px; display: flex; align-items: center; justify-content: center; }
.chips { display: flex; gap: 14px; flex-wrap: wrap; }
.chips span { background: #fff; border: 3px solid var(--g); color: var(--dg); font-size: 30px; font-weight: 500; padding: 10px 24px; border-radius: 999px; }
.price { position: absolute; left: 0; right: 0; bottom: 0; background: #fff; border-radius: 36px; padding: 32px 40px; display: flex; align-items: center; justify-content: space-between; gap: 24px;
         box-shadow: 0 6px 14px rgba(0,0,0,.05), 0 30px 60px rgba(27,94,52,.16); color: var(--ink); }
.price .k { font-size: 27px; font-weight: 500; color: #777; }
.price .v { font-size: 66px; font-weight: 700; color: var(--dg); letter-spacing: -0.04em; line-height: 1.05; margin-top: 2px; white-space: nowrap; }
.price .s { font-size: 27px; font-weight: 500; color: var(--g); margin-top: 4px; }
.cta { background: var(--red); color: #fff; font-size: 34px; font-weight: 700; padding: 26px 36px; border-radius: 999px; white-space: nowrap; }
.eq { flex: 1; background: #fff; border-radius: 28px; padding: 18px 10px 20px; text-align: center; font-size: 84px; line-height: 1; color: var(--ink); box-shadow: 0 10px 30px rgba(27,94,52,.12); }
.eq.g { background: var(--g); color: #fff; } .eq.dg { background: var(--dg); color: #fff; }
.eq small { display: block; font-size: 24px; font-weight: 500; margin-top: 8px; opacity: .85; }
.op { font-size: 64px; color: var(--g); }
.steps { margin-top: 40px; display: flex; flex-direction: column; gap: 0; }
.st { display: flex; gap: 24px; align-items: flex-start; position: relative; padding-bottom: 22px; }
.st:not(:last-child)::before { content: ""; position: absolute; left: 26px; top: 56px; bottom: 0; border-left: 4px dotted var(--g); }
.st .dot { width: 56px; height: 56px; background: #A3D9B1; color: #fff; font-size: 32px; }
.st b { display: block; font-size: 36px; font-weight: 700; line-height: 1.1; }
.st small { display: block; font-size: 26px; color: #666; margin-top: 4px; line-height: 1.25; }
"""

def nbsp(body):
    # No one- or two-letter word left at a line's end.
    return re.sub(r"(?<=[\s>])([А-Яа-яЁё]{1,2}) ", "\\1&nbsp;", body)

def page(n, body, cls=""):
    (OUT / f"foundation-{n}.html").write_text(
        f"<html><head><style>{CSS}</style></head><body class='{cls}'>{nbsp(body)}</body></html>")

MINT = f'<img class="pent" src="{PUB}/shapes/pentagon-mint.png" style="width:440px;right:-150px;top:-130px;transform:rotate(18deg)">'
PINK = f'<img class="pent" src="{PUB}/shapes/pentagon-pink.png" style="width:380px;left:-200px;top:1010px;transform:rotate(-14deg)">'
TOP = f'<div class="top"><img class="logo" src="{PUB}/logo.png"><div class="tag">Foundation Year 🇮🇹</div></div>'
PRICEBAR = f"""<div class="price">
    <div><div class="k">Сопровождение под ключ</div><div class="v">{PRICE}</div><div class="s">{PLAN}</div></div>
    <div class="cta">Узнать подробнее →</div>
  </div>"""

# 1. What it is: the offer, three facts, our stages, the price.
page(1, MINT + PINK + f"""
<div class="pad">{TOP}
  <h1>Поступайте с нами на <em>Foundation Year</em> в Италию</h1>
  <div class="lead"><b>Подготовительный год в итальянском университете</b> для выпускников школы. Даёт недостающий 12-й год обучения и открывает дорогу на бакалавриат.</div>
  <div class="list">
    <div class="li"><div class="dot">1</div>Итальянский язык и профильные предметы</div>
    <div class="li"><div class="dot">2</div>Учёба и жизнь в Италии уже с первого года</div>
    <div class="li"><div class="dot">3</div>Дальше бакалавриат в Италии</div>
  </div>
  <div style="margin-top:36px;background:var(--pink);border-radius:24px;padding:20px 28px;font-size:30px;line-height:1.3"><b style="color:var(--red)">Обучение обычно платное:</b> ≈ 2&nbsp;000–6&nbsp;000&nbsp;€ за год в госвузах.<br>Нужны аттестат за 11 классов и язык B1–B2.</div>
  {PRICEBAR}
</div>""")

# 2. The hook: 11 school years are not enough.
page(2, MINT + PINK + f"""
<div class="pad">{TOP}
  <div style="margin-top:70px;font-size:40px;font-weight:700;color:var(--red)">Окончили 11 классов?</div>
  <h1 style="margin-top:14px;font-size:96px">Для вуза в Италии нужно <em>12 лет</em> учёбы</h1>
  <div class="lead" style="margin-top:36px">Недостающий год можно закрыть <b>в самой Италии</b>: Foundation Year в итальянском университете. Это год языка и профильных предметов, а потом бакалавриат.</div>
  <div style="display:flex;align-items:center;gap:22px;margin-top:44px;font-weight:700">
    <div class="eq">11<small>классов школы</small></div><div class="op">+</div>
    <div class="eq g">1<small>Foundation в&nbsp;Италии</small></div><div class="op">=</div>
    <div class="eq dg">12<small>и бакалавриат</small></div>
  </div>
  {PRICEBAR}
</div>""")

# 3. Our path in six steps.
steps = [("Знакомство", "обсуждаем запрос и риски, заключаем договор"),
         ("Подбор программ", "до 10 программ под ваши требования"),
         ("Заявки", "готовим документы и подаём к дедлайнам"),
         ("Предзачисление", "оформляем на портале Universitaly"),
         ("Виза", "собираем документы для консульства"),
         ("Зачисление", "вы студент итальянского университета")]
page(3, MINT + f"""
<div class="pad">{TOP}
  <h1 style="font-size:78px;margin-top:40px">Foundation Year в&nbsp;Италии:<br><em>6&nbsp;шагов</em> с&nbsp;нами</h1>
  <div class="steps">{"".join(f'<div class="st"><div class="dot">{i}</div><div><b>{t}</b><small>{d}</small></div></div>' for i, (t, d) in enumerate(steps, 1))}</div>
  {PRICEBAR}
</div>""")

# 4. Price first, on green.
page(4, f"""
<img class="pent" src="{PUB}/shapes/pentagon-mint.png" style="width:440px;right:-160px;top:-130px;transform:rotate(16deg);opacity:.35">
<div class="pad">
  <div class="top"><div class="logo-pill"><img src="{PUB}/logo.png"></div></div>
  <div style="margin-top:80px;font-size:44px;font-weight:700">Поступление на Foundation Year в&nbsp;Италию</div>
  <div style="font-size:30px;font-weight:500;opacity:.85;margin-top:16px">сопровождение под ключ</div>
  <div style="font-size:150px;font-weight:700;letter-spacing:-0.05em;line-height:1;margin-top:30px;white-space:nowrap">{PRICE}</div>
  <div style="display:inline-block;margin-top:26px;background:#fff;color:var(--dg);font-size:36px;font-weight:700;padding:16px 30px;border-radius:999px">или {MONTH} в месяц: {PLAN}</div>
  <div style="margin-top:70px;display:flex;flex-direction:column;gap:24px;font-size:42px;font-weight:500">
    <div>✓ Подбор до 10 программ</div>
    <div>✓ Документы и заявки к дедлайнам</div>
    <div>✓ Universitaly и виза</div>
  </div>
  <div style="position:absolute;bottom:0;left:0;background:var(--red);color:#fff;font-size:38px;font-weight:700;padding:28px 46px;border-radius:999px">Узнать подробнее →</div>
</div>""", "green")

# 5. Requirements and what it costs: the university's fee and ours, side by side.
REQS = ["Аттестат за 11 классов", "Возраст от 17 лет", "Английский B1–B2 или итальянский: зависит от программы",
        "Мотивационное письмо, в части вузов тест", "Перевод аттестата и подтверждение его ценности"]
page(5, MINT + f"""
<div class="pad">{TOP}
  <h1 style="font-size:76px;margin-top:40px">Foundation Year в&nbsp;Италии: <em>что нужно</em> и&nbsp;сколько стоит</h1>
  <div style="margin-top:34px;font-size:28px;font-weight:700;color:var(--g)">ТРЕБОВАНИЯ</div>
  <div class="list" style="margin-top:14px;gap:12px">{"".join(f'<div class="li" style="font-size:31px"><div class="dot" style="width:44px;height:44px;font-size:24px">✓</div>{r}</div>' for r in REQS)}</div>
  <div style="margin-top:34px;background:var(--pink);border-radius:28px;padding:26px 32px">
    <div style="font-size:28px;font-weight:700;color:var(--red)">ОБУЧЕНИЕ ОБЫЧНО ПЛАТНОЕ</div>
    <div style="font-size:31px;line-height:1.3;margin-top:8px"><b>≈ 2&nbsp;000–6&nbsp;000&nbsp;€ за год</b> в государственных вузах, в частных от ~9&nbsp;000&nbsp;€. Платится университету.</div>
  </div>
  {PRICEBAR}
</div>""")

# 6. Fees of real programmes (2026/27–2027/28, from the universities' pages; Cattolica from a listing).
FEES = [("Турин", "UniTo", "2&nbsp;000&nbsp;€"), ("Павия", "UniPV", "5&nbsp;000&nbsp;€"),
        ("Венеция", "Ca’ Foscari", "5&nbsp;000&nbsp;€"), ("Падуя", "UniPD", "6&nbsp;000&nbsp;€"),
        ("Милан", "Cattolica", "~9&nbsp;450&nbsp;€")]
page(6, MINT + PINK + f"""
<div class="pad">{TOP}
  <div style="margin-top:50px;font-size:38px;font-weight:700;color:var(--red)">Foundation Year почти всегда платный</div>
  <h1 style="font-size:84px;margin-top:10px">Сколько стоит год <em>в&nbsp;вузах Италии</em></h1>
  <div style="margin-top:36px;background:#fff;border-radius:28px;padding:10px 34px;box-shadow:0 10px 30px rgba(27,94,52,.1)">
    {"".join(f'<div style="display:flex;justify-content:space-between;align-items:center;padding:18px 0;border-bottom:{"0" if i == len(FEES) - 1 else "2px solid #F0EAE3"}"><div style="font-size:34px;font-weight:700">{c} <span style="font-weight:500;color:#888;font-size:28px">{u}</span></div><div style="font-size:40px;font-weight:700;color:var(--dg)">{f}</div></div>' for i, (c, u, f) in enumerate(FEES))}
  </div>
  <div style="font-size:24px;color:#888;margin-top:14px">Цены за год обучения на 2026/27–2027/28, по данным вузов. Могут меняться.</div>
  {PRICEBAR}
</div>""")

# 7. The one ad: why (11 + 1 = 12), what it takes, what the university charges, and us.
CARD = "flex:1;background:#fff;border-radius:28px;padding:24px 28px;box-shadow:0 10px 30px rgba(27,94,52,.1)"
page(7, MINT + PINK + f"""
<div class="pad">{TOP}
  <div style="margin-top:44px;font-size:40px;font-weight:700;color:var(--red)">Окончили 11 классов?</div>
  <h1 style="margin-top:10px;font-size:86px">Ваш путь в&nbsp;вуз Италии: <em>Foundation Year</em></h1>
  <div style="font-size:32px;line-height:1.3;margin-top:22px">Итальянским вузам нужно 12 лет учёбы. Недостающий год можно пройти <b>в самой Италии</b> и сразу идти на бакалавриат.</div>
  <div style="display:flex;align-items:center;gap:18px;margin-top:28px;font-weight:700">
    <div class="eq" style="font-size:70px">11<small>классов школы</small></div><div class="op">+</div>
    <div class="eq g" style="font-size:70px">1<small>Foundation в&nbsp;Италии</small></div><div class="op">=</div>
    <div class="eq dg" style="font-size:70px">12<small>и бакалавриат</small></div>
  </div>
  <div style="display:flex;gap:18px;margin-top:22px">
    <div style="{CARD}">
      <div style="font-size:24px;font-weight:700;color:var(--g)">ЧТО НУЖНО</div>
      <div style="font-size:28px;line-height:1.4;margin-top:8px">✓ Аттестат за 11 классов<br>✓ Возраст от 17 лет<br>✓ Язык B1–B2</div>
    </div>
    <div style="{CARD};background:var(--pink);box-shadow:none">
      <div style="font-size:24px;font-weight:700;color:var(--red)">ОБУЧЕНИЕ ПЛАТНОЕ</div>
      <div style="font-size:46px;font-weight:700;color:var(--ink);letter-spacing:-0.04em;margin-top:6px;white-space:nowrap">2–6 тыс. €</div>
      <div style="font-size:26px;line-height:1.25;margin-top:2px">за год в госвузах, оплата вузу</div>
    </div>
  </div>
  <div style="margin-top:26px;font-size:24px;font-weight:700;color:var(--g)">С НАМИ</div>
  <div class="chips" style="margin-top:10px;gap:10px"><span style="font-size:27px;padding:8px 20px">Подбор до 10 программ</span><span style="font-size:27px;padding:8px 20px">Заявки</span><span style="font-size:27px;padding:8px 20px">Universitaly</span><span style="font-size:27px;padding:8px 20px">Виза</span></div>
  <div class="price">
    <div><div class="k">Проведём через всё поступление</div><div class="v">{PRICE}</div><div class="s">{PLAN}</div></div>
    <div class="cta">Узнать подробнее →</div>
  </div>
</div>""")

print("ok")
