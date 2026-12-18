"""MAECI case carousel: 7 still slides of a 10-slide carousel in the style of the «12-й год» carousel.

python3 maeci.py OUT_DIR  writes OUT_DIR/maeci-N.html; node shoot.js OUT_DIR turns them into PNGs.
"""
import pathlib, re, sys

PUB = pathlib.Path(__file__).resolve().parent.parent / "capitaliano-video" / "public"
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
# 1080 for a square feed, 1350 for Instagram's 4:5.
H = int(sys.argv[2]) if len(sys.argv) > 2 else 1080
DY = H - 1080
N = 10
# Slides 3, 8 and 9 are her video clips (Voices-SQ0, SQ1, SQ2); the still slides skip them.
NUM = [1, 2, 4, 5, 6, 7, 10]
ME = pathlib.Path("/home/user/interviews/maeci")  # her frames: cover.jpg, avatar.jpg

CSS = f"""
@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-cyrillic-400-normal.woff2); font-weight: 400; unicode-range: U+0400-045F; }}
@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-latin-400-normal.woff2); font-weight: 400; }}
@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-cyrillic-500-normal.woff2); font-weight: 500; unicode-range: U+0400-045F; }}
@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-latin-500-normal.woff2); font-weight: 500; }}
@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-cyrillic-700-normal.woff2); font-weight: 700; unicode-range: U+0400-045F; }}
@font-face {{ font-family: IT; src: url({PUB}/fonts/inter-tight-latin-700-normal.woff2); font-weight: 700; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
:root {{ --g: rgb(47,141,79); --dg: #1B5E34; --ink: #3a3a3a; --red: #D9434B; --pink: #FDE6E6; --cream: #FFFCF9; }}
body {{ width: 1080px; height: {H}px; overflow: hidden; font-family: IT; color: var(--ink); background: var(--cream); position: relative; letter-spacing: -0.02em; }}
.blob {{ position: absolute; border-radius: 120px; }}
.mint {{ background: #A3CCAE; }} .rose {{ background: #EBAAAD; }}
.pent {{ position: absolute; opacity: .9; }}
.pad {{ position: absolute; inset: 64px 60px; }}
/* 4:5: the content sits in the middle, a size up; the tag stays at the top. */
.tall .pad {{ display: flex; flex-direction: column; justify-content: center; align-items: stretch; padding: 120px 0 110px; zoom: 1.1; inset: 58px 55px; }}
.tall .pad > .tag {{ position: absolute; top: 0; left: 0; }}
.tall .pad > div:first-child[style*="display:flex"] {{ position: absolute; top: 0; left: 0; }}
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
.quote {{ display: flex; gap: 26px; align-items: center; margin-top: 34px; }}
.quote img {{ flex: none; width: 116px; height: 116px; border-radius: 50%; border: 5px solid var(--g); object-fit: cover; }}
.quote .q {{ font-size: 36px; font-weight: 700; line-height: 1.2; }}
.quote .who {{ font-size: 24px; color: #777; margin-top: 6px; font-weight: 500; }}
.big {{ font-size: 150px; font-weight: 700; letter-spacing: -0.05em; line-height: 1; }}
"""

def page(body, n, bg=""):
    # No one- or two-letter word left hanging at a line's end.
    body = re.sub(r"(?<=[\s>])([А-Яа-яЁё]{1,2}) ", "\\1&nbsp;", body)
    num = f'<div class="n">{n}/{N}</div>' if n > 1 else ""
    return f"<html><head><style>{CSS}</style></head><body class='{"tall" if DY else ""}' style='{bg}'>{body}{num}</body></html>"

def shapes(a, b):
    """a, b: (class, left, top, w, h, rotate)"""
    return "".join(f'<div class="blob {c}" style="left:{x}px;top:{y + DY if y > 500 else y}px;width:{w}px;height:{h}px;transform:rotate({r}deg)"></div>'
                   for c, x, y, w, h, r in (a, b))

TAG = '<div class="tag">MAECI</div>'
S = []

