# Day 4 class notes (2026-12-16): Product Life Cycle: Build What Ships, 1920x1080 slides in the Day 1-3 style. Own words.
import html
FOOT = 'DESIGN TALES · AI FOR DESIGNERS · DAY 4 · PRODUCT LIFE CYCLE'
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
tags=['Good','Feedback','Ship small','Git','Branches','Deploys','Integrations','Data','Metrics','Pricing','Keep it alive']
slides.append('<section class="s title"><div class="k">DAY 4 · WEDNESDAY 16 DECEMBER · 6 PM WAT</div><h1 class="big">Build What<br>Ships</h1><p class="lead">The product life cycle for designers who build: telling what is good, building around feedback, Git and deployments, integrations, data, pricing, and what keeps software alive after launch.</p><div class="pills">'+''.join(pill(t,ORDER[i%6]) for i,t in enumerate(tags))+f'</div><div class="foot"><span>{FOOT}</span><span>00</span></div></section>')

# 01
slide(1,'01 · THE LOOP','Shipping is the middle, not the end','A product is never finished. It goes round a loop, and each lap should leave it a little more useful than the last.',
 '<div class="flow">'+''.join(f'<div class="file">{t}</div>' + ('<div class="arrow">→</div>' if i<5 else '') for i,t in enumerate(['Notice','Decide','Design','Build','Ship','Learn']))+'</div>'
 '<div class="grid3">'+card('Notice','A problem someone actually has, seen in what they do or say.','cream')
 +card('Ship','Put it in real hands, small and early, so you learn while it is cheap to change.','green')
 +card('Learn','Watch what happened, not what you hoped. That is the next lap\'s input.','blue')+'</div>')

# 02
slide(2,'02 · TELLING WHAT IS GOOD','Good is a job done well for someone specific','Taste matters, but good software is judged by the person using it, on the day they need it.',
 '<div class="grid3">'+card('Useful','It solves a real problem the person would pay or come back for.','cream',True)
 +card('Usable','They can do it the first time, without a tutorial or a call.','pink')
 +card('Reliable','It works every time, keeps their data, and fails politely.','green')+'</div>'
 '<div class="grid2" style="margin-top:32px">'+card('Fast','Loads quickly, answers quickly, and gets them to the value quickly.','blue')
 +card('Then delightful','Polish lands on top of the four above, never instead of them.','purple')+'</div>')

# 03
slide(3,'03 · SIGNALS OVER OPINIONS','Know what to listen to','Opinions are cheap and loud. Behaviour is quiet and honest. Use both, but trust what people do over what they say they would do.',
 '<div class="grid2">'+'<div class="stack">'
 +card('What people say','Interviews, support messages, reviews, sales calls. Rich in why, weak on how many.','peach')
 +card('What people do','Sign-ups that finish, tasks completed, return visits, where they drop off. Strong on how many, silent on why.','blue')+'</div>'
 +'<div class="stack">'+card('Read them together','A number tells you where to look. A conversation tells you what you\'re looking at.','green',True)
 +card('Watch a session','Five recorded sessions of real use will humble any roadmap.','cream')+'</div></div>')

# 04
slide(4,'04 · BUILD AROUND FEEDBACK','Turn a pile of comments into a decision','Feedback is raw material. On its own it\'s noise; sorted, sized and answered, it becomes your roadmap.',
 '<div class="grid2">'+'<div class="steps">'+''.join(f'<div class="st"><b>{i+1:02d}</b><span>{t}</span></div>' for i,t in enumerate([
 'Collect it in one place','Group it into themes','Size each theme: how many, how painful','Decide: fix, plan, or say no','Close the loop with the people who asked']))+'</div>'
 +code('LET AI DO THE SORTING','Here are 60 pieces of user feedback.\n\nGroup them into themes. For each theme:\n- a one-line name\n- how many mentions\n- two quotes, word for word\n- how painful it sounds (low/med/high)\n\nSort by mentions x pain. Do not invent\nquotes; only use the text given.','dark tight')+'</div>')

