# Blend Modes notes (2026-12-24), 1920x1080 slides in the Day 1-4 style. Own words. Content lives in blend-modes.json.
# The demos are real: CSS mix-blend-mode, drawn by the browser that renders the slides. Run from an empty work folder:
#   python3 blend-modes-slides.py  →  slides.html, then render-slides.mjs <folder> for PNGs and the PDF.
import html, json, os
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'blend-modes.json')))
FOOT = D['foot']
C = {'cream':('#FFF3DC','#8A5A00','#F0A72B'),'pink':('#FFE3EC','#A3164C','#EC4F86'),'peach':('#FFE6DA','#A13B12','#F2753F'),
     'green':('#E2F5E7','#1C6B37','#2DA45A'),'blue':('#E1EEFF','#1F55A8','#2F7DE1'),'purple':('#EEE6FF','#5B35A8','#8A5CF0')}
ORDER = ['cream','pink','peach','green','blue','purple']
E = html.escape
def pill(t,c): bg,fg,_=C[c]; return f'<span class="pill" style="background:{bg};color:{fg}">{E(t)}</span>'
def item(x):
    t = x['t']
    if t == 'card':
        bg,fg,dot = C[x.get('c','cream')]
        st = f'background:{bg};border-color:transparent' if x.get('fill') else ''
        return f'<div class="card" style="{st}"><div class="ct"><i style="background:{dot}"></i>{E(x["title"])}</div><div class="cb">{E(x["body"])}</div></div>'
    if t == 'code':
        return f'<div class="code {"dark" if x.get("dark", True) else "light"}"><div class="cl">{E(x["label"])}</div><pre>{E(x["text"])}</pre></div>'
    if t == 'note': return f'<div class="note">{E(x["text"])}</div>'
    if t == 'steps':
        s = x.get('start', 1)
        return '<div class="steps">' + ''.join(f'<div class="st"><b>{i+s:02d}</b><span>{E(v)}</span></div>' for i, v in enumerate(x['items'])) + '</div>'
    if t == 'flow':
        p = x.get('prim', -1); n = len(x['items'])
        return '<div class="flow">' + ''.join(f'<div class="file{" prim" if i == p else ""}">{E(v)}</div>' + ('<div class="arrow">→</div>' if i < n - 1 else '') for i, v in enumerate(x['items'])) + '</div>'
    if t == 'row': return f'<div class="row" style="grid-template-columns:repeat({len(x["kids"])},1fr);gap:{x.get("gap",30)}px">' + ''.join(item(k) for k in x['kids']) + '</div>'
    if t == 'blend':
        h = x.get('h', 250)
        def tile(m):
            mode = m['m']
            return (f'<div class="bt"><div class="bd" style="height:{h}px"><i class="c1" style="width:{int(h*.8)}px;height:{int(h*.8)}px;mix-blend-mode:{mode}"></i><i class="c2" style="width:{int(h*.58)}px;height:{int(h*.58)}px;left:{int(h*.56)+24}px;mix-blend-mode:{mode}"></i>'
                    + (''.join(f'<i class="ch" style="background:{c};right:{r}px;mix-blend-mode:{mode}"></i>' for c, r in (('#ffffff', 172), ('#808080', 100), ('#000000', 28))) if x.get('chips', True) else '')
                    + f'</div><div class="bn">{E(m["name"])}</div><div class="bb">{E(m["body"])}</div></div>')
        return f'<div class="row" style="grid-template-columns:repeat({len(x["modes"])},1fr);gap:30px">' + ''.join(tile(m) for m in x['modes']) + '</div>'
    if t == 'stack': return '<div class="stack">' + ''.join(item(k) for k in x['kids']) + '</div>'
    raise ValueError(t)
T = D['title']
slides = ['<section class="s title"><div class="k">' + E(T['kicker']) + '</div><h1 class="big">' + E(T['big']).replace('\n', '<br>') + '</h1><p class="lead">' + E(T['lead']) + '</p><div class="pills">'
          + ''.join(pill(t, ORDER[i % 6]) for i, t in enumerate(T['pills'])) + f'</div><div class="foot"><span>{FOOT}</span><span>00</span></div></section>']
for n, s in enumerate(D['slides'], 1):
    slides.append(f'<section class="s{" tight" if s.get("tight") else ""}"><div class="k">{E(s["k"])}</div><h1>{E(s["t"])}</h1><p class="lead">{E(s["l"])}</p><div class="body">'
                  + ''.join(item(x) for x in s['b']) + f'</div><div class="foot"><span>{FOOT}</span><span>{n:02d}</span></div></section>')
