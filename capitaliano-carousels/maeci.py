"""MAECI case carousel: 7 square slides in the style of the «12-й год» carousel.

python3 maeci.py OUT_DIR  writes OUT_DIR/maeci-N.html; node shoot.js OUT_DIR turns them into PNGs.
"""
import pathlib, re, sys

PUB = pathlib.Path(__file__).resolve().parent.parent / "capitaliano-video" / "public"
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
N = 7

CSS = f"""
@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-cyrillic-400-normal.woff2); font-weight: 400; unicode-range: U+0400-045F; }}
@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-latin-400-normal.woff2); font-weight: 400; }}
@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-cyrillic-500-normal.woff2); font-weight: 500; unicode-range: U+0400-045F; }}
@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-latin-500-normal.woff2); font-weight: 500; }}
@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-cyrillic-700-normal.woff2); font-weight: 700; unicode-range: U+0400-045F; }}
@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-latin-700-normal.woff2); font-weight: 700; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
:root {{ --g: rgb(47,141,79); --dg: #1B5E34; --ink: #3a3a3a; --red: #D9434B; --pink: #FDE6E6; --cream: #FFFCF9; }}
body {{ width: 1080px; height: 1080px; overflow: hidden; font-family: IT; color: var(--ink); background: var(--cream); position: relative; letter-spacing: -0.02em; }}
.blob {{ position: absolute; border-radius: 120px; }}
.mint {{ background: #A3CCAE; }} .rose {{ background: #EBAAAD; }}
.pent {{ position: absolute; opacity: .9; }}
.pad {{ position: absolute; inset: 64px 60px; }}
.tag {{ display: inline-block; background: var(--g); color: #fff; font-weight: 500; font-size: 28px; padding: 14px 30px; border-radius: 999px; }}
.kicker {{ color: var(--g); font-weight: 700; font-size: 30px; margin-top: 34px; }}
h1 {{ font-size: 84px; line-height: 1.02; font-weight: 700; letter-spacing: -0.04em; margin-top: 6px; }}
h1 em, .g {{ color: var(--g); font-style: normal; }}
.r {{ color: var(--red); }}
.box {{ background: var(--pink); border-radius: 28px; padding: 30px 34px; font-size: 38px; font-weight: 700; line-height: 1.25; margin-top: 30px; }}
.u {{ text-decoration: underline; text-decoration-color: var(--g); text-decoration-thickness: 5px; text-underline-offset: 10px; }}
p {{ font-size: 31px; line-height: 1.38; margin-top: 24px; }}
b {{ font-weight: 700; }}
.n {{ position: absolute; right: 60px; bottom: 56px; border: 4px solid var(--g); color: var(--g); font-weight: 700; font-size: 40px; padding: 4px 18px; border-radius: 16px; background: var(--cream); }}
.list {{ margin-top: 26px; display: flex; flex-direction: column; gap: 18px; }}
.li {{ display: flex; gap: 22px; align-items: flex-start; font-size: 32px; line-height: 1.3; }}
.dot {{ flex: none; width: 52px; height: 52px; border-radius: 50%; background: var(--g); color: #fff; font-weight: 700; font-size: 30px; display: flex; align-items: center; justify-content: center; margin-top: -4px; }}
.pills {{ display: flex; gap: 20px; margin-top: 40px; }}
.pill {{ background: var(--g); color: #fff; font-size: 32px; font-weight: 500; padding: 18px 32px; border-radius: 999px; }}
.big {{ font-size: 150px; font-weight: 700; letter-spacing: -0.05em; line-height: 1; }}
"""

def page(body, n, bg=""):
    # No one- or two-letter word left hanging at a line's end.
    body = re.sub(r"(?<=[\s>])([А-Яа-яЁё]{1,2}) ", "\\1&nbsp;", body)
    num = f'<div class="n">{n}/{N}</div>' if n > 1 else ""
    return f"<html><head><style>{CSS}</style></head><body style='{bg}'>{body}{num}</body></html>"

