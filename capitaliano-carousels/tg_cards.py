"""Telegram-bot cards, 1080×720, Capitaliano style.

python3 tg_cards.py OUT_DIR  writes OUT_DIR/tg-NN-*.html; node shoot.js OUT_DIR 720 makes the PNGs.
"""
import math, pathlib, re, sys

PUB = pathlib.Path(__file__).resolve().parent.parent / "capitaliano-video" / "public"
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)

def face(fam, name, weights):
    return "".join(
        f"@font-face {{ font-family: {fam}; src: url({PUB}/fonts/{name}-{s}-{w}-normal.woff2); font-weight: {w};"
        + (" unicode-range: U+0400-045F;" if s == "cyrillic" else "") + " }\n"
        for w in weights for s in ("cyrillic", "latin"))

CSS = face("IT", "inter-tight", (400, 500, 700)) + face("CV", "caveat", (700,)) + face("PF", "playfair-display", (800,)) + """
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --g: rgb(47,141,79); --dg: #1B5E34; --ink: #333; --red: #D9434B; --pink: #FDE6E6; --mint: #A3D9B1; --amber: #F2B441; --cream: #FFFCF9; }
body { width: 1080px; height: 720px; overflow: hidden; font-family: IT; color: var(--ink); position: relative; letter-spacing: -0.02em;
       background: var(--cream); background-image: radial-gradient(#EADFD3 2.5px, transparent 2.5px); background-size: 36px 36px; background-position: 18px 18px; }
body.green { background: var(--dg); background-image: radial-gradient(rgba(255,255,255,.1) 2.5px, transparent 2.5px); background-size: 36px 36px; color: #fff; }
.flag { position: absolute; left: 0; right: 0; top: 0; height: 12px; z-index: 5; background: linear-gradient(90deg,#009246 0 33.33%,#fff 33.33% 66.66%,#CE2B37 66.66%); }
.pent { position: absolute; }
.pad { position: absolute; inset: 52px 60px 52px; }
.top { display: flex; align-items: center; justify-content: space-between; }
.logo { height: 44px; }
.logo-pill { background: var(--cream); border-radius: 999px; padding: 9px 20px; } .logo-pill img { height: 34px; display: block; }
.tag { background: var(--red); color: #fff; font-weight: 700; font-size: 22px; padding: 10px 20px; border-radius: 999px; }
.kick { font-size: 28px; font-weight: 700; color: var(--red); }
h1 { font-size: 64px; line-height: 1.02; font-weight: 700; letter-spacing: -0.045em; }
h1 em { color: var(--g); font-style: normal; }
.green h1 em { color: #7BE39B; }
.sub { font-size: 28px; color: #666; margin-top: 14px; line-height: 1.3; }
.chips { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 26px; }
.chip { background: #fff; border: 3px solid var(--g); color: var(--dg); font-size: 25px; font-weight: 700; padding: 9px 20px; border-radius: 999px; }
.card { background: #fff; border-radius: 26px; padding: 22px 26px; box-shadow: 0 6px 14px rgba(0,0,0,.04), 0 20px 44px rgba(27,94,52,.13); color: var(--ink); }
.row { display: flex; gap: 16px; }
.tick { display: flex; align-items: center; gap: 16px; font-size: 30px; font-weight: 500; margin-top: 14px; }
.tick i { flex: none; width: 42px; height: 42px; border-radius: 50%; background: var(--g); color: #fff; font-style: normal; font-weight: 700; font-size: 24px; display: flex; align-items: center; justify-content: center; }
.foot { position: absolute; left: 0; right: 0; bottom: 0; background: var(--g); color: #fff; border-radius: 24px; padding: 18px 26px; font-size: 27px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; }
"""

def nbsp(b): return re.sub(r"(?<=[\s>])([А-Яа-яЁё]{1,2}) ", "\\1&nbsp;", b)
def page(name, body, cls=""):
    (OUT / f"{name}.html").write_text(f"<html><head><style>{CSS}</style></head><body class='{cls}'><div class='flag'></div>{nbsp(body)}</body></html>")

LOGO = f'<img class="logo" src="{PUB}/logo.png">'
TAG = '<div class="tag">Поступление в Италию 🇮🇹</div>'
TOP = f'<div class="top">{LOGO}{TAG}</div>'
MINT = f'<img class="pent" src="{PUB}/shapes/pentagon-mint.png" style="width:330px;right:-120px;top:-110px;transform:rotate(18deg)">'
PINK = f'<img class="pent" src="{PUB}/shapes/pentagon-pink.png" style="width:280px;left:-150px;bottom:-130px;transform:rotate(-14deg)">'

