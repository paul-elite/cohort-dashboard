# Day 2 class notes: 1920x1080 slides in the Day 1 deck's style. Own words; ideas after Interfaces issue 21.
import html
FOOT = 'DESIGN TALES · AI FOR DESIGNERS · DAY 2 · DESIGN SYSTEMS WITH AI'
C = {'cream':('#FFF3DC','#8A5A00','#F0A72B'),'pink':('#FFE3EC','#A3164C','#EC4F86'),'peach':('#FFE6DA','#A13B12','#F2753F'),
     'green':('#E2F5E7','#1C6B37','#2DA45A'),'blue':('#E1EEFF','#1F55A8','#2F7DE1'),'purple':('#EEE6FF','#5B35A8','#8A5CF0')}
ORDER=['cream','pink','peach','green','blue','purple']
def pill(t,c): bg,fg,_=C[c]; return f'<span class="pill" style="background:{bg};color:{fg}">{t}</span>'
def card(title,body,c='cream',fill=False):
    bg,fg,dot=C[c]
    st=f'background:{bg};border-color:transparent' if fill else ''
    return f'<div class="card" style="{st}"><div class="ct"><i style="background:{dot}"></i>{title}</div><div class="cb">{body}</div></div>'
def code(label,body,tone='dark'):
    return f'<div class="code {tone}"><div class="cl">{label}</div><pre>{html.escape(body)}</pre></div>'
slides=[]
def slide(n,kicker,title,lead,body,title_size=None):
    ts=f' style="font-size:{title_size}px"' if title_size else ''
    slides.append(f'''<section class="s"><div class="k">{kicker}</div><h1{ts}>{title}</h1>{f'<p class="lead">{lead}</p>' if lead else ''}<div class="body">{body}</div>
<div class="foot"><span>{FOOT}</span><span>{n:02d}</span></div></section>''')

# 00 title
tags=['Source of truth','Structure','Naming','Props','Composition','Tokens','Variables','Index','Skill','Lint rules','Screenshots','Clear asks']
slides.append('<section class="s title"><div class="k">DAY 2 · SATURDAY 12 DECEMBER · 6 PM WAT</div><h1 class="big">Design Systems<br>with AI</h1><p class="lead">How to build a system that agents can use as well as people: where the truth lives, how it\'s named and structured, and the guardrails that keep agents on it.</p><div class="pills">'+''.join(pill(t,ORDER[i%6]) for i,t in enumerate(tags))+f'</div><div class="foot"><span>{FOOT}</span><span>00</span></div></section>')

# 01
slide(1,'01 · WHAT CHANGED','A new member on the team','A design system used to be a shared language between designers and developers. Now agents build with it too, and they read it differently.',
 '<div class="grid3">'+card('Before','Designers and developers learn the system over months, ask each other, and remember the exceptions.','cream')+card('Now','An agent arrives fresh on every task. It only knows what the files, names and docs tell it.','blue')+card('So','The quality of what an agent builds follows the quality of your components, their names, their docs and the rules around them.','green')+'</div>'
 '<div class="note">Agents make the same mistakes a new hire would: they reach for the nearest thing that looks right, or build a new one.</div>')
# 02
slide(2,'02 · SOURCE OF TRUTH','Code is the source of truth','Agents work in code, so the system they follow should live there. Every copy of it, a design file, a screenshot, an export, drifts a little more each week.',
 '<div class="split"><div class="col"><div class="ch">Design tool</div><div class="pills">'+pill('Exploration','cream')+pill('Flows','pink')+pill('Layouts','peach')+pill('Big ideas','purple')+'</div><p class="sm">Use it for what it\'s good at: thinking wide, trying directions, laying out pages.</p></div>'
 '<div class="arrow">→</div><div class="col"><div class="ch">Code</div><div class="pills">'+pill('Components','green')+pill('Tokens','blue')+pill('Docs','purple')+pill('States','cream')+pill('Motion','pink')+pill('Accessibility','peach')+'</div><p class="sm">What people actually use: real states, timing, keyboard and screen-reader behaviour, speed. A static frame can\'t hold these.</p></div></div>')