def shapes(a, b):
    """a, b: (class, left, top, w, h, rotate)"""
    return "".join(f'<div class="blob {c}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;transform:rotate({r}deg)"></div>'
                   for c, x, y, w, h, r in (a, b))

TAG = '<div class="tag">MAECI</div>'
S = []

# 1. Cover
S.append(shapes(("mint", 700, -120, 520, 560, 28), ("rose", 700, 820, 560, 520, -18)) + f"""
<div class="pad">
  <div style="display:flex;align-items:center;gap:30px">
    <img src="{PUB}/logo.png" style="height:56px">
    <div style="width:3px;height:64px;background:#333"></div>
    <div style="font-size:34px;font-weight:500">Стипендии</div>
  </div>
  <h1 style="margin-top:120px;font-size:96px">Учёба бесплатно<br>и <em>10 800 €</em><br>от МИД Италии</h1>
  <p style="font-size:38px;max-width:820px;margin-top:40px">Наша студентка выиграла стипендию MAECI. В её рейтинге было всего 6 победителей</p>
  <div class="pills"><div class="pill">Требования</div><div class="pill">Этапы</div><div class="pill">Подвохи</div></div>
  <div style="position:absolute;bottom:0;color:var(--g);font-weight:700;font-size:36px">Листайте →</div>
</div>""")

# 2. What it is
S.append(shapes(("mint", 820, -160, 380, 420, 20), ("rose", -120, 900, 360, 300, 14)) + f"""
<div class="pad">{TAG}
  <div class="kicker">Что это</div>
  <h1>Стипендия <em>МИД Италии</em></h1>
  <div class="box">Освобождает от платы за учёбу и даёт <span class="u">10 800 € за учебный год</span>, тремя платежами.</div>
  <p>Девятимесячную стипендию дают иностранцам, которые едут в Италию:</p>
  <div class="list">
    <div class="li"><div class="dot">1</div>на магистратуру или в докторантуру</div>
    <div class="li"><div class="dot">2</div>на творческие направления в академиях искусств</div>
    <div class="li"><div class="dot">3</div>на исследовательский проект</div>
  </div>
  <p style="margin-top:28px">На следующий год можно <b>подать на продление</b>.</p>
</div>""")

# 3. Requirements in her case
S.append(shapes(("rose", 800, -140, 400, 400, -16), ("mint", -140, 880, 380, 320, 10)) + f"""
<div class="pad">{TAG}
  <div class="kicker">Требования</div>
  <h1>Что <em>совпало</em> в её профиле</h1>
  <div class="list" style="margin-top:40px;gap:26px">
    <div class="li"><div class="dot">✓</div><div><b>Итальянский не ниже B2.</b> У неё C1: экзамен CILS</div></div>
    <div class="li"><div class="dot">✓</div><div><b>Возраст до 28 лет</b></div></div>
    <div class="li"><div class="dot">✓</div><div><b>Магистратура на итальянском</b></div></div>
    <div class="li"><div class="dot">✓</div><div><b>Средний балл 4,94 из 5</b></div></div>
  </div>
  <div class="box" style="margin-top:44px">Стипендия академическая: <span class="u">оценки и достижения решают</span>. Нужен балл, близкий к максимальному.</div>
</div>""")

# 4. Stages
S.append(shapes(("mint", 830, -150, 360, 400, 24), ("rose", 760, 860, 420, 320, -12)) + f"""
<div class="pad">{TAG}
  <div class="kicker">Как проходит конкурс</div>
  <h1>Три этапа, <em>один из них решающий</em></h1>
  <div class="list" style="margin-top:44px;gap:30px">
    <div class="li"><div class="dot">1</div><div><b>Заявка.</b> Резюме, диплом с переводом, мотивационное письмо</div></div>
    <div class="li"><div class="dot">2</div><div><b>Интервью.</b> Именно оно отбирает победителей из тех, кто прошёл по документам</div></div>
    <div class="li"><div class="dot">3</div><div><b>Ожидание.</b> У неё интервью было в мае, а результат пришёл в июле, сначала в личный кабинет</div></div>
  </div>
  <p class="r" style="font-weight:700;margin-top:40px">Сколько мест и кандидатов, становится известно только после.</p>
</div>""")

