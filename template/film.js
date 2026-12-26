// Khala tutorial intro v6 = v5's scenes re-cut with the reference's craft (refrence/Video-47115.mp4, studied at 25 fps):
// one negative frame on hard cuts, pictures that pop in as soft white rectangles and fill, motion blur on everything that
// moves, fast zoom-in / zoom-out match cuts between the full frame and a card, side blur, a photo collage behind the head
// with depth blur, the 3x3 grid build (one cell per word, a big word over it), red flicker, a glitch strip over the eyes,
// punch-in jump cuts. Voice + music only (the user adds sound effects). 1920x1080, 30 fps, stateless seek(t).
// ===== CONFIG: set these for every new take =====
// DUR  film length in seconds (= the part of the take you use)
// NV   number of frames in assets/raw and assets/cut (scripts/matte.py prints it)
// HX,HY  where the face sits on the 1920x1080 stage (between the eyes, a little above): every camera move zooms around it
// The timeline below is a finished, approved 28.6 s intro (Hinglish, AI horror reels). Keep its machinery and set-ups;
// replace its caption table (PH), scene times and pictures with your own take's. See references/setups.md.
const DUR = 28.6, FPS = 30, NV = 857, P = 60 / 139.7, OFF = 0;
const $ = s => document.querySelector(s);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const k = (t, a, d) => cl((t - a) / d);
const lerp = (a, b, p) => a + (b - a) * p;
const eo = x => 1 - Math.pow(1 - x, 3);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const on = (t, a, b) => t >= a && t < b;
const sp = (t, a, w = 13, z = 9) => { if (t < a) return 0; const x = t - a; return 1 - Math.exp(-z * x) * Math.cos(w * x); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const pad = (n, w = 4) => String(n).padStart(w, '0');
const vf = t => Math.min(NV - 1, Math.max(0, Math.round(t * FPS)));
const RAW = f => `assets/raw/${pad(f)}.jpg`, CUT = f => `assets/cut/${pad(f)}.webp`;
const REEL = (r, f) => `assets/reels/${r}/${pad(((f % 90) + 90) % 90 + 1, 3)}.jpg`;
const THUMB = 'assets/thumb/khala.png'; // the scene-E background picture (any image of the story's subject)
const HX = 900, HY = 380; // CONFIG: the face on the stage

// ---------- helpers ----------
let pend = [], post = [];
function setImg(img, src) { if (img.dataset.s !== src) { img.dataset.s = src; img.src = src; pend.push(img.decode().catch(() => {})); } }
function el(tag, cls, parent, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (parent || $('#fx')).appendChild(e); return e; }
const all = []; const reg = e => (all.push(e), e);
const hide = e => { e.style.display = 'none'; }, show = e => { e.style.display = ''; };
function T(e, o) {
  show(e);
  e.style.transform = `translate(${o.x || 0}px,${o.y || 0}px) rotate(${o.r || 0}deg) scale(${o.s == null ? 1 : o.s})`;
  e.style.opacity = o.o == null ? 1 : o.o;
  e.style.filter = o.f || '';
}
function box(e, x, y, w, h) { Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); }
// a pop: spring scale + white flash over the item for its first frames
function pop(e, t, a, o, fl) {
  if (t < a) { hide(e); return false; }
  const p = sp(t, a, 15, 11);
  T(e, { x: o.x, y: o.y + (1 - cl(p)) * (o.dy == null ? 22 : o.dy), r: o.r || 0, s: (o.s || 1) * (0.88 + 0.12 * p) });
  if (fl) fl.style.opacity = 0.6 * Math.max(0, 1 - (t - a) / 0.1);
  return true;
}

const bg = $('#bg'), frame = $('#frame'), raw = $('#raw'), cut = $('#cut'), swap = $('#swap'), root = $('#root');
const capsL = $('#caps'), gridL = $('#grid'), grain = $('#grain'), vig = $('#vig'), warm = $('#warm'), wall = $('#wall');

// film grain
{ const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (hash(i * 0.731) - 0.5) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); grain.style.backgroundImage = `url(${c.toDataURL()})`; }

// behind the cut-out: a flat colour, or the Khala
const solid = el('div', 'full', swap);
const khWrap = el('div', 'full', swap);
const khBg = el('div', 'full', khWrap); khBg.style.background = 'radial-gradient(ellipse at 70% 40%, #4a0a0d 0%, #220406 55%, #0a0203 100%)';
const khBox = el('div', '', khWrap); khBox.style.cssText = 'position:absolute;left:880px;top:0;width:1040px;height:1080px;overflow:hidden;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 34%);';
const khImg = el('img', '', khBox); khImg.src = THUMB; khImg.style.cssText = 'position:absolute;left:-880px;top:0;width:1920px;height:1080px;object-fit:cover;transform-origin:75% 35%;filter:blur(3px) brightness(.8) saturate(1.05);';

// dark wall of blurred reel frames (the reference's dark UI backdrop)
const REELS = ['r1', 'r2', 'r3', 'r4', 'c0', 'c1', 'c2'];
for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) { const im = el('img', '', wall); im.style.left = (c * 316 - 60 + (r % 2) * 120) + 'px'; im.style.top = (r * 436 - 70) + 'px'; im.src = REEL(REELS[(r * 7 + c) % 7], 20 + r * 17 + c * 9); }