def gauge(level, size=380, label=""):
    """Semicircle meter, level 0..1 (0 = left/red, 1 = right/green)."""
    cx, cy, r, w = 200, 200, 150, 44
    def pt(a, rr=r): return cx + rr * math.cos(math.radians(a)), cy - rr * math.sin(math.radians(a))
    arcs = ""
    for a0, a1, c in [(180, 122, "#D9434B"), (118, 62, "#F2B441"), (58, 0, "#2F8D4F")]:
        x0, y0 = pt(a0); x1, y1 = pt(a1)
        arcs += f'<path d="M{x0:.1f} {y0:.1f} A{r} {r} 0 0 1 {x1:.1f} {y1:.1f}" stroke="{c}" stroke-width="{w}" fill="none" stroke-linecap="round"/>'
    nx, ny = pt(180 - 180 * level, r - 40)
    lab = f'<text x="{cx}" y="246" text-anchor="middle" font-family="IT" font-weight="700" font-size="30" fill="#333">{label}</text>' if label else ""
    return f'''<svg style="display:block;margin:0 auto" width="{size}" height="{size*0.62:.0f}" viewBox="0 0 400 250">{arcs}
      <line x1="{cx}" y1="{cy}" x2="{nx:.1f}" y2="{ny:.1f}" stroke="#333" stroke-width="12" stroke-linecap="round"/>
      <circle cx="{cx}" cy="{cy}" r="22" fill="#333"/><circle cx="{cx}" cy="{cy}" r="9" fill="#FFFCF9"/>{lab}</svg>'''

# 01 start
page("tg-01-start", MINT + PINK + f"""<div class="pad">{TOP}
  <div style="display:flex;align-items:center;gap:20px;margin-top:40px">
    <div style="flex:1">
      <div class="kick">Accademia Italiana · Флоренция и Рим</div>
      <h1 style="margin-top:12px">Узнайте свои шансы поступить <em>в&nbsp;Италию</em></h1>
      <div class="chips"><span class="chip">7 вопросов</span><span class="chip">2 минуты</span><span class="chip">🎁 чек-лист</span></div>
    </div>
    <div style="flex:none;margin-top:30px">{gauge(0.82, 340, "Ваши шансы?")}</div>
  </div>
  <div style="position:absolute;bottom:0;left:0;font-size:22px;color:#888">Capitaliano · официальный представитель Accademia Italiana в СНГ</div>
</div>""")

def result(name, level, label, color, title, sub, items, foot):
    page(name, MINT + f"""<div class="pad">{TOP}
  <div style="display:flex;gap:30px;margin-top:30px;align-items:flex-start">
    <div style="flex:none;text-align:center">{gauge(level, 360)}
      <div style="margin-top:-6px;display:inline-block;background:{color};color:#fff;font-size:30px;font-weight:700;padding:10px 26px;border-radius:999px">{label}</div></div>
    <div style="flex:1">
      <h1 style="font-size:58px">{title}</h1>
      <div class="sub" style="margin-top:8px">{sub}</div>
      {"".join(f'<div class="tick"><i>{ic}</i>{t}</div>' for ic, t in items)}
    </div>
  </div>
  <div class="foot"><span>{foot}</span><span>→</span></div>
</div>""")

result("tg-02-result-a", 0.86, "Высокие", "var(--g)", "Шансы <em>высокие</em>", "по вашим ответам",
       [("✓", "Образование подходит"), ("✓", "Язык на нужном уровне"), ("✓", "Сроки реальные")],
       "Следующий шаг: личный план поступления")
result("tg-03-result-b", 0.5, "Есть шансы", "#D99A1E", "Шансы <em>есть</em>", "но кое-что нужно подготовить заранее",
       [("1", "Путь через Foundation Year"), ("2", "Английский до B2"), ("3", "Портфолио от 5 работ")],
       "Разберём ваш случай на консультации")
result("tg-04-result-c", 0.15, "Пока сложно", "var(--red)", "Пока сложно, <em>но решаемо</em>", "вот что может помочь",
       [("✓", "Стипендии до 30%"), ("✓", "Foundation Year"), ("✓", "Старт в 2028")],
       "Начните с чек-листа портфолио")

# 05 offer
def oc(t, price, items, hi=False):
    bg = "var(--g)" if hi else "#fff"; fg = "#fff" if hi else "var(--ink)"; pc = "#fff" if hi else "var(--dg)"
    return f"""<div class="card" style="flex:1;background:{bg};color:{fg};padding:24px 28px">
      <div style="font-size:30px;font-weight:700">⏱ {t}</div>
      <div style="font-size:56px;font-weight:700;letter-spacing:-0.04em;color:{pc};margin-top:4px;white-space:nowrap">{price}</div>
      {"".join(f'<div style="font-size:24px;margin-top:8px;opacity:.92">✓ {x}</div>' for x in items)}</div>"""
