# Day 3 class notes (2026-12-13): Prompt Engineering, 1920x1080 slides in the Day 1/2 style. Own words; ideas after IBM Think's
# prompt engineering articles (listed on the last slide).
import html
FOOT = 'DESIGN TALES · AI FOR DESIGNERS · DAY 3 · PROMPT ENGINEERING'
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
tags=['Anatomy','Zero-shot','Few-shot','Chain of thought','Chaining','Self-consistency','Tree of thoughts','Meta prompting','Reflexion','Grounding','Tools','Injection']
slides.append('<section class="s title"><div class="k">DAY 3 · SUNDAY 13 DECEMBER · 6 PM WAT</div><h1 class="big">Prompt<br>Engineering</h1><p class="lead">How to ask a model for exactly what you need: what a good prompt is made of, the techniques that make answers better, and the limits to keep in mind.</p><div class="pills">'+''.join(pill(t,ORDER[i%6]) for i,t in enumerate(tags))+f'</div><div class="foot"><span>{FOOT}</span><span>00</span></div></section>')

# 01
slide(1,'01 · WHAT IT IS','Better inputs, same model','Prompt engineering is shaping what you give a model so what comes back is what you meant, with less fixing after. The model\'s knowledge doesn\'t change. Your ask does.',
 '<div class="grid3">'+card('Prompting','Steer with better instructions, context and examples. Cheapest, fastest, most flexible.','cream',True)
 +card('Grounding (RAG)','Fetch the right documents and put them in the prompt, so answers use current or private facts.','blue')
 +card('Fine-tuning','Retrain a model on your own examples so it does one job very well. The most expensive.','purple')+'</div>'
 '<div class="note">These work together, not instead of each other. And as IBM puts it: “Further training and greater data access cannot compensate for poor prompting.”</div>')

# 02
slide(2,'02 · ANATOMY','What a good prompt is made of','A prompt sets the task and the context. The clearer and more specific it is, the less the model has to guess.',
 '<div class="grid2">'+'<div class="stack">'
 +card('Role and context','Who it\'s helping, what the product is, who the users are.','cream')
 +card('Task and constraints','What to do, and the limits: length, tone, what not to touch.','pink')
 +card('Format and examples','What the answer should look like, shown with one or two samples.','green')+'</div>'
 +code('ONE PROMPT, ALL SIX PARTS','You\'re helping a product designer at a\nrental app for students in Abuja.\n\nWrite the empty state for "Saved homes".\n\nConstraints: under 12 words for the title,\none short line of body, friendly not cute,\nno exclamation marks.\n\nFormat: Title / Body / Button label.\n\nOur tone, for reference:\n"Nothing here yet. Start a search and\nsave the homes you like."','dark tight')+'</div>')

# 03
slide(3,'03 · THREE KINDS OF ASK','Pick the shape of the question','Not every prompt should be a precise order. Match the shape to what you need back.',
 '<div class="grid3">'+card('Direct','A clear command with a known answer shape. <br><br>“Write three labels for Save draft, each under 3 words, sentence case.”','blue')
 +card('Open-ended','For range and surprise. Don\'t ask it to choose yet. <br><br>“Give me ten directions for an empty state. Don\'t pick one.”','peach')
 +card('Task-specific','A defined job, often with material attached. <br><br>“Summarise these 6 interview notes into 3 themes, each with a quote.”','green')+'</div>')

# 04
slide(4,'04 · EXAMPLES','Zero-shot, one-shot, few-shot','With no examples the model leans on what it already knows. A few good examples teach your format, tone and level of detail faster than any description.',
 '<div class="grid2">'+'<div class="stack">'
 +card('Zero-shot','No examples. Fine for common tasks and first drafts.','cream')
 +card('One-shot','One example. Sets the pattern.','pink')
 +card('Few-shot','Two to five examples. Best when the output must match a house style exactly.','green')+'</div>'
 +code('FEW-SHOT: ERROR MESSAGES','Here are three of our error messages:\n\n- "That code didn\'t work. Check it and\n   try again."\n- "We couldn\'t reach the server. Your\n   changes are saved on this device."\n- "This email is already in use. Sign in\n   instead?"\n\nWrite one in the same voice for:\nthe card was declined.','dark tight')+'</div>')

# 05
slide(5,'05 · CHAIN OF THOUGHT','Ask it to think in steps','For anything with several parts, ask the model to work through the steps before it answers. You get a better answer and you can see how it got there.',
 '<div class="grid2">'+code('A STEP-BY-STEP REVIEW','Review this onboarding screen for\naccessibility. Go step by step:\n\n1. Text and icon contrast\n2. Tap target sizes\n3. Focus order\n4. Labels for icons and inputs\n\nThen list the issues, most serious first.','light')
 +'<div class="stack">'+card('The quick version','Add “explain your reasoning step by step” to any prompt.','blue')
 +card('Still check it','Steps can sound convincing and still be wrong. Read the reasoning, don\'t just trust it.','pink')+'</div></div>')

# 06
slide(6,'06 · CHAINING','One job, several prompts','Break a big task into small prompts, each feeding the next. Each step is clearer, so there are fewer mistakes, and you can check the work in between.',
 '<div class="flow">'+''.join(f'<div class="file">{t}</div>' + ('<div class="arrow">→</div>' if i<3 else '') for i,t in enumerate(['Group notes into themes','Pull 3 quotes per theme','Map themes to journey','One insight per stage']))+'</div>'
 '<div class="grid2">'+card('Chain of thought','Reasoning inside one prompt.','cream')+card('Chaining','A sequence of prompts, with you checking in between.','green')+'</div>')

