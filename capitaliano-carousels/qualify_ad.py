"""Accademia Italiana «do I qualify?» ads, 4:5: facts + a self-check list + a DM keyword.

python3 qualify_ad.py OUT_DIR  writes OUT_DIR/qualify-N.html; node shoot.js OUT_DIR 1350 makes the PNGs.
Facts: Annex A of the representation agreement (AY 2026/27, extra-EU fees) and accademiaitaliana.com/en.
No Capitaliano price: we sell as the academy's official representative.
"""
import pathlib, re, sys

PUB = pathlib.Path(__file__).resolve().parent.parent / "capitaliano-video" / "public"
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)

def face(fam, name, weights):
    return "".join(
        f"@font-face {{ font-family: {fam}; src: url({PUB}/fonts/{name}-{s}-{w}-normal.woff2); font-weight: {w};"
        + (" unicode-range: U+0400-045F;" if s == "cyrillic" else "") + " }\n"
        for w in weights for s in ("cyrillic", "latin"))

CSS = face("IT", "inter-tight", (400, 500, 700)) + face("CV", "caveat", (700,)) + """
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --g: rgb(47,141,79); --dg: #1B5E34; --ink: #333; --red: #D9434B; --pink: #FDE6E6; --cream: #FFFCF9; }
body { width: 1080px; height: 1350px; overflow: hidden; font-family: IT; color: var(--ink); position: relative; letter-spacing: -0.02em;
       background: var(--cream); background-image: radial-gradient(#EADFD3 2.5px, transparent 2.5px); background-size: 36px 36px; background-position: 18px 18px; }
.pent { position: absolute; }
.flag { position: absolute; left: 0; right: 0; top: 0; height: 16px; z-index: 5; background: linear-gradient(90deg,#009246 0 33.33%,#fff 33.33% 66.66%,#CE2B37 66.66%); }
.pad { position: absolute; inset: 64px 70px 70px; }
.top { display: flex; align-items: center; justify-content: space-between; }
.logo { height: 56px; }
.tag { background: var(--red); color: #fff; font-weight: 700; font-size: 27px; padding: 13px 26px; border-radius: 999px; }
.prog { display: inline-block; margin-top: 40px; font-size: 26px; font-weight: 700; letter-spacing: .06em; color: var(--g); }
h1 { font-size: 70px; line-height: 1.02; font-weight: 700; letter-spacing: -0.045em; margin-top: 10px; }
h1 em { color: var(--g); font-style: normal; }
.facts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 28px; }
.f { background: #fff; border-radius: 22px; padding: 16px 16px 18px; box-shadow: 0 8px 22px rgba(27,94,52,.09); }
.f b { display: block; font-size: 34px; font-weight: 700; letter-spacing: -0.04em; color: var(--dg); white-space: nowrap; }
.f span { display: block; font-size: 21px; color: #777; margin-top: 4px; line-height: 1.2; }
.check { margin-top: 22px; background: #fff; border-radius: 32px; padding: 26px 32px 24px; box-shadow: 0 6px 14px rgba(0,0,0,.04), 0 24px 50px rgba(27,94,52,.13); }
.check .k { font-size: 34px; font-weight: 700; }
.row { display: flex; align-items: center; gap: 20px; margin-top: 16px; font-size: 31px; line-height: 1.22; }
.box { flex: none; width: 46px; height: 46px; border-radius: 12px; border: 4px solid var(--g); display: flex; align-items: center; justify-content: center; color: var(--g); font-weight: 700; font-size: 32px; }
.row small { display: block; font-size: 23px; color: #888; margin-top: 2px; }
.no { margin-top: 18px; background: var(--pink); border-radius: 22px; padding: 16px 26px; font-size: 26px; line-height: 1.3; }
.no b { color: var(--red); }
.cta { position: absolute; left: 0; right: 0; bottom: 0; background: var(--g); color: #fff; border-radius: 34px; padding: 24px 36px 26px; box-shadow: 0 30px 60px rgba(27,94,52,.25); }
.cta .a { font-size: 38px; font-weight: 700; display: flex; align-items: center; gap: 16px; }
.kw { background: #fff; color: var(--red); padding: 4px 22px; border-radius: 16px; font-size: 46px; letter-spacing: .02em; transform: rotate(-2deg); display: inline-block; }
.cta .b { font-size: 24px; font-weight: 500; opacity: .9; margin-top: 10px; }
"""