# 03
slide(3,'03 · STRUCTURE','Where a file lives says what it is','Agents learn from patterns before they read a line. A clear folder structure means they don\'t have to guess what level a component sits on.',
 '<div class="levels"><div class="lv" style="background:#E1EEFF"><b>Primitives</b><span>Generic pieces, no product logic</span><code>Button · Card · Input · Dialog</code></div><div class="down">↑ built from</div>'
 '<div class="lv" style="background:#EEE6FF"><b>Molecules</b><span>Pieces for one part of the product</span><code>PricingCard · CheckoutForm</code></div><div class="down">↑ built from</div>'
 '<div class="lv" style="background:#FFE3EC"><b>Pages</b><span>Screens people visit</span><code>pricing · billing · settings</code></div></div>'
 +code('FOLDERS','src/design-system/primitives/\n  button.tsx  card.tsx  input.tsx\nsrc/design-system/molecules/\n  pricing-card.tsx  checkout-form.tsx\n\nRule: imports only point down a level,\nnever up.','light'))
# 04
slide(4,'04 · PROMOTION','When something becomes shared','A component stays where it was made until two unrelated parts of the product need it. Then it moves down into the system.',
 '<div class="flow">'+''.join(f'<div class="file">{f}</div>' for f in ['pricing.tsx','billing.tsx','settings.tsx'])+'<div class="arrow big">→</div><div class="file prim">primitives/card.tsx</div></div>'
 '<div class="grid2">'+card('One use','Keep it next to the page that uses it. Don\'t abstract early.','cream')+card('Two unrelated uses','Promote it to the system, name it for what it is, document it.','green')+'</div>')
# 05
slide(5,'05 · NAMING','Agents search by name first','Ask for a card and an agent looks for a Card. If it only finds PricingCardPro and BillingCardCompact, it bends the closest one or builds another.',
 '<div class="split"><div class="col"><div class="ch">Named after a page</div><div class="names bad"><code>&lt;PricingCardPro /&gt;</code><code>&lt;DashboardStatBig /&gt;</code><code>&lt;BillingCardCompact /&gt;</code></div></div>'
 '<div class="arrow">→</div><div class="col"><div class="ch">Named for what it is</div><div class="names good"><code>&lt;Card /&gt;</code><code>&lt;Stat /&gt;</code><code>&lt;Button /&gt;</code></div></div></div>'
 '<div class="note">Variants go in properties, never in the name. A PricingCard is fine when it is built from Card and holds the pricing logic.</div>')
# 06
slide(6,'06 · PROPERTIES','Give agents closed choices','Props tell an agent exactly what a component accepts. A size of sm or md, nothing else, is a choice it can\'t get wrong.',
 '<div class="grid2">'+code('BUTTON.TSX','interface ButtonProps {\n  variant?: "primary" | "secondary" | "ghost";\n  size?: "sm" | "md";\n}')+'<div class="stack">'
 +card('className is for placement','Use it to move a component (margin, grid position), never to restyle it. Otherwise every screen ends up with its own button.','peach')
 +card('Lock it down where you can','Limit which styles a component accepts, or catch overrides with a lint rule.','blue')+'</div></div>')
# 07
slide(7,'07 · COMPOSITION','Components built from parts','Composable components (Root, Item, Trigger, Panel) avoid passing props through layers. But they\'re looser, and agents sometimes leave a part out.',
 '<div class="grid2"><div class="acc"><div class="ah">Complete</div><div class="ap">Accordion.Root</div><div class="ap in">Accordion.Item</div><div class="ap in2">Accordion.Trigger</div><div class="ap in2">Accordion.Panel</div><div class="ok">Opens and closes</div></div>'
 '<div class="acc"><div class="ah">Missing a part</div><div class="ap">Accordion.Root</div><div class="ap in">Accordion.Item</div><div class="ap in2">Accordion.Trigger</div><div class="ap in2 gone">Accordion.Panel</div><div class="bad">Looks the same closed. Clicking does nothing.</div></div></div>'
 '<div class="note">Fix: document one complete example, and add a lint rule that catches a missing required part.</div>')