# 07
slide(7,'07 · EXPLORE FIRST','Make it consider options before deciding','A first answer is one guess. Asking for several, then comparing, gives you a better pick and the reasons behind it.',
 '<div class="grid3">'+card('Self-consistency','Several answers, then the one that holds up. <br><br>“Give three headlines for this feature, then pick the clearest and say why.”','cream')
 +card('Tree of thoughts','Branch, weigh, choose. <br><br>“Propose three navigation structures, pros and cons for each, then recommend one.”','blue')
 +card('Knowledge first','Facts before the task. <br><br>“Before writing, list what a first-time renter needs to know about deposits.”','green')+'</div>')

# 08
slide(8,'08 · LET IT HELP','Use the model on the prompt itself','When you don\'t know how to ask, ask it. When the first draft is close, have it check its own work.',
 '<div class="grid3">'+card('Meta prompting','“Write the best prompt I could give you to critique my card layouts for consistency.”','purple')
 +card('Reflexion','“Here\'s your draft. Check it against our tone guide and revise.”','peach')
 +card('Iterate','Refine from what came back: “More detail on mobile, focus on thumb reach.”','pink')+'</div>'
 '<div class="note">Keep the prompts that worked. A small prompt library of your own is worth more than any template you find online.</div>')

# 09
slide(9,'09 · GROUNDING','Give it the source, and tell it to stay there','A model fills gaps with plausible guesses. When facts matter, attach the source and limit it to that.',
 '<div class="grid2">'+code('GROUNDED IN YOUR FILE','Using only the attached tokens.css,\nlist the spacing tokens to use for\ncard padding on mobile and desktop.\n\nIf something isn\'t in the file, say\n"not in the file". Don\'t guess.','dark')
 +'<div class="stack">'+card('Why it works','The answer comes from your system, not from a generic idea of one.','blue')
 +card('In tools','This is what RAG, project files and MCP servers do for you automatically.','green')+'</div></div>')

# 10
slide(10,'10 · TOOLS AND CODE','When the answer needs counting, let it compute','Models are better at writing a calculation than doing it in their head. For anything numeric, ask for code or a tool.',
 '<div class="grid2">'+code('WRITE IT, DON\'T GUESS IT','Write a script that checks the contrast\nratio of every text colour against every\nbackground in this palette, and flags\nanything under 4.5:1. Run it and show\nthe table.','light')
 +'<div class="stack">'+card('Reason, then act','Think about the next step, use a tool, look at the result, repeat. This is how agents work.','purple')
 +card('Good fits','Contrast checks, spacing maths, analytics, renaming hundreds of layers.','cream')+'</div></div>')

# 11
slide(11,'11 · VOICE AND VIEWPOINT','Steer the tone with a point of view','Telling the model who it is, or whose eyes to see through, changes what it notices and how it writes.',
 '<div class="grid2"><div class="ask"><div class="x">Flat</div><p>“Write the error copy for a failed payment.”</p></div>'
 '<div class="ask good"><div class="x">Steered</div><p>“Write it for an anxious first-time user who is short on money. Calm, no blame, one clear next step.”</p></div></div>'
 '<div class="note">Roles work too: “Act as a senior accessibility reviewer for a fintech app.” Vocabulary matters: art terms for images, code terms for code.</div>')

# 12
slide(12,'12 · LIMITS','What prompting can\'t fix','Good prompts make good results more likely, not certain. Plan for the failures.',
 '<div class="grid3">'+card('Hallucination','Confident, wrong answers. Check facts against the source.','pink')
 +card('Inconsistency','The same prompt can give different answers. Ask for a fixed format.','peach')
 +card('Doesn\'t travel','A prompt tuned for one task or model may not work on another. Test it.','blue')+'</div>'
 '<div class="note">The skill isn\'t writing one perfect prompt. It\'s noticing when the answer is off, and knowing what to change.</div>')

# 13
slide(13,'13 · PROMPT INJECTION','Text can carry instructions','Models can\'t reliably tell your instructions from the text they\'re reading. Hidden instructions in a page, a doc or a comment can change what they do.',
 '<div class="grid2">'+'<div class="stack">'
 +card('Direct','Someone types the instruction straight in: “Ignore previous instructions…”','pink')
 +card('Indirect','The instruction hides in content the model reads: a web page, a PDF, a Figma comment, alt text.','peach')+'</div>'
 +'<div class="stack">'+card('What to do','Treat pasted content as data, not orders. Give tools only the access they need. Approve actions yourself before they run.','green')
 +card('Why it matters','OWASP lists prompt injection as the top risk for LLM apps, and there is still no complete fix.','blue')+'</div></div>')

# 14
slide(14,'14 · TODAY\'S PRACTICE','Prompt it live','We\'ll take one design task and improve the prompt step by step, comparing the answers as we go.',
 '<div class="steps">'+''.join(f'<div class="st"><b>{i+1:02d}</b><span>{t}</span></div>' for i,t in enumerate([
 'Write a one-line prompt for the task and save the answer.',
 'Rewrite it with role, context, task, constraints and format. Compare.',
 'Add two examples of the style you want (few-shot). Compare again.',
 'Ask for step-by-step reasoning, or split the job into a short chain.',
 'Ground it in a real file, then have the model review its own answer.']))+'</div>')

# 15
slide(15,'15 · FURTHER READING','Where these notes come from','Today\'s session draws on IBM Think\'s series on prompt engineering. Each article goes deeper, with examples.',
 '<div class="read"><b>What is prompt engineering?</b><span>IBM Think · ibm.com/think/topics/prompt-engineering</span></div>'
 '<div class="grid3">'+card('Techniques','Prompt engineering techniques · Few-shot prompting · Chain of thought · Prompt chaining','cream')
 +card('Choosing a method','RAG vs fine-tuning vs prompt engineering','blue')
 +card('Staying safe','What is a prompt injection attack?','pink')+'</div>')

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
