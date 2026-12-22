import { useState } from 'react';
import { readTone, setTone } from './Workspace.jsx';
import { NAV_LOOKS, navArt, readNavLook, saveNavLook } from './navArt.js';

/* Settings (2026-12-22): opened from the gear at the top right. The theme moved here from its switch, and the sidebar's
   icons can be the user's colourful drawings, the quiet grey ones, or none. Both are kept on this device. */
function Choice({ on, onPick, art, children }) {
  return (
    <button type="button" role="radio" aria-checked={on} className={'pf-look' + (on ? ' on' : '')} onClick={onPick}>
      <span className="pf-look-art" aria-hidden="true">{art}</span>
      {children}
    </button>
  );
}

export default function SettingsPage() {
  const [tone, setT] = useState(readTone);
  const [look, setLook] = useState(readNavLook);
  const Row = ({ label, hint, children }) => (
    <div className="pf-row pf-row-stack"><div className="pf-row-label"><b>{label}</b>{hint && <span>{hint}</span>}</div><div className="pf-row-value">{children}</div></div>
  );
  const icons = (k) => k === 'none'
    ? <span className="pf-look-words"><i /><i /><i /></span>
    : ['overview', 'resources'].map((a, i) => <span key={a} className={i === 1 ? 'on' : ''} dangerouslySetInnerHTML={{ __html: navArt(a, i === 1 ? k : 'rest') }} />);
  return (
    <div className="st-panel">
      <h2 className="st-title">Settings</h2>
      <p className="st-desc">How the dashboard looks for you, on this device.</p>
      <div className="st-body">
        <section className="pf-sec" aria-labelledby="st-look">
          <h3 id="st-look" className="pf-sr">Appearance</h3>
          <Row label="Theme" hint="Light or dark.">
            <div className="pf-looks" role="radiogroup" aria-label="Theme">
              {[['light', 'Light'], ['dark', 'Dark']].map(([k, label]) => (
                <Choice key={k} on={tone === k} onPick={() => { setTone(k); setT(k); }} art={<span className={'pf-tone pf-tone-' + k}><i /><i /></span>}>{label}</Choice>
              ))}
            </div>
          </Row>
          <Row label="Sidebar icons" hint="How the sidebar shows where you are.">
            <div className="pf-looks" role="radiogroup" aria-label="Sidebar icons">
              {NAV_LOOKS.map(([k, label]) => <Choice key={k} on={look === k} onPick={() => { setLook(k); saveNavLook(k); }} art={icons(k)}>{label}</Choice>)}
            </div>
          </Row>
        </section>
      </div>
    </div>
  );
}