css = '''
@page { size: 1920px 1080px; margin: 0 }
*{box-sizing:border-box} body{margin:0;background:#ddd}
.s{width:1920px;height:1080px;position:relative;background:#FFFCF5;padding:72px 112px 0;font-family:Inter,system-ui,sans-serif;color:#1f1f1f;overflow:hidden;page-break-after:always}
.k{font-family:"Space Mono","Courier New",monospace;font-size:21px;letter-spacing:.08em;color:#857148}
h1{font-weight:400;font-size:84px;line-height:1.02;letter-spacing:-.03em;margin:16px 0 0}
h1.big{font-size:210px;margin-top:96px;letter-spacing:-.05em;line-height:.92}
.lead{font-size:30px;line-height:1.45;color:#5c5c5c;max-width:1320px;margin:26px 0 0}
.title .lead{max-width:1100px;margin-top:44px}
.title .pills{margin-top:34px}.title .pill{font-size:23px;padding:9px 20px}
.body{margin-top:52px;display:flex;flex-direction:column;gap:32px}
.foot{position:absolute;left:112px;right:112px;bottom:52px;display:flex;justify-content:space-between;font-family:"Space Mono","Courier New",monospace;font-size:16px;letter-spacing:.08em;color:#a89a7a}
.pills{display:flex;flex-wrap:wrap;gap:14px;margin-top:40px}
.pill{font-size:26px;padding:10px 24px;border-radius:999px;font-weight:500}
.row{display:grid;align-items:start}
.card{border:2px solid #EFE6D2;border-radius:22px;padding:30px 34px;background:#fff}
.ct{font-size:31px;font-weight:600;display:flex;align-items:center;gap:14px}
.ct i{width:14px;height:14px;border-radius:50%;flex:none}
.cb{font-size:24px;line-height:1.5;color:#5c5c5c;margin-top:12px}
.note{padding:26px 34px;border-radius:20px;background:#FFF1DA;font-size:25px;line-height:1.5;color:#7a5200;max-width:1696px}
.arrow{font-size:64px;color:#c9b98f;text-align:center;align-self:center}
.code{border-radius:22px;padding:30px 36px;overflow:hidden}
.code.dark{background:#211C14;color:#F3EDE2}.code.light{background:#fff;border:2px solid #EFE6D2;color:#2a2a2a}
.cl{font-family:"Space Mono","Courier New",monospace;font-size:17px;letter-spacing:.1em;color:#E9A514;margin-bottom:16px}
.code.light .cl{color:#857148}
pre{margin:0;font-family:"JetBrains Mono","SF Mono",Menlo,monospace;font-size:22px;line-height:1.5;white-space:pre-wrap}
.bt{background:#fff;border:2px solid #EFE6D2;border-radius:22px;padding:18px 18px 26px}
.bd{position:relative;border-radius:12px;overflow:hidden;isolation:isolate;background:linear-gradient(to right,#000,#fff) top/100% 50% no-repeat,linear-gradient(to right,#C0392B,#F1C40F,#27AE60,#2980B9,#8E44AD) bottom/100% 50% no-repeat}
.bd i{position:absolute;display:block}
.bd .c1{left:24px;top:8%;border-radius:50%;background:#FBA523}
.bd .c2{bottom:8%;border-radius:50%;background:#008FFF}
.tight .body{margin-top:38px;gap:24px}.tight .lead{margin-top:20px}
.bd .ch{width:60px;height:60px;border-radius:10px;top:calc(50% - 30px)}
.bn{font-size:31px;font-weight:600;margin:22px 12px 0}
.bb{font-size:23px;line-height:1.5;color:#5c5c5c;margin:8px 12px 0}
.stack{display:grid;gap:24px;align-content:start}
.flow{display:flex;align-items:center;gap:22px}
.file{font-family:"JetBrains Mono",Menlo,monospace;font-size:26px;padding:22px 28px;border-radius:18px;background:#fff;border:2px solid #EFE6D2}
.file.prim{background:#E2F5E7;border-color:#BFE6CB;color:#1C6B37;font-weight:600}
.steps{display:grid;gap:18px}
.st{display:grid;grid-template-columns:90px 1fr;align-items:center;background:#fff;border:2px solid #EFE6D2;border-radius:20px;padding:22px 30px}
.st b{font-family:"Space Mono",monospace;font-size:28px;color:#857148;font-weight:400}.st span{font-size:28px}
'''
open('slides.html', 'w').write('<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Mono&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"><style>' + css + '</style></head><body>' + ''.join(slides) + '</body></html>')
print(len(slides), 'slides')