// ---------- the camera ----------
const GRADE = 'saturate(.8) contrast(1.05) sepia(.08) brightness(.98) ';
function cam(s, fx = HX, fy = HY, f = '') {
  let tx = fx * (1 - s), ty = fy * (1 - s);
  tx = cl(tx, 1920 * (1 - s), 0); ty = cl(ty, 1080 * (1 - s), 0);
  frame.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
  frame.style.borderRadius = '0px'; frame.style.boxShadow = 'none';
  frame.style.filter = GRADE + f;
}
function camCard(x, y, s, rad) {
  frame.style.transform = `translate(${x}px,${y}px) scale(${s})`;
  frame.style.borderRadius = rad / s + 'px';
  frame.style.boxShadow = '0 50px 120px rgba(0,0,0,.28), 0 8px 24px rgba(0,0,0,.18)';
  frame.style.filter = GRADE;
}
// the cut-out alone on a flat colour
function cutOn(color) {
  hide(raw); swap.style.display = 'block'; show(solid); hide(khWrap); solid.style.background = color; hide(vig);
  cut.style.filter = 'drop-shadow(0 24px 40px rgba(0,0,0,.22))';
}
const slow = (t, a, b, s0, s1) => lerp(s0, s1, eio(k(t, a, b - a)));

// ---------- grid ----------
const CW = 640, CH = 360, lines = [], cells = [];
for (let i = 1; i < 3; i++) { const v = el('div', 'ln', gridL); box(v, i * CW - 1, 0, 2, 1080); lines.push(v); const h = el('div', 'ln', gridL); box(h, 0, i * CH - 1, 1920, 2); lines.push(h); }
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const e = el('div', 'cell', gridL); box(e, c * CW, r * CH, CW, CH); cells.push(e); }
const OPEN = [[0.06, 1], [0.13, 4], [0.19, 2], [0.24, 0], [0.30, 5], [0.35, 3], [0.41, 8], [0.46, 7]];
const FLASH = [5.68, 10.76, 20.58, 28.30];          // the big transitions: lines + 3-5 cells
const BLINK = [[2.08, 6], [7.62, 0], [18.28, 8]]; // b-roll entries: one cell
function gridAt(t) {
  cells.forEach(hide); lines.forEach(hide);
  const blink = (ci, a) => { const d = t - a; if (d < 0 || d > 0.16) return; show(cells[ci]); cells[ci].style.opacity = d < 1 / 30 ? 0.95 : 0.95 * Math.exp(-(d - 1 / 30) / 0.045); };
  if (t < 0.62) { lines.forEach(l => { show(l); l.style.opacity = 1 - k(t, 0.5, 0.12); }); OPEN.forEach(([a, ci]) => blink(ci, a)); }
  FLASH.forEach((T0, n) => {
    if (!on(t, T0 - 0.14, T0 + 0.3)) return;
    lines.forEach(l => { show(l); l.style.opacity = 0.8 * (1 - k(t, T0 + 0.1, 0.15)); });
    [0, 1, 2, 3, 4, 5, 6, 7, 8].sort((a, b) => hash(T0 * 7 + a) - hash(T0 * 7 + b)).slice(0, n === 3 ? 5 : 3).forEach((ci, i) => blink(ci, T0 - 0.1 + i * 0.05));
  });
  BLINK.forEach(([a, ci]) => blink(ci, a - 0.03));
}
function accent(t) {
  for (const a of [0.56, 5.80, 20.70]) {
    const d = t - a;
    if (d >= 0 && d < 2 / 30) return 'sepia(1) saturate(5) hue-rotate(-30deg) brightness(.82) contrast(1.15)';
    if (d >= 2 / 30 && d < 3 / 30) return 'invert(1) hue-rotate(180deg)';
    if (d >= 3 / 30 && d < 4 / 30) return 'blur(10px)';
  }
  return '';
}

