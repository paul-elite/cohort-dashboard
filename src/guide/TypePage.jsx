import React, { useEffect } from 'react';
import { Roll, Words } from '../article/Article.jsx';
import './guide.css';
import '../article/article.css';
import SiteTop from '../article/SiteTop.jsx';
import { HugeiconsIcon } from '@hugeicons/react';
import { Message01Icon, Image01Icon, Video01Icon, Mic01Icon, SourceCodeIcon } from '@hugeicons/core-free-icons';
import { INTROS } from './intros.js';
import CursorPath from './CursorPath.jsx';

// a book that is also an agent skill offers it under the byline: download it, read it, or paste one line to install
function SkillCard({ skill }) {
  const [copied, setCopied] = React.useState(false);
  const url = `https://cohort.paulelite.com${skill.md}`;
  const cmd = `mkdir -p ~/.claude/skills/${skill.name} && curl -fsSL ${url} -o ~/.claude/skills/${skill.name}/SKILL.md`;
  const copy = () => { navigator.clipboard?.writeText(cmd).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }); };
  return (
    <section className="bk-skill" aria-labelledby="bk-skill-h">
      <h2 id="bk-skill-h" className="bk-skill-h">Use it as a skill</h2>
      <p>Everything on this page, written as rules an AI agent follows. Add it to Claude Code, or any tool that reads SKILL.md files, and it will set cursors and script demo cursors the way this book describes.</p>
      <div className="bk-skill-cmd"><code>{cmd}</code><button type="button" onClick={copy} aria-label="Copy the install command">{copied ? 'Copied' : 'Copy'}</button></div>
      <div className="bk-skill-links"><a href={skill.zip} download className="bk-skill-btn">Download the skill</a><a href={skill.md} className="bk-skill-link" target="_blank" rel="noopener noreferrer">Read SKILL.md</a></div>
    </section>
  );
}

// the AI kinds' icons, in the topic icons' colours
const ICONS = { chat: [Message01Icon, '#0379BE'], image: [Image01Icon, '#93245D'], video: [Video01Icon, '#F38830'], voice: [Mic01Icon, '#3E8E60'], code: [SourceCodeIcon, '#7D3FB0'] };

/* A handbook emptied to its title (the user, 2026-12-04: "take out everything in the direction type page", then
   "do the same for the other one, the ai one"). Only the title is left, set like the homepage's: the display title
   rising in word by word, then the byline with Paul's photo and name, and a date. The handbooks' old words stay in
   guide/typography.js and guide/ai-literacy.js and the git history, unused. */
export const EMPTIED = {
  typography: { title: 'Directing Type', date: '15 October 2026' },
  'ai-literacy': { title: 'AI Literacy', date: '15 October 2026' },
  color: { title: 'Color', date: '4 December 2026' },
  motion: { title: 'Motion', date: '4 December 2026' },
  'prompt-engineering': { title: 'Prompt Engineering', date: '6 December 2026' },
  cursors: { title: 'Better Cursors', date: '6 December 2026' },
};

export default function TypePage({ slug = 'typography' }) {
  const { title, date } = EMPTIED[slug];
  const intro = INTROS[slug];
  useEffect(() => { document.title = `${title} · Design Tales`; }, [title]);
  return (
    <main className="ar dt">
      <SiteTop />
      <div className="ar-wrap">
        <article className="ar-article dt-article tp-article">
          <h1 className="ar-title" aria-label={title}><span aria-hidden="true"><Words text={title} /></span></h1>
          <span className="ar-date dt-by"><a href="https://x.com/elitethedev" className="dt-author" aria-label="Paul Elite on X, @elitethedev">
            <span className="dt-face" aria-hidden="true">
              <img src="/brand/paul.jpg" alt="" width="24" height="24" />
              <span className="dt-x"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z" /></svg></span>
            </span>
            <Roll alt="@elitethedev">Paul Elite</Roll>
          </a><span className="dt-date">{date}</span></span>
          {intro?.skill && <SkillCard skill={intro.skill} />}
          {intro && (intro.sections || [intro]).map((sec, n) => (
            <section key={sec.chapter} className="bk" aria-labelledby={`bk-${n}`}>
              <h2 id={`bk-${n}`} className="bk-h">{sec.chapter}</h2>
              {(sec.lead || []).map((p) => <p key={p.slice(0, 32)}>{p}</p>)}
              {sec.kinds && (
                <ul className="bk-kinds">
                  {sec.kinds.map((k) => {
                    const wide = k.swatches || k.code || k.sample || k.path;
                    const bare = !wide && !k.font && !k.icon && !k.cursor;   // a card with words only
                    return (
                      <li key={k.name} className={'bk-kind' + (wide ? ' bk-wide' : '') + (bare ? ' bk-bare' : '')}>
                        {!bare && <span className="bk-art" aria-hidden={k.cursor ? undefined : 'true'} style={k.cursor ? { cursor: k.cursor } : undefined} title={k.cursor ? `cursor: ${k.cursor}` : undefined}>
                          {k.path && <CursorPath kind={k.path} />}
                          {k.cursor && <span className="bk-cur">hover<small>{k.cursor}</small></span>}
                          {k.font && <span style={{ fontFamily: k.font, fontWeight: k.weight || 400, letterSpacing: k.spacing || 0 }}>{k.sample}</span>}
                          {k.icon && <HugeiconsIcon icon={ICONS[k.icon][0]} size={30} color={ICONS[k.icon][1]} strokeWidth={1.6} />}
                          {k.swatches && <span className="bk-swatches">{k.swatches.map((c, i) => <i key={i} style={{ background: c }} title={c} />)}</span>}
                          {k.sample && typeof k.sample === 'object' && <span className="bk-sample" style={{ color: k.sample.fg, background: k.sample.bg }}>Aa <small>Read me on a sunny day</small></span>}
                          {k.code && <code className="bk-code">{k.code}</code>}
                        </span>}
                        <div>
                          <h3 className="bk-name">{k.name}</h3>
                          <p className="bk-desc">{k.note}</p>
                          <p className="bk-use"><strong>{k.label || 'Use it for:'}</strong> {k.use}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {sec.close && <p className="bk-end">{sec.close}</p>}
            </section>
          ))}
        </article>
      </div>
    </main>
  );
}