# 5. Hidden condition 1
S.append(shapes(("rose", 820, -130, 380, 380, 18), ("mint", -150, 860, 400, 340, -8)) + f"""
<div class="pad">{TAG}
  <div class="kicker">Подвох № 1</div>
  <h1>Конкурс идёт <em>до зачисления</em></h1>
  <div class="box">Стипендию платят, только если вас <span class="u">приняли на программу</span>.</div>
  <p>Конкурс проходит рано, обычно в марте, когда университеты ещё не ответили. В регламенте об этом прямо не сказано.</p>
  <p><b>В заявке можно указать до трёх программ.</b> Берите те, где шансы выше всего, или те, куда хотите сильнее всего. С выбором ей помог куратор.</p>
</div>""")

# 6. Hidden condition 2
S.append(shapes(("mint", 840, -160, 360, 420, -20), ("rose", -130, 900, 360, 300, 12)) + f"""
<div class="pad">{TAG}
  <div class="kicker">Подвох № 2</div>
  <h1>Победить мало, <em>надо успеть</em></h1>
  <div class="box">Полную сумму получают те, кто приехал в Италию <span class="u">до 15 ноября</span>. Позже — выплату уменьшают.</div>
  <p>Без визы к этому сроку — проблема. Её даты:</p>
  <div style="display:flex;gap:18px;margin-top:26px">
    <div style="flex:1;border:3px solid #e3ddd6;border-radius:24px;padding:22px 24px;background:#fff"><div class="g" style="font-size:44px;font-weight:700">6.08</div><div style="font-size:27px;margin-top:6px">подала на визу</div></div>
    <div style="flex:1;border:3px solid #e3ddd6;border-radius:24px;padding:22px 24px;background:#fff"><div class="g" style="font-size:44px;font-weight:700">21.09</div><div style="font-size:27px;margin-top:6px">получила визу</div></div>
    <div style="flex:1;border:3px solid var(--g);border-radius:24px;padding:22px 24px;background:#fff"><div class="r" style="font-size:44px;font-weight:700">29.09</div><div style="font-size:27px;margin-top:6px">уже в Италии</div></div>
  </div>
</div>""")

# 7. Plan B + CTA (green)
S.append(f"""
<div class="blob" style="left:700px;top:-140px;width:460px;height:460px;transform:rotate(20deg);background:rgba(255,255,255,.08)"></div>
<div class="pad" style="color:#fff">
  <div class="tag" style="background:#fff;color:var(--g)">MAECI</div>
  <div class="kicker" style="color:#fff">Совет</div>
  <h1 style="color:#fff">Всегда держите <br>план Б</h1>
  <p style="color:#fff;font-size:32px">Конкурс не гарантирует никто: всё решают другие кандидаты и комиссия.</p>
  <div style="background:#fff;border-radius:28px;padding:28px 32px;margin-top:30px;color:var(--ink)">
    <div class="r" style="font-size:36px;font-weight:700">Параллельно — стипендия DSU</div>
    <div style="font-size:29px;margin-top:8px;line-height:1.35">Региональная, по доходу семьи. Получить её проще, и многие студенты её получают.</div>
  </div>
  <div style="background:#fff;border-radius:28px;padding:28px 32px;margin-top:20px;color:var(--ink)">
    <div class="r" style="font-size:36px;font-weight:700">Чёткая мотивация</div>
    <div style="font-size:29px;margin-top:8px;line-height:1.35">Зачем вам стипендия и что вы дадите взамен. Ей помог опыт: она уже продвигает итальянскую культуру и язык.</div>
  </div>
  <div style="position:absolute;bottom:0;background:var(--red);color:#fff;font-size:34px;font-weight:700;padding:24px 40px;border-radius:999px">Напишите нам, подберём стипендии</div>
</div>""")

for i, body in enumerate(S, 1):
    bg = "background: rgb(47,141,79)" if i == N else ""
    (OUT / f"maeci-{i}.html").write_text(page(body, i, bg))
print("ok")