# 08
sw=['#fcfcfc','#f9f9f9','#f0f0f0','#e8e8e8','#e0e0e0','#d9d9d9','#cecece','#bbbbbb','#8d8d8d','#838383','#646464','#202020']
slide(8,'08 · TOKENS AND VARIABLES','Tokens are raw. Variables have meaning.','Keep the palette plain (gray-1 to gray-12) and give each use a semantic name. A name like secondary-foreground tells an agent where it goes; gray-11 doesn\'t.',
 '<div class="swatches">'+''.join(f'<div><i style="background:{c}"></i><span>gray-{i+1}</span></div>' for i,c in enumerate(sw))+'</div>'
 '<table class="map"><tr><th>Variable</th><th>Light</th><th>Dark</th></tr>'
 '<tr><td>text/primary-foreground</td><td><i style="background:#202020"></i>gray-12</td><td><i style="background:#eeeeee"></i>gray-1</td></tr>'
 '<tr><td>text/secondary-foreground</td><td><i style="background:#646464"></i>gray-11</td><td><i style="background:#b4b4b4"></i>gray-7</td></tr>'
 '<tr><td>text/tertiary-foreground</td><td><i style="background:#8d8d8d"></i>gray-9</td><td><i style="background:#7b7b7b"></i>gray-10</td></tr></table>')
# 09
radii=[('xs',2),('sm',4),('md',6),('lg',8),('xl',10),('2xl',12)]
slide(9,'09 · EVERY DECISION','Tokenise every design decision','Colour is the start. Spacing, radius, shadow and motion are decisions too. Name them once, and agents stop inventing values.',
 '<div class="radii">'+''.join(f'<div><i style="border-radius:{r*2}px"></i><b>radius-{n}</b><span>{r}px</span></div>' for n,r in radii)+'</div>'
 '<div class="grid2">'+code('NOT RECOMMENDED','<div className="w-[200px]" />','light')+code('RECOMMENDED','<div className="w-50" />','light')+'</div>')
# 10
slide(10,'10 · DOCUMENTATION','Three layers, two optional','If you take one thing from today: documentation is what makes agents use your system well.',
 '<div class="layers">'
 '<div class="ly" style="background:#FFF3DC"><b>1 · The index</b><span>A short list in AGENTS.md: every component and one line on when to use it. Read on every run.</span></div>'
 '<div class="ly" style="background:#E2F5E7"><b>2 · The skill</b><span>How the system works: structure, conventions, which component to choose, the rules and exceptions.</span></div>'
 '<div class="ly" style="background:#E1EEFF"><b>3 · Lint rules</b><span>The rules, checked automatically, with error messages that say what to do instead.</span></div>'
 '<div class="ly opt"><b>Optional · A docs site</b><span>Components, variants and states to browse.</span></div>'
 '<div class="ly opt"><b>Optional · An MCP server</b><span>When the system is a package agents can\'t read directly.</span></div></div>')
# 11
slide(11,'11 · THE INDEX','A cheat sheet the agent reads every time','List each component with what it\'s for, plus the rules that matter most. Then point the agent to the skill before it builds any UI.',
 '<div class="grid2">'+code('AGENTS.MD','# Design system\nRead the design-system skill before any UI.\n\n## Primitives\n- Button: runs an action.\n- Card: groups related content.\n- Select: one choice, short list.\n- Combobox: one choice, long list.\n\n## Molecules\n- PricingCard: a plan and its price.\n\n## Rules\n- Primitives never import molecules.\n- className: placement only.\n- No raw values. Use tokens.css.','dark tight')+'<div class="stack">'
 +card('Why an index','Agents look it up before they search, so it steers them to the right component first.','cream')
 +card('Keep it short','One line per component. The detail belongs in the skill.','purple')+'</div></div>')
# 12
slide(12,'12 · THE SKILL','Teach when, not just how','The code shows how to use a component. The skill says when to pick it over a similar one, and what never to do.',
 '<div class="grid3">'+card('When to use','“Select for a short fixed list. Combobox once the list needs search.”','blue')
 +card('Be specific','“Avoid custom styling” leaves room. “No arbitrary values” doesn\'t.','pink')
 +card('Write down exceptions','If raw hex is fine in tokens.css, say so, so the agent isn\'t confused.','green')+'</div>'
 +code('IMPROVE IT FROM YOUR OWN CORRECTIONS','Look through our past conversations and find what I asked you\nto fix or undo more than once in the design system.\nFor each, write a rule for the skill and show which\ncorrections it came from.','light'))
