"""Click-to-message ad, 4:5: a chat where our answer is still typing + a keyword to send us.

python3 dm_ad.py OUT_DIR  writes OUT_DIR/dm-N.html; node shoot.js OUT_DIR 1350 makes the PNGs.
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
.pad { position: absolute; inset: 70px 70px; }
.top { display: flex; align-items: center; justify-content: space-between; }
.logo { height: 58px; }
.tag { background: var(--red); color: #fff; font-weight: 700; font-size: 28px; padding: 14px 28px; border-radius: 999px; }
h1 { font-size: 74px; line-height: 1; font-weight: 700; letter-spacing: -0.045em; margin-top: 46px; }
h1 em { color: var(--g); font-style: normal; }
.chat { margin-top: 36px; background: #fff; border-radius: 40px; box-shadow: 0 6px 14px rgba(0,0,0,.05), 0 30px 60px rgba(27,94,52,.16); overflow: hidden; }
.head { display: flex; align-items: center; gap: 18px; padding: 22px 30px; border-bottom: 2px solid #F1EBE4; }
.ava { width: 64px; height: 64px; border-radius: 50%; background: var(--cream); border: 2px solid #E8E0D6; display: flex; align-items: center; justify-content: center; }
.ava img { width: 44px; }
.head b { display: block; font-size: 30px; }
.head span { font-size: 22px; color: var(--g); font-weight: 500; }
.msgs { padding: 26px 30px 30px; display: flex; flex-direction: column; gap: 14px; }
.m { max-width: 78%; font-size: 31px; line-height: 1.25; padding: 18px 26px; border-radius: 30px; }
.m.me { align-self: flex-end; background: var(--g); color: #fff; border-bottom-right-radius: 8px; }
.m.us { align-self: flex-start; background: #F3EEE8; border-bottom-left-radius: 8px; }
.typing { align-self: flex-start; background: #F3EEE8; border-radius: 30px; border-bottom-left-radius: 8px; padding: 24px 30px; display: flex; gap: 10px; }
.typing i { width: 16px; height: 16px; border-radius: 50%; background: #B8AEA3; }
.typing i:nth-child(2) { opacity: .65; } .typing i:nth-child(3) { opacity: .35; }
.cta { position: absolute; left: 0; right: 0; bottom: 0; background: var(--g); color: #fff; border-radius: 36px; padding: 30px 40px; box-shadow: 0 30px 60px rgba(27,94,52,.25); }
.cta .a { font-size: 40px; font-weight: 700; display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
.kw { background: #fff; color: var(--red); padding: 6px 26px; border-radius: 18px; font-size: 52px; letter-spacing: .02em; transform: rotate(-2deg); display: inline-block; }
.cta .b { font-size: 29px; font-weight: 500; opacity: .92; margin-top: 14px; line-height: 1.3; }
.hand { position: absolute; right: 40px; top: -70px; font-family: CV; font-weight: 700; font-size: 46px; color: var(--red); transform: rotate(-5deg); }
"""

def nbsp(body):
    return re.sub(r"(?<=[\s>])([А-Яа-яЁё]{1,2}) ", "\\1&nbsp;", body)

def ad(n, h1, chat, kw, gift):
    msgs = "".join(f'<div class="m {w}">{t}</div>' for w, t in chat)
    b = f"""<div class="flag"></div>
<img class="pent" src="{PUB}/shapes/pentagon-mint.png" style="width:440px;right:-150px;top:-130px;transform:rotate(18deg)">
<img class="pent" src="{PUB}/shapes/pentagon-pink.png" style="width:380px;left:-200px;top:1010px;transform:rotate(-14deg)">
<div class="pad">
  <div class="top"><img class="logo" src="{PUB}/logo.png"><div class="tag">Поступление в Италию 🇮🇹</div></div>
  <h1>{h1}</h1>
  <div class="chat">
    <div class="head"><div class="ava"><img src="{PUB}/laurel.png"></div><div><b>Capitaliano</b><span>● онлайн</span></div></div>
    <div class="msgs">{msgs}<div class="typing"><i></i><i></i><i></i></div></div>
  </div>
  <div class="cta"><div class="hand">ответ в&nbsp;директе ↓</div>
    <div class="a">Напишите нам <span class="kw">{kw}</span></div>
    <div class="b">{gift}</div></div>
</div>"""
    (OUT / f"dm-{n}.html").write_text(f"<html><head><style>{CSS}</style></head><body>{nbsp(b)}</body></html>")

ad(1, "Хотите учиться на дизайнера <em>в Италии?</em>",
   [("me", "Можно поступить в Accademia Italiana после 11 класса?"),
    ("us", "Да! Через Foundation Year, а потом бакалавриат 🎨"),
    ("me", "А сколько стоит и что нужно для поступления?")],
   "ДИЗАЙН", "Пришлём план поступления: сроки, документы и бюджет")
ad(2, "Поступить в вуз <em>в Италии</em> реально?",
   [("me", "Мне 17, заканчиваю 11 класс. Меня возьмут в Италию?"),
    ("us", "Да, многие наши студенты начинали именно так 🇮🇹"),
    ("me", "А сколько это стоит и с чего начать?")],
   "ИТАЛИЯ", "Пришлём план поступления: сроки, документы и бюджет")
print("ok")