# 05
slide(5,'05 · SHIP SMALL','Slice thin, ship often','Big launches hide big mistakes. Small releases show you what works while it\'s still cheap to change.',
 '<div class="grid3">'+card('Thin slices','A whole, working path for one person, not every feature half-built.','cream')
 +card('Flags and betas','Ship behind a switch, turn it on for a few people, widen when it holds.','blue')
 +card('Undo is a feature','Every release should be easy to roll back. Fear of undo is what makes teams slow.','pink')+'</div>'
 '<div class="note">A good first version is the smallest thing that proves the idea with real people. Not the smallest thing you can build.</div>')

# 06
slide(6,'06 · GIT, IN PLAIN WORDS','A history of your project you can trust','Git keeps every saved version of your code, lets you try things on the side, and brings work back together safely.',
 '<div class="grid3">'+card('Repository','The project folder plus its whole history. On GitHub, it\'s shared with your team.','cream')
 +card('Commit','A saved snapshot with a message saying what changed and why.','green')
 +card('Branch','A safe copy to work on without touching what\'s live.','blue')+'</div>'
 '<div class="grid2" style="margin-top:32px">'+card('Pull request','“Please bring my branch in.” Where changes get reviewed and checked.','purple')
 +card('Merge','The reviewed branch joins main. Main is what gets deployed.','peach')+'</div>')

# 07
slide(7,'07 · GIT WITH AN AGENT','Let the agent type, keep your hand on the wheel','Coding agents can run Git for you. Your job is to keep changes small, readable and reviewed.',
 '<div class="grid2">'+code('A GOOD WAY TO WORK','Start a new branch called\n"empty-state-saved-homes".\n\nMake the change, then show me the diff\nbefore you commit.\n\nCommit with a message that says what\nchanged and why, in one line.\n\nOpen a pull request. Do not merge it.','light')
 +'<div class="stack">'+card('One change per branch','Small branches are easy to review and easy to undo.','green')
 +card('Read the diff','Every line the agent changed, before it lands. This is the review.','pink')
 +card('Never on main','Work happens on branches; main only takes reviewed merges.','blue')+'</div></div>')

# 08
slide(8,'08 · DEPLOYMENTS','From your laptop to the world','A deployment puts a version of your code on servers people can reach. Good setups do it the same way every time.',
 '<div class="flow">'+''.join(f'<div class="file{" prim" if i==3 else ""}">{t}</div>' + ('<div class="arrow">→</div>' if i<3 else '') for i,t in enumerate(['Local','Preview link','Checks pass','Production']))+'</div>'
 '<div class="grid3">'+card('Preview per change','Each pull request gets its own link to try before it merges (Vercel, Cloudflare, Netlify).','cream')
 +card('Checks run first','Tests, type checks and builds run automatically. Red means stop.','green')
 +card('Roll back fast','If production breaks, go back to the last good version in one click, then fix calmly.','pink')+'</div>')

# 09
slide(9,'09 · INTEGRATIONS','Build what\'s yours, connect the rest','Payments, sign-in, email and maps are hard to get right. Use services that do them well, and spend your time on what makes your product different.',
 '<div class="grid3">'+card('APIs','Your app asks another service to do something: charge a card, send an email.','blue')
 +card('Webhooks','The other service tells your app when something happened: payment succeeded.','purple')
 +card('Keys and secrets','API keys are passwords. Keep them on the server, never in the app\'s code or a screenshot.','pink')+'</div>'
 '<div class="note">Common picks here: Paystack or Flutterwave for naira payments, Stripe abroad, Resend or Postmark for email, Clerk or Supabase for sign-in.</div>')