# 13
slide(13,'13 · LINT RULES','Don\'t rely on luck','A skill is guidance; an agent may or may not follow it. Lint rules catch the easy things every time: raw colours, arbitrary spacing, wrong imports.',
 '<div class="grid2">'+code('A RULE AND ITS MESSAGE','import { Menu } from "some-other-ui";\n\n✕ no-restricted-imports\n  Use @base-ui/react for interactive primitives.')
 +'<div class="stack">'+card('The message matters','It should say what to do instead, so the agent can fix it in one go.','peach')
 +card('Run it automatically','A hook that lints after every edit means the agent never has to remember.','blue')+'</div></div>'
 '<div class="pills">'+''.join(pill(t,ORDER[i%6]) for i,t in enumerate(['No raw values','Layout-only className','One-way imports','No rebuilt primitives','Closed variants','Semantic tokens only','Icon buttons need a label','Index in sync']))+'</div>')
# 14
slide(14,'14 · LOOK AT IT','Lint can pass while the page is broken','Linters can\'t see the screen. After any visual change, the agent should open the page, take screenshots and look.',
 '<div class="grid2"><div class="shots"><div class="phone"><span>390</span></div><div class="desk"><span>1280</span></div></div><div class="stack">'
 +card('Screenshot at two widths','Phone (390) and desktop (1280), then report what it saw.','green')
 +card('Verified or unverified','Say what was checked and what was never seen running. If it wasn\'t looked at, the word is “unverified”.','pink')+'</div></div>'
 '<div class="cheese"><span>Index</span><span>Skill</span><span>Lint</span><span>Screenshots</span><em>Each layer catches what the one before missed.</em></div>')
# 15
slide(15,'15 · ASKING','Describe the building blocks','Know your system well enough to say which pieces to use. Explain the change, not just the picture you want.',
 '<div class="grid2"><div class="ask"><div class="x">Not this</div><p>“Add a row of stats.”</p><p>“Make the header look like header.png.”</p></div>'
 '<div class="ask good"><div class="x">This</div><p>“Add a row of stats using Stat.”</p><p>“Set the header padding to 8, keep everything else.”</p></div></div>')
# 16
slide(16,'16 · TODAY\'S PRACTICE','Build it live','We\'ll take one small product and set it up so an agent can build with it, step by step.',
 '<div class="steps">'+''.join(f'<div class="st"><b>{i+1:02d}</b><span>{t}</span></div>' for i,t in enumerate([
 'Sort components into primitives and molecules, and rename anything named after a page.',
 'Turn raw colours into tokens, then semantic variables for light and dark.',
 'Write the index: one line per component, plus three rules.',
 'Write a short skill: when to use which, and the exceptions.',
 'Add two lint rules with helpful messages, and screenshot the result at 390 and 1280.']))+'</div>')
# 17
slide(17,'17 · FURTHER READING','Where these notes come from','Today\'s session follows ideas from one excellent piece. Read it in full; it goes deeper on every slide here, with examples.',
 '<div class="read"><b>Building an agent-first design system</b><span>Interfaces · Issue 21 · November 2026 · interfaces.dev</span></div>'
 '<div class="grid3">'+card('Also worth a look','Atomic design, for thinking in levels.','cream')+card('Primitive libraries','Base UI and Radix, for well-built composable parts.','blue')+card('Your project','Open your own design system and find one component named after a page.','green')+'</div>')