def nbsp(body):
    return re.sub(r"(?<=[\s>])([А-Яа-яЁё]{1,2}) ", "\\1&nbsp;", body)

def ad(n, prog, h1, facts, rows, no, kw):
    fs = "".join(f'<div class="f"><b>{a}</b><span>{b}</span></div>' for a, b in facts)
    rs = "".join(f'<div class="row"><div class="box">✓</div><div>{a}{f"<small>{b}</small>" if b else ""}</div></div>' for a, b in rows)
    body = f"""<div class="flag"></div>
<img class="pent" src="{PUB}/shapes/pentagon-mint.png" style="width:420px;right:-160px;top:-140px;transform:rotate(18deg)">
<div class="pad">
  <div class="top"><img class="logo" src="{PUB}/logo.png"><div class="tag">Поступление в Италию 🇮🇹</div></div>
  <div class="prog">{prog}</div>
  <h1>{h1}</h1>
  <div class="facts">{fs}</div>
  <div class="check"><div class="k">Вы подходите, если:</div>{rs}</div>
  <div class="no">{no}</div>
  <div class="cta"><div class="a">Подходите? Напишите нам <span class="kw">{kw}</span></div>
    <div class="b">Проверим документы и пришлём план поступления · официальный представитель Accademia Italiana</div></div>
</div>"""
    (OUT / f"qualify-{n}.html").write_text(f"<html><head><style>{CSS}</style></head><body>{nbsp(body)}</body></html>")

CITY = ("Флоренция", "или Рим")

ad(1, "FOUNDATION YEAR · ACCADEMIA ITALIANA",
   "Окончили 11 классов? Начните учёбу <em>в Италии</em>",
   [("9 мес", "подготовка к вузу"), ("8 500 €", "за весь курс"), CITY, ("на англ.", "+ итальянский до B2")],
   [("Окончили 11 классов", "или заканчиваете в этом году"),
    ("Английский на уровне B2", "можно подтянуть до старта"),
    ("Вам будет 18 к началу учёбы", "или есть опекун в Италии"),
    ("Хотите в дизайн, моду или искусство", "")],
   "<b>После Foundation</b> поступаете на бакалавриат: дизайн интерьера, моды, фото, графика",
   "FOUNDATION")

ad(2, "БАКАЛАВРИАТ · INTERIOR &amp; PRODUCT DESIGN",
   "Дизайн интерьера и мебели <em>в Италии</em>",
   [("3 года", "очно, с октября"), ("13 900 €", "в год"), CITY, ("госдиплом", "Италии (MUR)")],
   [("За плечами 12 лет учёбы", "11 классов + 1 курс вуза или колледжа"),
    ("Английский или итальянский", "учёба на одном из языков"),
    ("Есть портфолио от 5 работ", "рисунки, эскизы, проекты: поможем собрать"),
    ("Готовы к интервью о мотивации", "онлайн, мы подготовим")],
   "<b>Только 11 классов?</b> Ваш путь через Foundation Year: 9 месяцев, и дальше бакалавриат",
   "ДИЗАЙН")

ad(3, "МАГИСТРАТУРА · INTERIOR DESIGN",
   "Магистратура по дизайну интерьера <em>в Италии</em>",
   [("2 года", "очно, с ноября"), ("14 400 €", "в год"), CITY, ("госдиплом", "магистра (MUR)")],
   [("Есть диплом бакалавра", "лучше в дизайне, архитектуре или искусстве"),
    ("Есть портфолио проектов", "поможем отобрать сильные работы"),
    ("Английский или итальянский", "учёба на одном из языков"),
    ("Готовы к интервью", "онлайн, мы подготовим")],
   "<b>Диплом специалиста или другого профиля?</b> Напишите нам, проверим ваш случай",
   "МАГИСТР")
print("ok")
