// Tiny pixel-art toolkit: a hand-drawn 5x7 font and sprites, emitted as SVG paths.
// Everything is a path because GitHub does not load web fonts or images inside an SVG.
export const C = {
  bg: '#050c21', bg2: '#07122e', panel: '#0b1a3f', line: '#1d3a78', blue: '#2f7bff',
  sky: '#6db8ff', pink: '#ff3df2', gold: '#ffc93c', green: '#4be37a', red: '#ff4d5e',
  white: '#f2f6ff', mute: '#9db4e0', ink: '#02040c',
};

const G = {
  A: '0E11111F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E',
  E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101711110F', H: '1111111F111111',
  I: '0E04040404040E', J: '0702020202120C', K: '11121418141211', L: '1010101010101F',
  M: '111B1515111111', N: '11111915131111', O: '0E11111111110E', P: '1E11111E101010',
  Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404',
  U: '1111111111110E', V: '11111111110A04', W: '11111115151B11', X: '11110A040A1111',
  Y: '11110A04040404', Z: '1F01020408101F',
  0: '0E11131519110E', 1: '040C040404040E', 2: '0E11010608101F', 3: '1F02040201110E',
  4: '02060A121F0202', 5: '1F101E0101110E', 6: '0608101E11110E', 7: '1F010204080808',
  8: '0E11110E11110E', 9: '0E11110F01020C',
  '.': '00000000000C0C', ',': '000000000C0408', '!': '04040404040004', '?': '0E110106040004',
  "'": '04040800000000', ':': '000C0C000C0C00', '-': '0000001F000000', '+': '0004041F040400',
  '/': '01010204081010', '&': '0C12140815120D', '>': '10080402040810', '<': '01020408040201',
  '_': '0000000000001F', '(': '02040808080402', ')': '08040202020408', '=': '00001F001F0000',
};

const run = (x, y, w, h) => `M${x} ${y}h${w}v${h}h-${w}z`;

export const width = (s, k) => (s.length * 6 - 1) * k;

export function text(s, x, y, k, fill, extra = '') {
  let d = '';
  [...s.toUpperCase()].forEach((ch, i) => {
    if (ch === ' ') return;
    const g = G[ch];
    if (!g) throw new Error(`no glyph for "${ch}" in "${s}"`);
    for (let r = 0; r < 7; r++) {
      const b = parseInt(g.slice(r * 2, r * 2 + 2), 16);
      for (let c = 0; c < 5; c++) {
        if (!(b & (16 >> c))) continue;
        let n = 1;
        while (c + n < 5 && b & (16 >> (c + n))) n++;
        d += run(x + (i * 6 + c) * k, y + r * k, n * k, k);
        c += n;
      }
    }
  });
  return `<path fill="${fill}" d="${d}" ${extra}/>`;
}
export const center = (s, cx, y, k, fill, extra) =>
  text(s, Math.round(cx - width(s, k) / 2), y, k, fill, extra);

export const rect = (x, y, w, h, fill, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;

const PAL = {
  k: C.ink, w: C.white, b: C.blue, s: C.sky, p: C.pink, g: C.gold, n: C.green, r: C.red,
  d: '#16306b', m: '#7d1c8f', f: '#e8b48f', h: '#2a1c3d', y: C.mute, o: '#a86a12',
};

export function sprite(rows, x, y, k) {
  const by = {};
  rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.') continue;
      let n = 1;
      while (row[c + n] === ch) n++;
      by[ch] = (by[ch] || '') + run(x + c * k, y + r * k, n * k, k);
      c += n - 1;
    }
  });
  return Object.entries(by).map(([ch, d]) => `<path fill="${PAL[ch]}" d="${d}"/>`).join('');
}

// Our hero: a hooded coder with a visor, headphones and a scarf. Two run frames.
const BODY = [
  '....hhhhh...',
  '...hhhhhhh..',
  '..phhfffff..',
  '..phhsssss..',
  '..phhfffff..',
  '...hhffff...',
  'ppppppppp...',
  'pp.bbbbbb...',
  '..bbbwbbbf..',
  '..fbbbbbb...',
  '...bbbbbb...',
];
export const HERO = [
  [...BODY, '...dd.ddd...', '..dd....dd..', '.ww......ww.'],
  [...BODY, '....dddd....', '....dddd....', '....wwww....'],
];

export const COIN = ['.ggg.', 'ggwgg', 'ggwgg', 'gwggg', '.ooo.'];

// Two-frame sprite, flipped by the .fa / .fb classes in css().
export const runner = (x, y, k) =>
  `<g class="fa">${sprite(HERO[0], x, y, k)}</g><g class="fb">${sprite(HERO[1], x, y, k)}</g>`;

export const css = (more = '') => `<style>
.fa{animation:fa .36s step-end infinite}.fb{opacity:0;animation:fb .36s step-end infinite}
@keyframes fa{0%{opacity:1}50%{opacity:0}}@keyframes fb{0%{opacity:0}50%{opacity:1}}
.blink{animation:blink 1.1s step-end infinite}@keyframes blink{0%{opacity:1}60%{opacity:.15}}
${more}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>`;

let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export function stars(w, h, n) {
  let a = '', b = '';
  for (let i = 0; i < n; i++) {
    const p = run(Math.floor(rnd() * w / 3) * 3, Math.floor(rnd() * h / 3) * 3, 3, 3);
    if (i % 3) a += p; else b += p;
  }
  return `<path fill="${C.line}" d="${a}"/><path class="blink" fill="${C.sky}" d="${b}"/>`;
}

export const svg = (w, h, label, body, style = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ` +
  `role="img" aria-label="${label.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" shape-rendering="crispEdges">` +
  `<title>${label.replace(/&/g, '&amp;')}</title>${css(style)}${body}</svg>\n`;

export const frame = (w, h, stroke = C.line) =>
  `<path fill="none" stroke="${stroke}" stroke-width="6" d="M3 3H${w - 3}V${h - 3}H3z"/>` +
  `<path fill="${C.blue}" d="${run(0, 0, 18, 6)}${run(0, 0, 6, 18)}${run(w - 18, h - 6, 18, 6)}${run(w - 6, h - 18, 6, 18)}"/>` +
  `<path fill="${C.pink}" d="${run(w - 18, 0, 18, 6)}${run(w - 6, 0, 6, 18)}${run(0, h - 6, 18, 6)}${run(0, h - 18, 6, 18)}"/>`;