css='''
@page { size: 1920px 1080px; margin: 0 }
*{box-sizing:border-box} body{margin:0;background:#ddd}
.s{width:1920px;height:1080px;position:relative;background:#FFFCF5;padding:72px 112px 0;font-family:Inter,system-ui,sans-serif;color:#1f1f1f;overflow:hidden;page-break-after:always}
.k{font-family:"Space Mono","Courier New",monospace;font-size:21px;letter-spacing:.08em;color:#857148}
h1{font-weight:400;font-size:84px;line-height:1.02;letter-spacing:-.03em;margin:16px 0 0}
h1.big{font-size:210px;margin-top:96px;letter-spacing:-.05em;line-height:.92}
.lead{font-size:30px;line-height:1.45;color:#5c5c5c;max-width:1320px;margin:26px 0 0}
.title .lead{max-width:1100px;margin-top:44px}
.title .pills{margin-top:34px}.title .pill{font-size:23px;padding:9px 20px}
.body{margin-top:52px}
.foot{position:absolute;left:112px;right:112px;bottom:52px;display:flex;justify-content:space-between;font-family:"Space Mono","Courier New",monospace;font-size:16px;letter-spacing:.08em;color:#a89a7a}
.pills{display:flex;flex-wrap:wrap;gap:14px;margin-top:40px}
.pill{font-size:26px;padding:10px 24px;border-radius:999px;font-weight:500}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:36px}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:32px}
.card{border:2px solid #EFE6D2;border-radius:22px;padding:30px 34px;background:#fff}
.ct{font-size:31px;font-weight:600;display:flex;align-items:center;gap:14px}
.ct i{width:14px;height:14px;border-radius:50%;flex:none}
.cb{font-size:24px;line-height:1.5;color:#5c5c5c;margin-top:12px}
.note{margin-top:40px;padding:26px 34px;border-radius:20px;background:#FFF1DA;font-size:25px;line-height:1.5;color:#7a5200;max-width:1696px}
.split{display:grid;grid-template-columns:1fr 90px 1fr;align-items:start;gap:20px}
.col{border:2px solid #EFE6D2;border-radius:24px;background:#fff;padding:34px}
.ch{font-size:34px;font-weight:600}
.col .pills{margin-top:22px}.col .pill{font-size:23px}
.sm{font-size:24px;line-height:1.5;color:#5c5c5c;margin:24px 0 0}
.arrow{font-size:64px;color:#c9b98f;text-align:center;align-self:center}
.code{border-radius:22px;padding:30px 36px;overflow:hidden}
.code.dark{background:#211C14;color:#F3EDE2}.code.light{background:#fff;border:2px solid #EFE6D2;color:#2a2a2a}
.cl{font-family:"Space Mono","Courier New",monospace;font-size:17px;letter-spacing:.1em;color:#E9A514;margin-bottom:16px}
.code.light .cl{color:#857148}

.code.tight pre{font-size:20px;line-height:1.45}.code.tight{padding:26px 32px}
pre{margin:0;font-family:"JetBrains Mono","SF Mono",Menlo,monospace;font-size:23px;line-height:1.55;white-space:pre-wrap}
.stack{display:grid;gap:28px;align-content:start}
.levels{display:grid;gap:10px;width:900px;float:left;margin-right:40px}
.lv{border-radius:20px;padding:22px 30px;display:grid;grid-template-columns:200px 1fr;row-gap:6px}
.lv b{font-size:30px}.lv span{font-size:23px;color:#555;align-self:center}.lv code{grid-column:2;font-size:21px;color:#333;font-family:"JetBrains Mono",Menlo,monospace}
.down{font-size:20px;color:#a89a7a;padding-left:30px;font-family:"Space Mono",monospace}
.levels + .code{overflow:hidden}
.flow{display:flex;align-items:center;gap:22px;margin-bottom:44px}
.file{font-family:"JetBrains Mono",Menlo,monospace;font-size:26px;padding:22px 28px;border-radius:18px;background:#fff;border:2px solid #EFE6D2}
.file.prim{background:#E2F5E7;border-color:#BFE6CB;color:#1C6B37;font-weight:600}
.arrow.big{font-size:80px}
.names{display:grid;gap:14px;margin-top:24px}.names code{font-family:"JetBrains Mono",Menlo,monospace;font-size:27px;padding:16px 22px;border-radius:14px}
.names.bad code{background:#FFE3EC;color:#A3164C;text-decoration:line-through;text-decoration-thickness:2px}
.names.good code{background:#E2F5E7;color:#1C6B37}
.acc{border:2px solid #EFE6D2;border-radius:24px;background:#fff;padding:30px 36px}
.ah{font-size:30px;font-weight:600;margin-bottom:18px}
.ap{font-family:"JetBrains Mono",Menlo,monospace;font-size:25px;padding:12px 18px;margin:8px 0;border-radius:12px;background:#E1EEFF;color:#1F55A8;width:fit-content}
.ap.in{margin-left:40px}.ap.in2{margin-left:80px}
.ap.gone{background:none;border:2px dashed #EC4F86;color:#EC4F86;text-decoration:line-through}
.ok,.bad{margin-top:22px;font-size:24px;padding:14px 20px;border-radius:12px}
.ok{background:#E2F5E7;color:#1C6B37}.bad{background:#FFE3EC;color:#A3164C}
.swatches{display:grid;grid-template-columns:repeat(12,1fr);gap:10px;margin-bottom:40px}
.swatches i{display:block;height:90px;border-radius:14px;border:1px solid #e6e0d2}
.swatches span{display:block;text-align:center;margin-top:10px;font-family:"JetBrains Mono",monospace;font-size:19px;color:#666}
.map{width:100%;border-collapse:separate;border-spacing:0;font-size:25px;background:#fff;border:2px solid #EFE6D2;border-radius:22px;overflow:hidden}
.map th{text-align:left;font-weight:500;color:#857148;font-family:"Space Mono",monospace;font-size:18px;letter-spacing:.08em;padding:20px 30px;border-bottom:2px solid #EFE6D2}
.map td{padding:18px 30px;border-top:1px solid #f2ecdf;font-family:"JetBrains Mono",monospace}
.map td i{display:inline-block;width:28px;height:28px;border-radius:8px;vertical-align:-6px;margin-right:14px;border:1px solid #ddd}
.radii{display:grid;grid-template-columns:repeat(6,1fr);gap:24px;margin-bottom:40px}
.radii i{display:block;height:150px;background:#E1EEFF;border:3px solid #2F7DE1}
.radii b{display:block;margin-top:16px;font-family:"JetBrains Mono",monospace;font-size:23px;font-weight:500}.radii span{font-size:21px;color:#777}
.layers{display:grid;grid-template-columns:repeat(3,1fr);gap:26px}
.ly{border-radius:22px;padding:30px 34px}.ly b{display:block;font-size:31px}.ly span{display:block;font-size:23px;line-height:1.5;color:#555;margin-top:12px}
.ly.opt{background:#fff;border:2px dashed #D9CBA8}
.ly.opt:nth-of-type(4){grid-column:1}
.shots{display:flex;gap:30px;align-items:flex-end;height:520px}
.phone{width:200px;height:420px;border-radius:34px;border:5px solid #211C14;background:linear-gradient(#FFE3EC,#fff);position:relative}
.desk{flex:1;height:420px;border-radius:20px;border:5px solid #211C14;background:linear-gradient(#E1EEFF,#fff);position:relative}
.phone span,.desk span{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);font-family:"Space Mono",monospace;font-size:22px;color:#555}
.cheese{display:flex;gap:16px;align-items:center;margin-top:36px}
.cheese span{font-size:24px;padding:14px 26px;border-radius:14px;background:#FFF3DC;border:2px solid #F3D9A6}
.cheese em{font-style:normal;font-size:23px;color:#777;margin-left:16px}
.ask{border-radius:24px;padding:34px 40px;background:#FFE3EC}.ask.good{background:#E2F5E7}
.ask .x{font-family:"Space Mono",monospace;font-size:20px;letter-spacing:.1em;color:#A3164C;text-transform:uppercase}.ask.good .x{color:#1C6B37}
.ask p{font-size:36px;line-height:1.35;margin:24px 0 0;color:#2a2a2a}
.steps{display:grid;gap:18px}
.st{display:grid;grid-template-columns:90px 1fr;align-items:center;background:#fff;border:2px solid #EFE6D2;border-radius:20px;padding:22px 30px}
.st b{font-family:"Space Mono",monospace;font-size:28px;color:#857148;font-weight:400}.st span{font-size:28px}
.read{border-radius:26px;background:#211C14;color:#F3EDE2;padding:44px 52px;margin-bottom:36px}
.read b{display:block;font-size:48px;font-weight:500;letter-spacing:-.02em}.read span{display:block;margin-top:14px;font-family:"Space Mono",monospace;font-size:22px;letter-spacing:.06em;color:#E9A514}
'''
open('slides.html','w').write('<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Mono&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"><style>'+css+'</style></head><body>'+''.join(slides)+'</body></html>')
print(len(slides),'slides')