// ---------- captions ----------
// phrase: { a, b, x, y, al ('c'|'l'), dark, kx, ky, kal, w: [[text, t, key]] }
// small words before the key on line 1, the key big, words after under the key
const PH = [
  { a: 0.30, b: 2.08, x: 960, y: 760, w: [['Ye', 0.30], ['videos', 0.40], ['internet', 0.64], ['par', 1.04], ['kaafi', 1.18], ['viral', 1.46, 1], ['ho rahi hain', 1.82]] },
  { a: 2.08, b: 4.70, x: 640, y: 800, dark: 1, w: [['aur', 2.08], ['ek', 2.24], ['baar', 2.52], ['toh', 2.74], ['tumne', 2.88], ['apni', 3.00], ['feed', 3.26, 1], ['mein', 3.52], ['zaroor', 3.80], ['dekh', 4.04], ['liya', 4.28], ['hoga.', 4.46]] },
  { a: 4.70, b: 5.68, x: 960, y: 780, w: [['aur', 4.80], ['maze', 4.90], ['ki', 5.16], ['baat,', 5.30]] },
  { a: 5.68, b: 7.62, x: 400, y: 330, w: [['poori', 5.72], ['ki', 5.96], ['poori', 6.08], ['video', 6.38], ['AI ne', 6.74, 1], ['banayi', 7.20], ['hai.', 7.46]] },
  { a: 10.76, b: 12.18, x: 1010, y: 400, al: 'r', dark: 1, w: [['Agar', 10.80], ['tum', 11.00], ['log', 11.16], ['seedha', 11.28], ['ChatGPT', 11.56, 1], ['mein', 12.0]] },
  { a: 12.18, b: 13.14, x: 960, y: 790, w: [['video', 12.18], ['upload', 12.48], ['karke', 12.86]] },
  { a: 13.14, b: 14.52, x: 960, y: 790, w: [['bolo', 13.14], ['mujhe', 13.34], ['aisi', 13.62], ['video', 13.80], ['bana de,', 14.10]] },
  { a: 14.52, b: 15.58, x: 960, y: 860, dark: 1, w: [['toh', 14.52], ['bhai', 14.64], ['nahi', 14.84], ['banake', 15.06], ['dega,', 15.40]] },
  { a: 15.58, b: 17.04, x: 1180, y: 330, al: 'l', w: [['bahut', 15.58], ['ganda', 15.84, 1], ['output deta hai.', 16.08]] },
  { a: 17.04, b: 18.28, x: 960, y: 790, w: [['Lekin', 17.04], ['is', 17.24], ['video', 17.30], ['mein', 17.48], ['main', 17.56], ['tumhe', 17.66], ['bataunga', 17.80]] },
  { a: 18.28, b: 20.58, x: 960, y: 640, w: [['kaise', 18.28], ['tum', 18.54], ['step by step', 18.74, 1], ['ye', 19.40], ['videos', 19.62], ['bana', 19.98], ['sakte ho,', 20.12]] },
  { a: 21.62, b: 23.42, x: 960, y: 392, w: [['aur', 21.62], ['saath', 21.72], ['mein', 22.00], ['khud', 22.14], ['ki', 22.28], ['series', 22.42, 1], ['bhi', 22.72], ['start', 22.80], ['kar', 23.08], ['sakte ho.', 23.22]] },
  { a: 23.42, b: 25.26, x: 960, y: 790, w: [['Agar', 23.42], ['tum', 23.90], ['complete', 24.10], ['beginner', 24.62], ['bhi', 25.00], ['ho,', 25.16]] },
  { a: 25.26, b: 26.28, x: 960, y: 790, w: [['to', 25.26], ['bhi', 25.50], ['koi', 25.64], ['dikkat', 25.74], ['nahi,', 26.04]] },
  { a: 26.28, b: 27.36, x: 1180, y: 380, al: 'l', dark: 1, w: [['kyunki', 26.28], ['is', 26.36], ['video', 26.64], ['dekhne', 26.90], ['ke baad', 27.28]] },
  { a: 27.36, b: 28.60, x: 1180, y: 330, al: 'l', dark: 1, w: [['tumhe', 27.38], ['sab', 27.62], ['samajh', 27.76, 1], ['mein aa jayega.', 28.04]] },
];
const capEls = PH.map(p => {
  const small = el('div', 'cap', capsL), big = el('div', 'key', capsL), after = el('div', 'cap', capsL);
  let seen = false;
  const ws = p.w.map(w => { const s = el('span', '', w[2] ? big : (seen ? after : small)); if (w[2]) seen = true; s.textContent = w[0]; return s; });
  return { small, big, after, ws, hasKey: seen };
});
function captions(t) {
  PH.forEach((p, i) => {
    const E = capEls[i], els = [E.small, E.big, E.after];
    if (!on(t, p.a, p.b)) { els.forEach(hide); return; }
    els.forEach(show);
    const al = p.al || 'c', tr = al === 'c' ? 'translateX(-50%)' : al === 'r' ? 'translateX(-100%)' : 'none';
    const col = p.dark ? '#151515' : '#fff', sh = p.dark ? 'none' : '';
    let kx = p.x, ky = p.y + 54, ax = p.x, ay = p.y + (E.hasKey ? 176 : 54), ktr = tr;
    if (p.kx != null) { kx = p.kx; ky = p.ky; ktr = p.kal === 'l' ? 'none' : tr; ax = p.x; ay = p.y + 54; }
    Object.assign(E.small.style, { left: p.x + 'px', top: p.y + 'px', transform: tr });
    Object.assign(E.big.style, { left: kx + 'px', top: ky + 'px', transform: ktr });
    Object.assign(E.after.style, { left: ax + 'px', top: ay + 'px', transform: tr });
    els.forEach(e => { e.style.color = col; e.style.textShadow = sh; });
    p.w.forEach((w, j) => {
      const s = E.ws[j], q = sp(t, w[1], 18, 12);
      s.style.opacity = cl(q * 2.5);
      s.style.transform = `translateY(${(1 - cl(q)) * (w[2] ? 22 : 8)}px)`;
      s.style.filter = q < .6 ? `blur(${(1 - q / .6) * 5}px)` : '';
      if (w[2] && i === PH.length - 1) { const hl = t >= w[1] + 0.12; Object.assign(s.style, { background: hl ? '#151515' : 'transparent', color: hl ? '#fff' : '', padding: '4px 22px 12px', borderRadius: '8px' }); }
    });
  });
}

