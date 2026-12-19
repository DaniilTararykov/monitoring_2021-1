"""Lead magnet: «Чек-лист портфолио», A4 PDF. python3 portfolio_pdf.py OUT.pdf"""
import pathlib, sys, subprocess, re
PUB = pathlib.Path(__file__).resolve().parent.parent / "capitaliano-video" / "public"
def face(fam, name, ws):
    return "".join(f"@font-face {{ font-family: {fam}; src: url({PUB}/fonts/{name}-{s}-{w}-normal.woff2); font-weight: {w};"
        + (" unicode-range: U+0400-045F;" if s == "cyrillic" else "") + " }\n" for w in ws for s in ("cyrillic", "latin"))
CSS = face("IT","inter-tight",(400,500,700)) + face("CV","caveat",(700,)) + """
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --g: rgb(47,141,79); --dg: #1B5E34; --red: #D9434B; --pink: #FDE6E6; }
body { font-family: IT; color: #333; letter-spacing: -0.01em; }
.pg { width: 210mm; height: 297mm; position: relative; overflow: hidden; padding: 16mm 16mm; page-break-after: always;
      background: #FFFCF9; background-image: radial-gradient(#EADFD3 1.6px, transparent 1.6px); background-size: 7mm 7mm; }
.flag { position: absolute; left: 0; right: 0; top: 0; height: 3mm; background: linear-gradient(90deg,#009246 0 33.33%,#fff 33.33% 66.66%,#CE2B37 66.66%); }
.top { display: flex; justify-content: space-between; align-items: center; }
.top img { height: 10mm; }
.tag { background: var(--red); color: #fff; font-weight: 700; font-size: 10pt; padding: 2mm 4mm; border-radius: 99px; }
h1 { font-size: 30pt; line-height: 1.02; letter-spacing: -0.04em; margin-top: 9mm; }
h1 em { color: var(--g); font-style: normal; }
.lead { font-size: 12pt; color: #555; margin-top: 4mm; line-height: 1.4; }
h2 { font-size: 15pt; color: var(--dg); margin-top: 7mm; letter-spacing: -0.02em; }
.box { background: #fff; border-radius: 4mm; padding: 4mm 5mm; margin-top: 3mm; box-shadow: 0 1mm 4mm rgba(27,94,52,.1); }
.ck { display: flex; gap: 3mm; align-items: flex-start; font-size: 11pt; line-height: 1.35; margin: 2.2mm 0; }
.ck span { flex: none; width: 4.6mm; height: 4.6mm; border: 0.6mm solid var(--g); border-radius: 1.2mm; margin-top: .3mm; }
.ck b { font-weight: 700; }
.two { display: flex; gap: 4mm; } .two > div { flex: 1; }
.warn { background: var(--pink); border-radius: 4mm; padding: 4mm 5mm; margin-top: 3mm; font-size: 11pt; line-height: 1.4; }
.warn b { color: var(--red); }
.cta { position: absolute; left: 16mm; right: 16mm; bottom: 14mm; background: var(--g); color: #fff; border-radius: 5mm; padding: 5mm 6mm; }
.cta b { font-size: 14pt; display: block; } .cta div { font-size: 11pt; margin-top: 1.5mm; opacity: .92; line-height: 1.4; }
.small { font-size: 8.5pt; color: #999; position: absolute; left: 16mm; bottom: 7mm; }
"""
def ck(items): return "".join(f'<div class="ck"><span></span><div>{t}</div></div>' for t in items)
TOP = f'<div class="flag"></div><div class="top"><img src="{PUB}/logo.png"><div class="tag">Поступление в Италию 🇮🇹</div></div>'
p1 = f"""<div class="pg">{TOP}
<h1>Чек-лист портфолио <em>для поступления на дизайн в Италии</em></h1>
<div class="lead">Портфолио и мотивационное интервью — главное, на что смотрят творческие академии, в том числе Accademia Italiana. Пройдитесь по списку и отметьте, что уже готово.</div>
<h2>1. Что положить</h2>
<div class="box">{ck(["<b>От 5 своих работ</b>, лучше 8–12. Только ваши, без копий и учебных заданий «по образцу»",
 "<b>Разные техники:</b> рисунок от руки, эскизы, цифровые работы, фото, макеты, 3D",
 "<b>Процесс, а не только результат:</b> 1–2 проекта с идеей, эскизами, вариантами и финалом",
 "<b>Работы по направлению</b>, куда поступаете (примеры ниже)",
 "Если работ мало: <b>2–3 новых проекта специально для портфолио</b>, на это нужно 2–3 месяца"])}</div>
<h2>2. Примеры по направлениям</h2>
<div class="two">
 <div class="box"><b style="color:var(--g)">Интерьер и предметный дизайн</b>{ck(["скетчи комнат и мебели","планировка своей комнаты или квартиры","коллаж или мудборд материалов","предмет: идея → эскиз → модель"])}</div>
 <div class="box"><b style="color:var(--g)">Мода</b>{ck(["скетчи образов (фэшн-иллюстрация)","мини-коллекция 4–6 образов","мудборд и палитра","фото вещи, которую сшили или переделали"])}</div>
</div>
<div class="two">
 <div class="box"><b style="color:var(--g)">Фотография</b>{ck(["2–3 серии по 6–10 кадров","одна серия на одну тему","портрет, предмет, улица","короткое описание идеи серии"])}</div>
 <div class="box"><b style="color:var(--g)">Графический и коммуникационный дизайн</b>{ck(["логотип и айдентика выдуманного бренда","плакат или обложка","соцсети или сайт: макет","шрифтовая композиция"])}</div>
</div>
<div class="small">Capitaliano · официальный представитель Accademia Italiana в СНГ · стр. 1</div>
</div>"""
p2 = f"""<div class="pg">{TOP}
<h2 style="margin-top:9mm">3. Как оформить</h2>
<div class="box">{ck(["<b>Один PDF-файл</b>, горизонтальный, аккуратная сетка, без лишнего декора",
 "<b>Лучшая работа первой</b>, сильная в конце. Слабые лучше убрать совсем",
 "<b>Обложка:</b> имя, направление, контакт. <b>Страница «О себе»:</b> 3–4 предложения",
 "<b>Подпись к каждой работе:</b> название, техника, год, одна фраза об идее",
 "Подписи <b>на английском или итальянском</b>, на языке программы",
 "Хорошие фото работ: дневной свет, ровный фон, без бликов и пальцев в кадре"])}</div>
<h2>4. Частые ошибки</h2>
<div class="warn"><b>✕ Собрать всё за неделю до дедлайна.</b> Хорошее портфолио делают 2–3 месяца.<br>
<b>✕ «Всё, что есть».</b> 10 сильных работ лучше 30 средних.<br>
<b>✕ Только школьные натюрморты.</b> Нужны ваши идеи и личный взгляд.<br>
<b>✕ Нет процесса.</b> Академии важно, как вы думаете, а не только что получилось.<br>
<b>✕ Фото работ в темноте, под углом, с телефона «как есть».</b></div>
<h2>5. Перед отправкой</h2>
<div class="box">{ck(["Показали портфолио человеку из профессии и учли замечания",
 "Готовы рассказать о каждой работе 1–2 минуты: это спросят на интервью",
 "Мотивационное письмо связано с работами: почему именно это направление",
 "Файл открывается на телефоне и весит немного"])}</div>
<div class="cta"><b>Хотите, чтобы мы посмотрели ваше портфолио?</b>
<div>На консультации 60 минут разберём ваши работы, скажем, что усилить, и составим план поступления в Accademia Italiana. Напишите в бот: «📅 Консультация».</div></div>
<div class="small">Capitaliano · официальный представитель Accademia Italiana в СНГ · стр. 2</div>
</div>"""
html = pathlib.Path("/tmp/claude-0/-home-user-monitoring-2021-1/e995ba06-e7e6-563b-b9dd-5432a50086a2/scratchpad/portfolio.html")
html.write_text(f"<html><head><meta charset='utf-8'><style>{CSS}</style></head><body>{p1}{p2}</body></html>")
js = f"""const {{ chromium }} = require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://{html}');await p.evaluate(()=>document.fonts.ready);await p.pdf({{path:'{sys.argv[1]}',format:'A4',printBackground:true,preferCSSPageSize:true}});
await p.screenshot({{path:'{html.with_suffix(".png")}',fullPage:true}});await b.close();}})();"""
subprocess.run(["node", "-e", js], check=True, cwd=pathlib.Path(__file__).parent)
print("ok")