# 1. Cover: her photo and the result first, the money second.
S.append(shapes(("mint", 760, -140, 460, 420, 28), ("rose", -160, 860, 520, 460, -18)) + f"""
<div class="pad">
  <div style="display:flex;align-items:center;gap:30px">
    <img src="{PUB}/logo.png" style="height:56px">
    <div style="width:3px;height:64px;background:#333"></div>
    <div style="font-size:34px;font-weight:500">Стипендии</div>
  </div>
  <div style="position:absolute;right:0;top:{120 + DY * 4 // 10}px;width:400px;height:600px;border-radius:40px;overflow:hidden;border:8px solid #fff;box-shadow:0 18px 50px rgba(0,0,0,.18);transform:rotate(3deg)">
    <img src="{ME}/photo.jpg" style="width:100%;height:100%;object-fit:cover;object-position:50% 40%">
  </div>
  <div style="position:absolute;right:40px;top:{705 + DY * 4 // 10}px;background:var(--g);color:#fff;font-size:26px;font-weight:500;padding:12px 24px;border-radius:999px;transform:rotate(3deg)">🎓 Студентка Capitaliano</div>
  <div class="r" style="margin-top:150px;font-size:44px;font-weight:700">Наша студентка —</div>
  <div style="font-size:150px;font-weight:700;letter-spacing:-0.04em;word-spacing:0.14em;line-height:1;margin-top:6px"><span class="g">1</span> из 6</div>
  <div style="font-size:44px;font-weight:700;line-height:1.1;margin-top:10px">победителей<br>стипендии MAECI</div>
  <div class="g" style="font-size:32px;font-weight:700;margin-top:10px">на 2026/27 учебный год</div>
  <p style="font-size:32px;max-width:440px;margin-top:26px">Это стипендия МИД Италии: бесплатная учёба и <span style="white-space:nowrap"><b>10&nbsp;800&nbsp;€</b> в год</span></p>
  <div class="pills" style="position:absolute;bottom:0;left:0;align-items:center"><div class="pill">Требования</div><div class="pill">Этапы</div><div class="pill">Подвохи</div><div style="color:var(--g);font-weight:700;font-size:56px;margin-left:14px">→</div></div>
</div>""")

# 2. What it is
S.append(shapes(("mint", 820, -160, 380, 420, 20), ("rose", -120, 900, 360, 300, 14)) + f"""
<div class="pad">{TAG}
  <div class="kicker">Что это</div>
  <h1>Стипендия <em>МИД&nbsp;Италии</em></h1>
  <div class="box">Освобождает от платы за учёбу и даёт <span class="u">10&nbsp;800&nbsp;€ за учебный год</span>, тремя платежами.</div>
  <p>Девятимесячную стипендию дают иностранцам, которые едут в Италию:</p>
  <div class="list">
    <div class="li"><div class="dot">1</div>на магистратуру или в докторантуру</div>
    <div class="li"><div class="dot">2</div>на творческие направления в академиях искусств</div>
    <div class="li"><div class="dot">3</div>на исследовательский проект</div>
  </div>
  <div class="quote"><img src="{ME}/avatar.jpg"><div><div class="q">«Конкурс ужасающий»</div><div class="who">— наша студентка, победитель MAECI</div></div></div>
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
    <div class="li"><div class="dot">3</div><div><b>Результаты.</b> Сначала приходят в личный кабинет, потом списки публикуют на сайте Итальянского института культуры в Москве</div></div>
  </div>
  <p class="r" style="font-weight:700;margin-top:40px">Сколько мест и кандидатов, становится известно только&nbsp;после.</p>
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
  <p>Без визы к этому сроку — проблема. У неё виза пришла впритык.</p>
  <p class="g" style="font-weight:700;font-size:36px;margin-top:40px">Как это было — в её видео →</p>
</div>""")

# 7. Plan B + CTA (green)
S.append(f"""
<div class="blob" style="left:700px;top:-140px;width:460px;height:460px;transform:rotate(20deg);background:rgba(255,255,255,.08)"></div>
<div class="pad" style="color:#fff">
  <div class="tag" style="background:#fff;color:var(--g)">MAECI</div>
  <div class="kicker" style="color:#fff">Совет</div>
  <h1 style="color:#fff;font-size:76px">Всегда держите план Б</h1>
  <p style="color:#fff;font-size:32px">Конкурс не гарантирует никто: всё решают другие кандидаты и комиссия.</p>
  <div style="background:#fff;border-radius:28px;padding:28px 32px;margin-top:30px;color:var(--ink)">
    <div class="r" style="font-size:36px;font-weight:700">Параллельно — стипендия DSU</div>
    <div style="font-size:29px;margin-top:8px;line-height:1.35">Региональная, по доходу семьи. Получить её проще.</div>
    <div class="quote" style="margin-top:16px;gap:20px"><img src="{ME}/avatar.jpg" style="width:84px;height:84px;border-width:4px"><div class="q" style="font-size:28px;font-weight:500;font-style:italic">«Многие мои друзья получают сейчас эту стипендию»</div></div>
  </div>
  <div style="background:#fff;border-radius:28px;padding:28px 32px;margin-top:20px;color:var(--ink)">
    <div class="r" style="font-size:36px;font-weight:700">Выиграть — полдела</div>
    <div style="font-size:29px;margin-top:8px;line-height:1.35">Для продления на следующий год нельзя пропустить дедлайн или недобрать кредиты. Над её продлением мы работаем&nbsp;вместе.</div>
  </div>
  <div style="position:absolute;bottom:0;background:var(--red);color:#fff;font-size:34px;font-weight:700;padding:24px 40px;border-radius:999px">Напишите нам, подберём стипендии</div>
</div>""")

for k in range(1, 11):
    for ext in ("html", "png"):
        (OUT / f"maeci-{k}.{ext}").unlink(missing_ok=True)
for body, i in zip(S, NUM):
    bg = "background: rgb(47,141,79)" if i == N else ""
    (OUT / f"maeci-{i}.html").write_text(page(body, i, bg))
print("ok")