# 10
slide(10,'10 · DATA','Store what you need, protect what you keep','Data is what your product remembers. Every field you collect is something you must keep safe, and may have to delete.',
 '<div class="grid2">'+'<div class="stack">'
 +card('Collect less','Ask only for what the feature needs today. Less data, less risk.','cream')
 +card('Name things clearly','Tables and events named for what they are: signup_completed, not event_7.','green')
 +card('Back it up','Backups you\'ve actually restored once. Untested backups are wishes.','blue')+'</div>'
 +'<div class="stack">'+card('Privacy is design','Nigeria\'s NDPA, like Europe\'s GDPR, gives people rights over their data: to see it, fix it, delete it.','pink',True)
 +card('Design for it','Clear consent, a real delete-account button, and no dark patterns at sign-up.','peach')+'</div></div>')

# 11
slide(11,'11 · MEASURE WHAT MATTERS','A few numbers, watched honestly','You can\'t improve what you can\'t see. Pick a handful of numbers that describe real value, and look at them every week.',
 '<div class="grid3">'+card('Activation','The share of new sign-ups who reach the first real value: first project made, first payment sent.','green')
 +card('Retention','Who comes back after a week, a month. The truest test of whether it\'s good.','blue')
 +card('Task success','Can people finish the key jobs, and how long does it take?','cream')+'</div>'
 '<div class="note">Beware vanity numbers. Page views and total sign-ups feel good and tell you very little. Pair every number with a question you want it to answer.</div>')

# 12
slide(12,'12 · PRICING','Price the value, not the effort','People pay for the problem you solve, not the hours you spent. Pricing is a design decision: it shapes who your product is for.',
 '<div class="grid3">'+card('Free tier','Lets people feel the value before paying. Must be useful, and must leave a clear reason to upgrade.','cream')
 +card('Trial','The full product for a while. Good when the value shows quickly.','pink')
 +card('Tiers','Two or three plans that match real kinds of customer, not a long feature table.','purple')+'</div>'
 '<div class="grid2" style="margin-top:32px">'+card('Price locally','Naira prices for Nigeria, dollars abroad. Same product, priced for the market.','green')
 +card('Test and listen','Raise slowly, keep early customers\' prices, and ask the ones who leave why.','blue')+'</div>')

# 13
slide(13,'13 · KEEP IT ALIVE','Launch day is day one','Most of a product\'s life happens after launch. What keeps it alive is boring, steady work.',
 '<div class="grid3">'+card('Watch for errors','Error tracking (Sentry) and uptime checks tell you it broke before your users do.','pink')
 +card('Keep it current','Update dependencies, renew domains and keys, fix security alerts quickly.','cream')
 +card('Talk back','Support that answers, a changelog people can read, and honest notice before things change.','green')+'</div>'
 '<div class="note">A product dies quietly when nobody owns it. Give every part an owner, even if the owner is you.</div>')

# 14
slide(14,'14 · TODAY\'S PRACTICE','Ship one real change','We\'ll take one small improvement from idea to live, the way a team would.',
 '<div class="steps">'+''.join(f'<div class="st"><b>{i+1:02d}</b><span>{t}</span></div>' for i,t in enumerate([
 'Pick one piece of real feedback and write the smallest fix for it.',
 'Have your agent make the change on a new branch, and read the diff.',
 'Open a pull request and try it on the preview link.',
 'Merge it, watch it deploy, and check it live.',
 'Decide the one number that will tell you if it helped.']))+'</div>')

# 15
slide(15,'15 · BEFORE YOU SHIP','A short checklist','Run through this before anything goes live. It takes five minutes and saves whole evenings.',
 '<div class="grid2">'+'<div class="steps">'+''.join(f'<div class="st"><b>{i+1:02d}</b><span>{t}</span></div>' for i,t in enumerate([
 'It works on a phone, on a slow network.','Empty, loading and error states exist.','No secrets in the code; keys are on the server.']))+'</div>'
 +'<div class="steps">'+''.join(f'<div class="st"><b>{i+4:02d}</b><span>{t}</span></div>' for i,t in enumerate([
 'You know how to roll it back.','The numbers you care about are being recorded.','Someone will be told, and someone is watching for errors.']))+'</div></div>')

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
