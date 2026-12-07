// Writes public/.well-known/agent-skills/index.json from public/skills/*/SKILL.md, so
// `npx skills add cohort.paulelite.com` finds the skills this site publishes. Runs before every build, so the
// digest always matches the SKILL.md that ships.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const ORIGIN = 'https://cohort.paulelite.com';
const dir = new URL('../public/skills/', import.meta.url);
const skills = [];
for (const d of readdirSync(dir, { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  const file = new URL(`${d.name}/SKILL.md`, dir);
  if (!existsSync(file)) continue;
  const buf = readFileSync(file);
  const front = buf.toString('utf8').match(/^---\n([\s\S]*?)\n---/);
  const get = (k) => (front && front[1].match(new RegExp(`^${k}:\\s*(.+)$`, 'm')) || [])[1]?.trim();
  skills.push({ name: get('name') || d.name, description: get('description') || '', type: 'skill-md', url: `${ORIGIN}/skills/${d.name}/SKILL.md`, digest: `sha256:${createHash('sha256').update(buf).digest('hex')}` });
}
const out = new URL('../public/.well-known/agent-skills/', import.meta.url);
mkdirSync(out, { recursive: true });
writeFileSync(new URL('index.json', out), JSON.stringify({ $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json', skills }, null, 2) + '\n');
console.log(`skills index: ${skills.map((s) => s.name).join(', ')}`);