// ---------- b-roll pieces ----------
function mkWin(w, h, cls = 'win', tag) { const c = el('div', cls); c.style.width = w + 'px'; c.style.height = h + 'px'; const im = el('img', '', c); if (tag) el('div', 'tag', c, tag); const fl = el('div', 'flash', c); return reg({ c, im, fl }); }
// 0-2.08 the four reels, stacked behind the hero, then fanned open like cards in a hand
const behindL = $('#behind');
const FAN = ['r1', 'r2', 'r3', 'r4'].map((src, i) => { const W = mkWin(470, 836, 'card'); behindL.appendChild(W.c); return { W, src, i }; });
const FAN_R = [-36, -12, 12, 36], FAN_R0 = [-3, -1, 1.5, 3.5];
// 2.08 (from v1) the picture as a card on white, a phone scrolling the feed, two reels floating
const phone = reg(el('div', '')); phone.style.cssText += 'position:absolute;left:0;top:0;width:360px;height:740px;border-radius:52px;background:#0b0b0b;box-shadow:0 40px 90px rgba(0,0,0,.3);';
const scr = el('div', '', phone); scr.style.cssText = 'position:absolute;left:14px;top:14px;width:332px;height:712px;border-radius:40px;overflow:hidden;background:#000;';
const feed = [0, 1, 2, 3, 4].map(() => { const im = el('img', '', scr); im.style.cssText = 'position:absolute;left:0;width:332px;height:590px;object-fit:cover;'; return im; });
el('div', '', scr, '<div style="position:absolute;left:22px;top:26px;font:600 24px Inter">Reels</div>' +
  '<div style="position:absolute;right:16px;bottom:150px;display:flex;flex-direction:column;gap:26px;align-items:center;font:500 15px Inter">' +
  '<div style="font-size:38px;line-height:1">&#9829;</div><div style="width:34px;height:30px;border:3px solid #fff;border-radius:50% 50% 50% 8px"></div><div style="width:0;height:0;border-left:30px solid #fff;border-top:16px solid transparent;border-bottom:16px solid transparent"></div></div>' +
  '<div style="position:absolute;left:22px;bottom:96px;font:600 19px Inter">@horror.kahaniyan</div><div style="position:absolute;left:22px;bottom:66px;font:400 16px Inter;opacity:.85">Part 2 · AI se bani kahani</div>');
const thumbs = [mkWin(220, 391, 'card'), mkWin(200, 356, 'card')];
// 7.62 (from v2) Ideas / Scripting / Video generation / tak sab AI ne kiya., beside the picture as a card
const LIST = [['Ideas', 7.62], ['Scripting', 8.23], ['Video generation', 9.05]].map(([x, a]) => ({ e: reg(el('div', 'list', null, x)), a }));
const listLead = reg(el('div', 'list', null, 'tak sab')); listLead.style.fontSize = '40px'; listLead.style.color = '#8a8a86'; listLead.style.letterSpacing = '-.5px';
const listKey = reg(el('div', 'list k', null, 'AI ne kiya.'));
// 12.48 chat bubbles beside the head
const bub1 = reg(el('div', 'bub', null, '<span class="file"><img alt="">horror_reel.mp4</span>'));
const bub1img = bub1.querySelector('img');
const bub2 = reg(el('div', 'bub', null, 'Mujhe aisi video bana de'));
// 14.52 (from v1) the result card, pixelating, with a red cross
const badCard = mkWin(380, 676, 'card'); badCard.im.style.display = 'none';
const badCv = el('canvas', '', badCard.c); badCv.width = 380; badCv.height = 676; badCard.c.appendChild(badCard.fl);
const badSrc = new Image();
const badTag = reg(el('div', 'pill', null, 'Result')); const badX = reg(el('div', '', null, '&#10005;'));
badX.style.cssText += 'position:absolute;left:0;top:0;width:76px;height:76px;border-radius:50%;background:#e5161f;color:#fff;font:700 40px/76px Inter;text-align:center;box-shadow:0 10px 30px rgba(229,22,31,.5);';
// 17.04 REC frame
const rec = el('div', 'rec');
[['left', 'top'], ['right', 'top'], ['left', 'bottom'], ['right', 'bottom']].forEach(([h, v]) => { const i = el('i', '', rec); i.style[h] = '56px'; i.style[v] = '56px'; i.style['border-' + v + '-width'] = '4px'; i.style['border-' + h + '-width'] = '4px'; });
const recTc = el('div', 'tc', rec), recRc = el('div', 'rc', rec, '<span></span>REC');
// 18.28 steps as notes around the picture
const NOTES = [['1', 'Idea', 190, 170], ['2', 'Script', 1420, 200], ['3', 'Voice', 240, 330], ['4', 'Scenes', 1450, 370], ['5', 'Edit', 200, 490]].map(([n, s, x, y], i) => ({ e: reg(el('div', 'note', null, `<b>${n}</b>${s}`)), x, y, a: 18.74 + i * 0.22 }));
// 20.58 neon
const neon1 = reg(el('div', 'neon')), neon2 = reg(el('div', 'neon'));
// 21.62 the series on white (middle card last so it sits in front)
const S13 = [[575, 175, -6, 'c0', 'Part 1', 21.63], [1045, 175, 6, 'c2', 'Part 3', 21.76], [810, 150, 0, 'c1', 'Part 2', 21.89]].map(([x, y, r, src, tag, a]) => ({ W: mkWin(300, 533, 'card', tag), x, y, r, src, a }));


// ---------- v6 craft ----------
// motion blur: SVG directional blurs, picked from how far a thing moved since the last frame
const MB_LV = [2, 4, 7, 11, 16, 24, 34];
{ const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), defs = document.createElementNS(ns, 'defs');
  svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute'; svg.appendChild(defs);
  MB_LV.forEach(v => ['x', 'y'].forEach(ax => { const f = document.createElementNS(ns, 'filter'); f.id = `mb${ax}${v}`;
    f.setAttribute('x', '-60%'); f.setAttribute('y', '-60%'); f.setAttribute('width', '220%'); f.setAttribute('height', '220%');
    f.setAttribute('color-interpolation-filters', 'sRGB');
    const g = document.createElementNS(ns, 'feGaussianBlur'); g.setAttribute('stdDeviation', ax === 'x' ? `${v} 0` : `0 ${v}`); f.appendChild(g); defs.appendChild(f); }));
  document.body.appendChild(svg); }