page("tg-05-offer", MINT + f"""<div class="pad">{TOP}
  <h1 style="margin-top:28px;font-size:56px">Личная консультация <em>по поступлению</em></h1>
  <div class="row" style="margin-top:24px">
    {oc("30 минут", "3&nbsp;900&nbsp;₽", ["проверим образование", "выберем программу и город", "план по датам и бюджет"])}
    {oc("60 минут", "7&nbsp;900&nbsp;₽", ["всё из 30 минут", "разбор портфолио", "проверка документов"], True)}
  </div>
  <div style="position:absolute;bottom:0;left:0;right:0;font-size:25px;font-weight:700;color:var(--red)">💡 Стоимость консультации засчитывается в сопровождение</div>
</div>""")

# 06 booked
page("tg-06-booked", MINT + PINK + f"""<div class="pad">{TOP}
  <div style="display:flex;align-items:center;gap:22px;margin-top:34px">
    <div style="flex:none;width:96px;height:96px;border-radius:50%;background:var(--g);color:#fff;font-size:58px;display:flex;align-items:center;justify-content:center;font-weight:700">✓</div>
    <h1>Вы записаны <em>на консультацию</em></h1></div>
  <div style="font-size:30px;font-weight:700;margin-top:30px">Подготовьте к звонку:</div>
  <div class="row" style="margin-top:16px">
    <div class="card" style="flex:1;font-size:27px"><div style="font-size:44px">📄</div>Аттестат или диплом (фото)</div>
    <div class="card" style="flex:1;font-size:27px"><div style="font-size:44px">🎨</div>3–5 своих работ, если есть</div>
    <div class="card" style="flex:1;font-size:27px"><div style="font-size:44px">👨‍👩‍👧</div>Вопросы и родителей на звонок</div>
  </div>
</div>""")

# 07 gift
items7 = ["от 5 своих работ", "лучшая работа первой", "эскизы и процесс", "короткие подписи", "один PDF-файл"]
page("tg-07-gift", MINT + f"""<div class="pad">{TOP}
  <div style="display:flex;gap:40px;margin-top:34px;align-items:center">
    <div style="flex:1">
      <div class="kick">🎁 Подарок</div>
      <h1 style="margin-top:10px;font-size:58px">Чек-лист портфолио <em>для поступления на дизайн в Италии</em></h1>
      <div class="sub">Что положить, как оформить и каких ошибок избежать</div>
    </div>
    <div class="card" style="flex:none;width:330px;transform:rotate(4deg);padding:26px 26px 30px">
      <div style="font-size:20px;font-weight:700;color:var(--g);letter-spacing:.06em">ЧЕК-ЛИСТ · PDF</div>
      {"".join(f'<div style="display:flex;gap:12px;align-items:center;margin-top:14px;font-size:22px"><span style="flex:none;width:30px;height:30px;border:3px solid var(--g);border-radius:8px;display:inline-flex;align-items:center;justify-content:center;color:var(--g);font-weight:700">✓</span>{t}</div>' for t in items7)}
    </div>
  </div>
</div>""")

# 08 mistakes
mist = [("Пропустить дедлайн Universitaly", "без него не дадут учебную визу"),
        ("Собрать портфолио за неделю", "на хорошее нужно 2–3 месяца"),
        ("Документы без перевода и легализации", "их вернут, а это минус месяц-два")]
page("tg-08-mistakes", MINT + f"""<div class="pad">{TOP}
  <h1 style="margin-top:26px;font-size:58px"><em>3 ошибки,</em> из-за которых теряют год</h1>
  <div class="row" style="margin-top:28px">{"".join(f'<div class="card" style="flex:1;padding:22px 24px"><div style="font-family:PF;font-weight:800;font-size:64px;color:var(--red);line-height:1">{i}</div><div style="font-size:28px;font-weight:700;margin-top:10px;line-height:1.15">{t}</div><div style="font-size:22px;color:#777;margin-top:8px;line-height:1.25">{d}</div></div>' for i, (t, d) in enumerate(mist, 1))}</div>
</div>""")

# 09 price
rows = [("Foundation Year", "8&nbsp;500 €", "за курс"), ("Бакалавриат, 3 года", "13&nbsp;900 €", "в год"),
        ("Магистратура, 2 года", "14&nbsp;400 €", "в год"), ("Региональный налог", "140 €", "в год")]
rows_html = "".join(
    f'<div style="display:flex;justify-content:space-between;align-items:baseline;padding:13px 0;{"border-top:2px solid #F1EBE4;" if k else ""}">'
    f'<span style="font-size:28px;font-weight:500">{a}</span><span><b style="font-size:36px;color:var(--dg);letter-spacing:-0.03em">{b}</b> '
    f'<span style="font-size:22px;color:#888">{c}</span></span></div>' for k, (a, b, c) in enumerate(rows))
