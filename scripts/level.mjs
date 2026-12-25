// Turns the real contribution calendar into a side-scrolling level.
// Usage: GITHUB_TOKEN=... node scripts/level.mjs <login>
import { writeFileSync } from 'node:fs';
import { C, COIN, frame, rect, runner, sprite, stars, svg, text } from './pixel.mjs';

const login = process.argv[2] || process.env.GITHUB_REPOSITORY_OWNER;
const token = process.env.GITHUB_TOKEN;
if (!login || !token) throw new Error('need a login argument and GITHUB_TOKEN');

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `bearer ${token}`, 'content-type': 'application/json' },
  body: JSON.stringify({
    query: `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
      totalContributions weeks{contributionDays{date contributionCount}}}}}}`,
    variables: { login },
  }),
});
const json = await res.json();
const cal = json.data?.user?.contributionsCollection.contributionCalendar;
if (!cal) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(json.errors || json)}`);

const weeks = cal.weeks.map((w) => ({
  date: w.contributionDays[0].date,
  n: w.contributionDays.reduce((s, d) => s + d.contributionCount, 0),
}));
const days = cal.weeks.flatMap((w) => w.contributionDays);
let streak = 0, best = 0;
for (const d of days) best = Math.max(best, (streak = d.contributionCount ? streak + 1 : 0));
const top = Math.max(1, ...weeks.map((w) => w.n));

const W = 900, H = 330, S = 16, X0 = Math.round((W - weeks.length * S) / 2), GROUND = 276;
const height = (n) => (n ? Math.max(1, Math.round(Math.sqrt(n / top) * 8)) * 18 : 0);
const topY = weeks.map((w) => GROUND - height(w.n));

// Terrain
let world = '';
weeks.forEach((w, i) => {
  const x = X0 + i * S, y = topY[i], q = w.n / top;
  if (w.n) {
    const cap = q > 0.6 ? C.gold : q > 0.25 ? C.pink : q > 0.1 ? C.blue : C.sky;
    world += rect(x, y, S, GROUND - y, '#12295f') + rect(x, y, S, 5, cap);
    for (let by = y + 12; by < GROUND; by += 12) world += rect(x + (by / 12 % 2 ? 3 : 9), by, 4, 3, C.line);
  }
});
world += rect(0, GROUND, W, H - GROUND, '#0b1a3f') + rect(0, GROUND, W, 4, C.line);

// Month labels
const M = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
let last = -9;
weeks.forEach((w, i) => {
  const m = +w.date.slice(5, 7) - 1;
  if (i && m !== +weeks[i - 1].date.slice(5, 7) - 1 && i - last > 2 && i < weeks.length - 2) {
    world += text(M[m], X0 + i * S, GROUND + 16, 2, C.mute);
    last = i;
  }
});

// Runner: one hop per column, higher when the terrain steps up.
const SPAN = 88, K = 3; // % of the loop spent running, sprite scale
const at = (i) => +((i / (weeks.length - 1)) * SPAN).toFixed(2);
const HX = -10, HY = -14 * K;
let kf = '';
weeks.forEach((_, i) => {
  kf += `${at(i)}%{transform:translate(${X0 + i * S + HX}px,${topY[i] + HY}px)}`;
  const n = topY[i + 1];
  if (n !== undefined && n !== topY[i]) {
    const y = Math.min(n, topY[i]) - 12 + HY;
    kf += `${((at(i) + at(i + 1)) / 2).toFixed(2)}%{transform:translate(${X0 + (i + 0.5) * S + HX}px,${y}px)}`;
  }
});
const end = weeks.length - 1;
kf += `100%{transform:translate(${X0 + end * S + HX}px,${topY[end] + HY}px)}`;

// One coin above every active week, collected as the runner gets there.
let coins = '', coinCss = '';
weeks.forEach((w, i) => {
  if (!w.n) return;
  coins += `<g class="c${i}">${sprite(COIN, X0 + i * S + 3, topY[i] - 16, 2)}</g>`;
  coinCss += `.c${i}{animation:c${i} 24s step-end infinite}@keyframes c${i}{0%{opacity:1}${at(i) || 0.01}%{opacity:0}98%{opacity:1}}`;
});

const stat = (label, value, x, col) => text(label, x, 24, 2, C.mute) + text(String(value), x, 46, 3, col);
const active = weeks.filter((w) => w.n).length;
const body =
  rect(0, 0, W, H, C.bg) + stars(W, 200, 60) + world + coins +
  `<g class="run">${runner(0, 0, K)}</g>` +
  stat('CONTRIBUTIONS', cal.totalContributions, 30, C.gold) +
  stat('BEST WEEK', top, 270, C.pink) +
  stat('LONGEST STREAK', `${best} DAY${best === 1 ? '' : 'S'}`, 450, C.sky) +
  stat('ACTIVE WEEKS', `${active}/${weeks.length}`, 700, C.green) +
  frame(W, H);
const style =
  `.run{transform:translate(${X0 + end * S + HX}px,${topY[end] + HY}px);animation:run 24s linear infinite}` +
  `@keyframes run{${kf}}${coinCss}`;
const label = `${login}'s last year on GitHub drawn as a platformer level: ${cal.totalContributions} contributions, ` +
  `best week ${top}, longest streak ${best} days, ${active} of ${weeks.length} weeks active.`;
writeFileSync(new URL('../assets/level.svg', import.meta.url), svg(W, H, label, body, style));
console.log(label);