function mbF(dx, dy, extra = 0) {
  const m = (Math.hypot(dx, dy) + extra) * 0.42; if (m < 1.5) return '';
  const v = MB_LV.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a);
  return `url(#mb${Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'}${v})`;
}
// place an element by a pose function of time, blurred along its motion over the last frame
function mv(e, f, t, ex = '') {
  const a = f(t); if (!a) { hide(e); return null; }
  const b = f(t - 1 / 30);
  const m = b ? mbF(a.x - b.x, a.y - b.y, Math.abs((a.r || 0) - (b.r || 0)) * 7 + Math.abs((a.s ?? 1) - (b.s ?? 1)) * 420) : '';
  T(e, { ...a, f: [ex, a.f || '', m].filter(Boolean).join(' ') });
  return a;
}
// fly in from an offset, settling in d seconds
const fly = (a, d, o, ox, oy) => t => { if (t < a) return null; const p = eo(k(t, a, d)); return { x: o.x + ox * (1 - p), y: o.y + oy * (1 - p), r: (o.r || 0) * (0.4 + 0.6 * p), s: (o.s || 1) * (0.92 + 0.08 * p), f: o.f }; };
// the reference's pop-in: two frames of a soft white rectangle, then the picture shows through
function wfl(W, t, a) { const d = t - a; if (d < 0) return ''; W.fl.style.opacity = d < 2 / 30 ? 1 : Math.exp(-(d - 2 / 30) / 0.05); return d < 2 / 30 ? 'blur(3px)' : ''; }

// the camera, as one transform so framings can be zoomed between
function camT(tx, ty, s, rad = 0, f = '') {
  frame.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
  frame.style.borderRadius = rad > 0.5 ? rad / s + 'px' : '0px';
  frame.style.boxShadow = rad > 0.5 ? '0 50px 120px rgba(0,0,0,.28), 0 8px 24px rgba(0,0,0,.18)' : 'none';
  frame.style.filter = GRADE + f;
}
const fullT = (s, fx = HX, fy = HY) => [cl(fx * (1 - s), 1920 * (1 - s), 0), cl(fy * (1 - s), 1080 * (1 - s), 0), s];
// a fast zoom between two framings [tx, ty, s], blurred by its speed; radA/radB are the card corners
function zoomT(t, a, d, A, B, radA = 0, radB = 0) {
  const at = u => { const p = eio(k(u, a, d)); return [lerp(A[0], B[0], p), lerp(A[1], B[1], p), lerp(A[2], B[2], p), p]; };
  const n = at(t), o = at(t - 1 / 30);
  const v = Math.abs(n[2] - o[2]) * 90 + Math.hypot(n[0] - o[0], n[1] - o[1]) * 0.04;
  camT(n[0], n[1], n[2], lerp(radA, radB, n[3]), v > 0.6 ? `blur(${Math.min(14, v).toFixed(1)}px)` : '');
  return n[3];
}
const edge = $('#edge'), slice = $('#slice'), sliceImg = slice.querySelector('img'), pshadow = $('#pshadow');

// 12.18 the collage: reels behind the head, near ones sharp, far ones soft
const COL = [[150, 110, 300, 533, -5, 0, 'r1', 12.20, -260, 0], [1470, 90, 280, 498, 6, 0, 'r3', 12.30, 260, 0], [560, 40, 190, 338, 3, 4, 'c0', 12.42, 0, -200],
  [1240, 560, 230, 409, -4, 2, 'r2', 12.54, 220, 120], [300, 640, 220, 391, 4, 5, 'c1', 12.66, -220, 120], [1660, 620, 200, 356, -7, 7, 'r4', 12.78, 220, 0]]
  .map(([x, y, w, h, r, bl, src, a, ox, oy]) => { const W = mkWin(w, h, 'card ph'); behindL.appendChild(W.c); return { W, x, y, r, bl, src, a, ox, oy }; });
// 15.58 the bad outputs, dark red, behind the head on the red
const redL = el('div', 'full', swap);
const RED = [[110, 120, 280, 498, -5, 'r2', 15.64, -240], [560, 640, 220, 391, 4, 'r4', 15.76, -200], [1560, 650, 240, 427, 6, 'c2', 15.88, 240]]
  .map(([x, y, w, h, r, src, a, ox]) => { const W = mkWin(w, h, 'card'); redL.appendChild(W.c); return { W, x, y, r, src, a, ox }; });
const DUO = 'grayscale(1) contrast(1.35) brightness(.62) sepia(1) saturate(7) hue-rotate(-38deg)';
// 21.62 the grid build: one cell per word on the dark wall, then "series" over it
const GB = ['c0', 'r1', 'c1', 'r3', 'c2', 'r2'].map((src, i) => { const W = mkWin(628, 348, 'win'); el('div', 'gtag', W.c, `Part ${i + 1}`); W.c.appendChild(W.fl); return { W, src, i, a: 21.62 + i * 0.13 }; });

// hard cuts: one negative frame (and on some a blur frame); punch-ins: one blur frame
const NEG = [[13.14, 0], [17.04, 0], [23.42, 1], [26.28, 0]];
const BLURF = [6.74, 16.08, 25.26];
function rootFx(t) {
  const a = accent(t); if (a) return a;
  for (const [c, b] of NEG) { const d = t - c; if (d >= 0 && d < 1 / 30) return 'invert(1)'; if (b && d >= 1 / 30 && d < 2 / 30) return 'blur(8px) brightness(1.08)'; }
  for (const c of BLURF) { const d = t - c; if (d >= 0 && d < 1 / 30) return 'blur(9px)'; }
  return '';
}