page("tg-09-price", MINT + f"""<div class="pad">{TOP}
  <h1 style="margin-top:24px;font-size:54px">Сколько стоит учёба <em>в Accademia Italiana</em></h1>
  <div class="card" style="margin-top:22px;padding:8px 28px">{rows_html}</div>
  <div style="position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-between;font-size:24px"><b style="color:var(--g)">🎓 Стипендии до 30% от обучения</b><span style="color:#888">для студентов не из ЕС · 2026/27</span></div>
</div>""")

# 10 support
steps = ["Программа", "Портфолио", "Документы", "Интервью", "Universitaly", "Виза"]
page("tg-10-support", f"""<img class="pent" src="{PUB}/shapes/pentagon-mint.png" style="width:330px;right:-120px;top:-110px;transform:rotate(18deg);opacity:.35">
<div class="pad"><div class="top"><div class="logo-pill"><img src="{PUB}/logo.png"></div>{TAG}</div>
  <h1 style="margin-top:28px;font-size:58px">Сопровождение <em>под ключ</em></h1>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px">{"".join(f'<span style="background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.35);font-size:25px;font-weight:700;padding:9px 18px;border-radius:999px">{i} {s}</span>' for i, s in enumerate(steps, 1))}</div>
  <div style="display:flex;align-items:baseline;gap:20px;margin-top:30px"><span style="font-size:88px;font-weight:700;letter-spacing:-0.05em;white-space:nowrap">102&nbsp;575&nbsp;₽</span><span style="font-size:28px;opacity:.9">рассрочка до 5 месяцев</span></div>
  <div style="position:absolute;bottom:0;left:0;background:#fff;color:var(--red);font-size:26px;font-weight:700;padding:14px 24px;border-radius:999px">💡 Консультация засчитывается 7 дней</div>
</div>""", "green")

# 11 bridge (image for Instagram Direct)
page("tg-11-bridge", MINT + PINK + f"""<div class="pad">{TOP}
  <div style="display:flex;align-items:center;gap:30px;margin-top:40px">
    <div style="flex:1"><h1 style="font-size:62px">Продолжим <span style="color:#2AABEE">в&nbsp;Telegram</span></h1>
      <div class="sub">Бот за 2 минуты посчитает ваши шансы поступить в Accademia Italiana</div>
      <div class="chips"><span class="chip" style="border-color:#2AABEE;color:#1B7FB5">📊 шансы за 2 минуты</span><span class="chip">🎁 чек-лист портфолио</span></div></div>
    <div style="flex:none;width:250px;height:250px;border-radius:50%;background:#2AABEE;display:flex;align-items:center;justify-content:center;box-shadow:0 20px 40px rgba(42,171,238,.35)">
      <svg width="140" height="140" viewBox="0 0 24 24"><path d="M2 11.5 21 4l-3 16-6.2-4.6-3.2 3 .4-4.6L17 7.5 7.2 13.6 2 11.5z" fill="#fff"/></svg></div>
  </div>
  <div class="foot" style="background:#2AABEE"><span>Нажмите «Перейти в Telegram» ниже</span><span>↓</span></div>
</div>""")

# 12 path after 11 classes
path = [("11 классов", "школа", "#fff", "var(--ink)"), ("Foundation Year", "9 месяцев<br>8&nbsp;500&nbsp;€", "var(--mint)", "var(--dg)"),
        ("Бакалавриат", "3 года<br>13&nbsp;900&nbsp;€ в год", "var(--g)", "#fff"), ("Диплом", "госдиплом Италии", "var(--dg)", "#fff")]
arrow = '<div style="font-size:40px;color:var(--g);font-weight:700;padding:0 4px">→</div>'
path_html = "".join(
    f'<div style="flex:1;display:flex;align-items:center"><div class="card" style="flex:1;background:{bg};color:{fg};padding:18px 16px;min-height:150px">'
    f'<div style="font-size:27px;font-weight:700;line-height:1.05">{t}</div><div style="font-size:20px;margin-top:10px;opacity:.85;line-height:1.25">{d}</div></div>'
    f'{arrow if i < 3 else ""}</div>' for i, (t, d, bg, fg) in enumerate(path))
page("tg-12-path", MINT + f"""<div class="pad">{TOP}
  <div class="kick" style="margin-top:26px">Окончили 11 классов?</div>
  <h1 style="margin-top:8px;font-size:56px">Ваш путь <em>в итальянскую академию</em></h1>
  <div style="display:flex;align-items:stretch;margin-top:34px">{path_html}</div>
  <div style="position:absolute;bottom:0;left:0;font-size:24px;color:#777">Для бакалавриата в Италии нужно 12 лет учёбы. Foundation закрывает недостающий год.</div>
</div>""")
print("ok")