// C's phone + floating reels; `out` (0..1) slides them off to the right as the card zooms back in
function feedBits(t, F, out = 0) {
  const X = 1100 * eio(out);
    mv(phone, fly(2.12, 0.26, { x: 1300 + X, y: 110 }, 640, 0), t);
    const n = Math.max(0, Math.floor((t - 2.2) / 0.62)), q = t < 2.2 ? 0 : eio(cl(((t - 2.2) % 0.62) / 0.28));
    feed.forEach((im, i) => {
      const idx = n + i - 1; if (idx < 0) { hide(im); return; }
      show(im); setImg(im, REEL(['r1', 'r2', 'r3', 'r4'][idx % 4], F + idx * 11));
      im.style.top = ((i - 1) * 600 - q * 600) + 'px';
      im.style.filter = q > 0.05 && q < 0.95 ? 'url(#mby11)' : '';
    });
    [[thumbs[0], 2.5, { x: 1690 + X, y: 610, r: 8, s: 0.9, f: 'blur(3px)' }, 340, 60, 'r3', 0], [thumbs[1], 2.7, { x: 1040 + X, y: 60 - 400 * eio(out), r: -7, s: 0.85, f: 'blur(1.5px)' }, 0, -300, 'r2', 30]].forEach(([W, a, o, ox, oy, src, off]) => {
      const ex = wfl(W, t, a); if (mv(W.c, fly(a, 0.2, o, ox, oy), t, ex)) setImg(W.im, REEL(src, F + off));
    });
}

// ---------- the timeline ----------
function draw(t) {
  const F = vf(t);
  // one-frame effects (negative, black, flicker) are timed on the output frame, not on t: the renderer blends
  // two sub-frames per frame, and an effect that covers only one of them turns into a grey half-blend
  const tq = Math.round(t * FPS) / FPS + 1e-4;
  bg.style.background = '#f3f2ef'; wall.style.display = 'none';
  setImg(raw, RAW(F)); setImg(cut, CUT(F));
  show(raw); show(cut); swap.style.display = 'none'; show(vig); show(warm); show(frame);
  raw.style.filter = 'blur(9px) brightness(.95)'; cut.style.filter = '';
  all.forEach(e => hide(e.c || e));
  rec.style.display = 'none'; hide(redL); edge.style.display = 'none'; slice.style.display = 'none'; pshadow.style.display = 'none';
  frame.style.clipPath = 'none';
  $('#barT').style.height = $('#barB').style.height = '0px';
  grain.style.backgroundPosition = `${Math.floor(hash(F) * 256)}px ${Math.floor(hash(F + 99) * 256)}px`;
  const darkWall = (a, b) => { wall.style.display = 'block'; wall.style.transform = `scale(${lerp(1.0, 1.05, k(t, a, b - a))})`; hide(frame); };

  if (tq < 2.08) { // A (scenes switch on whole frames too, so hard cuts stay hard) — pan + zoom-out under blinking cells; the four reels wait behind the hero, then fan open
    if (t < 0.62) { const p = eo(k(t, 0, 0.6)); cam(lerp(1.36, 1.02, p), lerp(1260, HX, p), lerp(290, HY, p), `blur(${7 * (1 - k(t, 0, 0.4))}px)`); }
    else cam(slow(t, 0.62, 2.08, 1.02, 1.06));
    FAN.forEach(o => {
      mv(o.W.c, u => { const q = sp(u, 0.66 + o.i * 0.045, 10, 8), rise = eo(k(u, 0.56, 0.3)), drift = 1 + 0.04 * k(u, 1.2, 0.9);
        return { x: HX - 235, y: 250 - 150 * rise, r: lerp(FAN_R0[o.i], FAN_R[o.i] * drift, q), s: 0.94 + 0.06 * cl(q) }; }, t);
      setImg(o.W.im, REEL(o.src, F + o.i * 17));
      o.W.fl.style.opacity = 0;
    });
  } else if (tq < 4.70) { // C — (v1) zoom out: the picture shrinks to a card on white, the phone slides in and scrolls the feed
    if (t < 2.32) zoomT(t, 2.08, 0.24, fullT(1.06), [110, 230, 0.54], 0, 16);
    else camT(110, lerp(230, 210, eio(k(t, 2.32, 2.38))), lerp(0.54, 0.52, eio(k(t, 2.32, 2.38))), 16);
    hide(vig);
    feedBits(t, F);
  } else if (tq < 5.68) { // D — zoom in: the card grows back to the full frame (match cut), letterbox
    if (t < 4.90) zoomT(t, 4.70, 0.2, [110, 210, 0.52], fullT(1.04), 16, 0);
    if (t < 4.90) feedBits(t, F, k(t, 4.70, 0.16));
    else cam(slow(t, 4.90, 5.68, 1.04, 1.09));
    $('#barT').style.height = $('#barB').style.height = 120 * eo(k(t, 4.82, 0.18)) + 'px';
  } else if (tq < 7.62) { // E — the room becomes the Khala's; punch in on "AI ne" with a glitch strip over the eyes
    hide(raw); swap.style.display = 'block'; hide(solid); show(khWrap);
    khImg.style.transform = `scale(${1.06 + 0.05 * k(t, 5.68, 1.94)}) translateX(${-14 * k(t, 5.68, 1.94)}px)`;
    if (t < 6.74) cam(slow(t, 5.68, 6.74, 1.02, 1.05)); else cam(slow(t, 6.74, 7.62, 1.17, 1.2), HX, HY + 30);
    if (on(t, 6.74, 7.28) && hash(F * 3.1) > 0.18) {
      slice.style.display = 'block';
      const sx = 820 + Math.round((hash(F) - 0.5) * 50), sy = 396 + Math.round((hash(F + 7) - 0.5) * 16), sh = Math.round((hash(F + 3) - 0.5) * 70);
      box(slice, sx, sy, 300 + Math.round(hash(F + 5) * 60), 58);
      setImg(sliceImg, RAW(F)); sliceImg.style.left = (-sx + sh) + 'px'; sliceImg.style.top = (-sy) + 'px';
      sliceImg.style.filter = 'grayscale(.5) sepia(.6) hue-rotate(140deg) saturate(1.8) brightness(.95) contrast(1.1)';
    }
  } else if (tq < 10.76) { // F — (v2) zoom out to the card on white; the list builds on the left
    const B = [745, 270, 0.555];
    if (t < 7.86) zoomT(t, 7.62, 0.24, fullT(1.2, HX, HY + 30), B, 0, 20);
    else camT(745, 270 - 22 * eio(k(t, 7.86, 2.9)), 0.555 + 0.012 * k(t, 7.86, 2.9), 20);
    hide(vig);
    LIST.forEach((o, i) => mv(o.e, u => { if (u < o.a) return null; const q = eo(k(u, o.a, 0.2)); return { x: 120 - 90 * (1 - q), y: 290 + i * 96, o: cl(q * 2) }; }, t));
    mv(listLead, u => { if (u < 9.59) return null; const q = eo(k(u, 9.59, 0.2)); return { x: 122 - 70 * (1 - q), y: 610, o: cl(q * 2) }; }, t);
    mv(listKey, u => { if (u < 9.93) return null; const q = eo(k(u, 9.93, 0.22)); return { x: 114 - 120 * (1 - q), y: 662, o: cl(q * 2) }; }, t);
  } else if (tq < 12.18) { // G — a tall card on white grows in fast, the words push in from its left (the reference's name card)
    const sAt = u => 0.30 + 0.17 * eo(k(u, 10.76, 0.35)) + 0.03 * k(u, 11.11, 1.07);
    const s = sAt(t), ds = Math.abs(s - sAt(t - 1 / 30)) * 90, cx = 1250, tx = cx - 960 * s, ty = 540 * (1 - s);
    camT(tx, ty, s, 0, ds > 0.6 ? `blur(${Math.min(12, ds).toFixed(1)}px)` : '');
    frame.style.clipPath = `inset(0px 580px 0px 580px round ${(18 / s).toFixed(1)}px)`;
    pshadow.style.display = 'block'; box(pshadow, cx - 380 * s, ty, 760 * s, 1080 * s); pshadow.style.borderRadius = '18px';
    hide(vig);
  } else if (tq < 13.14) { // H1 — zoom in to the full frame (match cut), the reels land around the head
    if (t < 12.38) {
      const p = zoomT(t, 12.18, 0.2, [1250 - 960 * 0.5, 270, 0.5], fullT(1.03), 0, 0);
      frame.style.clipPath = `inset(0px ${(580 * (1 - p)).toFixed(1)}px 0px ${(580 * (1 - p)).toFixed(1)}px round ${(36 * (1 - p)).toFixed(1)}px)`;
    } else cam(slow(t, 12.38, 13.14, 1.03, 1.06));
    COL.forEach(o => { const ex = wfl(o.W, t, o.a); if (mv(o.W.c, fly(o.a, 0.2, { x: o.x, y: o.y, r: o.r, f: o.bl ? `blur(${o.bl}px)` : '' }, o.ox, o.oy), t, ex)) setImg(o.W.im, REEL(o.src, F + Math.round(o.a * 30))); });
  } else if (tq < 14.52) { // H2 — punch in, the ask as chat bubbles beside the head
    cam(slow(t, 13.14, 14.52, 1.14, 1.19), HX, HY + 20);
    setImg(bub1img, REEL('r2', 40));
    mv(bub1, u => { if (u < 13.2) return null; const q = eo(k(u, 13.2, 0.2)); return { x: 1210 + 220 * (1 - q), y: 300, s: 0.9 + 0.1 * q, o: cl(q * 3) }; }, t);
    mv(bub2, u => { if (u < 13.62) return null; const q = eo(k(u, 13.62, 0.2)); return { x: 1210 + 220 * (1 - q), y: 450, s: 0.9 + 0.1 * q, o: cl(q * 3) }; }, t);
  } else if (tq < 15.58) { // I — (v1) the result card pops in white and pixelates; the cross lands, the page flickers red
    hide(frame);
    const red = tq >= 15.06 && !(on(tq, 15.06 + 2 / 30, 15.06 + 3 / 30) || on(tq, 15.06 + 5 / 30, 15.06 + 6 / 30));
    if (red) bg.style.background = '#c4001a';
    const ex = wfl(badCard, t, 14.52);
    mv(badCard.c, u => { if (u < 14.52) return null; const q = eo(k(u, 14.52, 0.22)); return { x: 770, y: 150 + 40 * (1 - q), s: 0.86 + 0.14 * q }; }, t, [ex, t >= 15.06 ? DUO : ''].join(' '));
    const src = REEL('r2', F); if (badSrc.dataset.s !== src) { badSrc.dataset.s = src; badSrc.src = src; pend.push(badSrc.decode().catch(() => {})); }
    const px = Math.round(lerp(10, 34, k(t, 14.6, 0.9)));
    post.push(() => { const c = badCv.getContext('2d'), w = Math.ceil(380 / px), h = Math.ceil(676 / px); c.imageSmoothingEnabled = false; c.filter = 'saturate(.4) contrast(1.2)'; c.drawImage(badSrc, 0, 0, w, h); c.filter = 'none'; c.drawImage(badCv, 0, 0, w, h, 0, 0, 380, 676); });
    mv(badTag, u => { if (u < 14.7) return null; const q = eo(k(u, 14.7, 0.18)); return { x: 790, y: 104 - 120 * (1 - q), o: cl(q * 2) }; }, t);
    if (t >= 15.06) { const q = sp(t, 15.06, 15, 8); T(badX, { x: 1110, y: 120, s: q, r: (1 - q) * -40 });
      badX.style.background = red ? '#fff' : '#e5161f'; badX.style.color = red ? '#c4001a' : '#fff'; }
  } else if (tq < 17.04) { // J — cut out on red (one black frame first), the bad outputs dark red behind the head; punch in at "output"
    cutOn(tq < 15.58 + 1 / 30 ? '#050505' : '#c4001a');
    if (t < 16.08) cam(slow(t, 15.58, 16.08, 1.12, 1.14), HX, HY + 40); else cam(slow(t, 16.08, 17.04, 1.22, 1.25), HX, HY + 60);
    show(redL);
    RED.forEach(o => { const ex = wfl(o.W, t, o.a); if (mv(o.W.c, fly(o.a, 0.2, { x: o.x, y: o.y, r: o.r }, o.ox, 0), t, [ex, DUO].join(' '))) setImg(o.W.im, REEL(o.src, F)); });
  } else if (tq < 18.28) { // K — REC frame: "main tumhe bataunga"
    cam(slow(t, 17.04, 18.28, 1.06, 1.1));
    rec.style.display = 'block';
    const e = t - 17.04, fr = Math.floor((e % 1) * 30);
    recTc.textContent = `00:00:0${Math.floor(e)}:${String(fr).padStart(2, '0')}`;
    recRc.firstChild.style.opacity = (Math.floor(e * 2) % 2 === 0) ? 1 : 0.25;
  } else if (tq < 20.58) { // L — zoom out to the picture as a card on the dark wall; the steps fly in as notes
    darkWall(18.28, 20.58); show(frame);
    if (t < 18.5) zoomT(t, 18.28, 0.22, fullT(1.1), [557, 110, 0.42], 0, 16);
    else camT(557, 110 - 10 * k(t, 18.5, 2.08), 0.42 + 0.01 * k(t, 18.5, 2.08), 16);
    NOTES.forEach((o, i) => mv(o.e, fly(o.a, 0.2, { x: o.x, y: o.y }, o.x < 900 ? -320 : 320, 0), t));
  } else if (tq < 21.62) { // M — neon over a soft face, flickering on
    cam(slow(t, 20.58, 21.62, 1.08, 1.12), HX, HY, 'blur(14px) brightness(.78)');
    neon1.textContent = t >= 20.92 ? 'WOH BHI BILKUL' : 'WOH BHI'; neon1.style.fontSize = '150px';
    const fk = (a) => { const n = Math.floor((tq - a) * 30); return [1, 0.15, 1, 0.35, 1][n] ?? 1; };
    T(neon1, { y: 290, o: fk(20.6) }); neon1.style.left = '50%'; neon1.style.marginLeft = (-neon1.offsetWidth / 2) + 'px';
    if (t >= 21.28) { neon2.textContent = 'FREE.'; neon2.style.fontSize = '330px'; const q2 = sp(t, 21.28, 16, 11); T(neon2, { y: 450, o: fk(21.28), s: 1.1 - 0.1 * q2 }); neon2.style.left = '50%'; neon2.style.marginLeft = (-neon2.offsetWidth / 2) + 'px'; }
  } else if (tq < 23.42) { // N — the grid build on the dark wall: a cell per word, then "series" over it
    darkWall(21.62, 23.42);
    const dim = k(t, 22.42, 0.15);
    GB.forEach(o => { const ex = wfl(o.W, t, o.a), c = o.i % 3, r = Math.floor(o.i / 3);
      if (mv(o.W.c, u => u < o.a ? null : { x: c * 640 + 6, y: r * 360 + 6, s: 0.96 + 0.04 * eo(k(u, o.a, 0.15)) }, t, [ex, dim > 0 ? `brightness(${lerp(1, 0.4, dim).toFixed(2)}) blur(${(2 * dim).toFixed(1)}px)` : ''].join(' ')))
        setImg(o.W.im, REEL(o.src, F + o.i * 13)); });
  } else if (tq < 26.28) { // O — the rest: just the face, one punch-in jump cut
    if (t < 25.26) cam(slow(t, 23.42, 25.26, 1.12, 1.16), HX, HY + 10); else cam(slow(t, 25.26, 26.28, 1.3, 1.34), HX, HY + 40);
  } else { // P — cut out on white, slow pull back, "samajh" beside the head
    cutOn('#f4f3f0'); cam(slow(t, 26.28, 28.6, 1.16, 1.04), HX, HY + 40);
  }
  captions(t);
  gridAt(t);
  root.style.filter = rootFx(tq);
}

// ---------- sound cues ----------
// none: the user adds their own sound effects (2026-12-26). Only voice + music in the mix.
const cues = [];

// ---------- FILM ----------
let readyResolve; const ready = new Promise(r => readyResolve = r);
window.FILM = {
  ready, duration: DUR, cues, P, OFF, beat: g => OFF + g * P,
  async seek(t) {
    pend = []; post = [];
    draw(t);
    await Promise.all(pend);
    post.forEach(f => f());
  },
};
document.fonts.ready.then(() => FILM.seek(0)).then(() => readyResolve());
