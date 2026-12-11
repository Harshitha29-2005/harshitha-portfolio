(() => {
const C = CONFIG, SW = 1280, SH = 800, N = 7;
const RED = '#7c3aed', GLOW = C.accent || '#a855f7';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const FONT = 'Inter, Helvetica, Arial, sans-serif';

/* ================= SCREEN (2D canvas -> texture) ================= */
const sc = document.createElement('canvas'); sc.width = SW; sc.height = SH;
const g = sc.getContext('2d');
const imgs = {};
function load(key, src) {
  if (!src) return;
  const im = new Image();
  im.onload = () => { try { const t = document.createElement('canvas').getContext('2d'); t.drawImage(im, 0, 0, 1, 1); t.getImageData(0, 0, 1, 1); imgs[key] = im; } catch (e) { console.warn('Image blocked, run via a local server:', src); } };
  im.src = src;
}
load('portrait', C.portrait);
C.projects.forEach((p, i) => load('p' + i, p.img));
C.certificates.forEach((c, i) => load('c' + i, c.thumb));

function txt(t, x, y, o = {}) {
  g.font = `${o.w || 500} ${o.size || 20}px ${FONT}`; g.fillStyle = o.col || '#fff';
  g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
  if ('letterSpacing' in g) g.letterSpacing = (o.ls || 0) + 'px';
  g.fillText(t, x, y);
}
function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function wrap(t, x, y, mw, lh, o) {
  g.font = `${o.w || 500} ${o.size}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = '0px';
  let line = '';
  for (const word of t.split(' ')) {
    const test = line + word + ' ';
    if (g.measureText(test).width > mw && line) { txt(line, x, y, o); line = word + ' '; y += lh; } else line = test;
  }
  txt(line, x, y, o); return y + lh;
}
function cover(im, x, y, w, h, r = 14) {
  const k = Math.max(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k;
  g.save(); rr(x, y, w, h, r); g.clip(); g.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); g.restore();
}
function face(x, y, w, h, r) { if (window.Greeting) Greeting.draw(g, imgs.portrait, x, y, w, h, r); else cover(imgs.portrait, x, y, w, h, r); }
function glass(x, y, w, h, r = 22) { rr(x, y, w, h, r); g.fillStyle = 'rgba(255,255,255,.06)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1.5; g.stroke(); }
function chip(t, x, y, size = 15) {
  g.font = `600 ${size}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = '0px';
  const w = g.measureText(t).width + 30; rr(x, y, w, 34, 17);
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.stroke();
  txt(t, x + 15, y + 22, { size, w: 600 }); return w + 10;
}
function glowAt(x, y, r, a = .8) {
  const gr = g.createRadialGradient(x, y, 10, x, y, r);
  gr.addColorStop(0, `rgba(168,85,247,${a})`); gr.addColorStop(.55, `rgba(76,29,149,${a * .5})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function silhouette(cx, by) {
  g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.arc(cx, by - 330, 85, 0, 7); g.fill();
  g.beginPath(); g.moveTo(cx - 190, by); g.quadraticCurveTo(cx - 190, by - 230, cx, by - 230); g.quadraticCurveTo(cx + 190, by - 230, cx + 190, by); g.fill();
  txt('Add your photo in config.js', cx, by - 30, { size: 14, col: 'rgba(255,255,255,.5)', align: 'center' });
}
function title(t, y, size = 96, align = 'center', x = SW / 2) { txt(t, x, y, { size, w: 900, align, ls: -3 }); }

const zoom = {};
let hits = [], hov = null, off = 0, visP = 0, projT0 = -1, infoOpen = false, infoP = 0, internOpen = false, internP = 0;
function hit(x, y, w, h, act) { hits.push({ x, y: y + off, w, h, act }); }
function win(x, y, w, h) {
  rr(x, y, w, h, 14); g.fillStyle = '#121214'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1.2; g.stroke();
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(x + 14 + i * 13, y + 13, 4, 0, 7); g.fill(); });
}
function mockFood(x, y, w) {
  const ix = x + 24, iy = y + 24, iw = w - 48; win(ix, iy, iw, 222);
  txt('FoodRush', ix + iw / 2, iy + 17, { size: 10, w: 800, align: 'center', col: '#fb923c' });
  g.fillStyle = '#ea580c'; g.beginPath(); g.arc(ix + iw - 18, iy + 13, 8, 0, 7); g.fill(); txt('2', ix + iw - 18, iy + 17, { size: 10, w: 800, align: 'center' });
  rr(ix + 14, iy + 30, iw - 28, 22, 11); g.fillStyle = '#222226'; g.fill(); txt('Search for dishes...', ix + 28, iy + 45, { size: 10, col: '#888' });
  ['Pizza', 'Burgers', 'Biryani', 'Dessert'].forEach((c, i) => { const cx = ix + 14 + i * 58; rr(cx, iy + 62, 52, 20, 10); g.fillStyle = i === 0 ? '#ea580c' : '#222226'; g.fill(); txt(c, cx + 26, iy + 76, { size: 9, w: 700, align: 'center' }); });
  const cwid = (iw - 42) / 2;
  [['Margherita Pizza', '₹249', '#c0392b'], ['Veg Biryani', '₹199', '#d4a04a']].forEach(([n, pr, col], k) => {
    const cx = ix + 14 + k * (cwid + 14), cy = iy + 92;
    rr(cx, cy, cwid, 120, 10); g.fillStyle = '#1c1c21'; g.fill();
    g.fillStyle = '#efe0bf'; g.beginPath(); g.arc(cx + cwid / 2, cy + 40, 31, 0, 7); g.fill();
    g.fillStyle = col; g.beginPath(); g.arc(cx + cwid / 2, cy + 40, 23, 0, 7); g.fill();
    [[-8, -6, '#22c55e'], [9, 4, '#fde047'], [-4, 11, '#22c55e'], [10, -10, '#fde047']].forEach(([dx, dy, c]) => { g.fillStyle = c; g.beginPath(); g.arc(cx + cwid / 2 + dx, cy + 40 + dy, 3.5, 0, 7); g.fill(); });
    txt(n, cx + 10, cy + 90, { size: 10, w: 700 }); txt(pr, cx + 10, cy + 108, { size: 11, w: 800, col: '#fb923c' });
    g.fillStyle = '#ea580c'; g.beginPath(); g.arc(cx + cwid - 18, cy + 103, 10, 0, 7); g.fill(); txt('+', cx + cwid - 18, cy + 108, { size: 14, w: 800, align: 'center' });
  });
}
function mockTracker(x, y, w) {
  const ix = x + 24, iy = y + 24, iw = w - 48; win(ix, iy, iw, 222);
  txt('Job Tracker', ix + 54, iy + 17, { size: 10, w: 800, col: '#93c5fd' });
  rr(ix + 14, iy + 32, 78, 22, 11); g.fillStyle = '#1e3a8a'; g.fill(); txt('12 Applied', ix + 53, iy + 47, { size: 10, w: 700, align: 'center' });
  rr(ix + 100, iy + 32, 86, 22, 11); g.fillStyle = '#713f12'; g.fill(); txt('3 Interviews', ix + 143, iy + 47, { size: 10, w: 700, align: 'center' });
  const colw = (iw - 28 - 16) / 3, cols = [['Applied', '#60a5fa', 3], ['Interview', '#fbbf24', 2], ['Offer', '#34d399', 1]];
  cols.forEach(([n, c, k], i) => {
    const cx = ix + 14 + i * (colw + 8), cy = iy + 64;
    rr(cx, cy, colw, 148, 8); g.fillStyle = '#1a1a1e'; g.fill();
    g.fillStyle = c; g.beginPath(); g.arc(cx + 10, cy + 12, 3.5, 0, 7); g.fill(); txt(n, cx + 18, cy + 16, { size: 9, w: 800 });
    for (let j = 0; j < k; j++) {
      const ky = cy + 26 + j * 40; rr(cx + 6, ky, colw - 12, 34, 6); g.fillStyle = '#27272d'; g.fill();
      g.fillStyle = '#e5e5e5'; rr(cx + 12, ky + 8, (colw - 36) * (.55 + ((i + j) % 3) * .15), 5, 2.5); g.fill();
      g.fillStyle = '#6b7280'; rr(cx + 12, ky + 19, (colw - 36) * (.35 + ((i * 2 + j) % 3) * .12), 5, 2.5); g.fill();
      g.fillStyle = c; g.beginPath(); g.arc(cx + colw - 18, ky + 17, 3, 0, 7); g.fill();
    }
  });
}
function mockPlacement(x, y, w) {
  const ix = x + 24, iy = y + 24, iw = w - 48; win(ix, iy, iw, 222);
  txt('Placement Portal', ix + 62, iy + 17, { size: 10, w: 800, col: '#6ee7b7' });
  [['120', 'Students', '#064e3b'], ['18', 'Companies', '#14532d'], ['64', 'Placed', '#065f46']].forEach(([n, l, c], i) => {
    const bw = (iw - 28 - 16) / 3, bx = ix + 14 + i * (bw + 8);
    rr(bx, iy + 32, bw, 38, 8); g.fillStyle = c; g.fill();
    txt(n, bx + bw / 2, iy + 50, { size: 14, w: 800, align: 'center' }); txt(l, bx + bw / 2, iy + 63, { size: 8, w: 700, align: 'center', col: '#a7f3d0' });
  });
  [['Aarav K.', 'Placed', '#34d399'], ['Meera S.', 'Interview', '#fbbf24'], ['Rohan P.', 'Applied', '#60a5fa'], ['Sneha R.', 'Placed', '#34d399']].forEach(([n, st, c], j) => {
    const ry = iy + 82 + j * 33; rr(ix + 14, ry, iw - 28, 28, 7); g.fillStyle = '#1c1c21'; g.fill();
    g.fillStyle = '#374151'; g.beginPath(); g.arc(ix + 30, ry + 14, 8, 0, 7); g.fill();
    txt(n, ix + 46, ry + 18, { size: 10, w: 700 });
    rr(ix + iw - 84, ry + 6, 58, 16, 8); g.fillStyle = c; g.globalAlpha = .25; g.fill(); g.globalAlpha = 1;
    txt(st, ix + iw - 55, ry + 18, { size: 9, w: 800, align: 'center', col: c });
  });
}

/* ---------- violet UI kit (skills / certificates / contact) ---------- */
const V1 = '#7c3aed', V2 = '#a855f7', V3 = '#c4b5fd', PINK = '#d946ef';
function pill(label, y) {
  g.font = `700 15px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = '0px'; const w = g.measureText(label).width + 44;
  rr(SW / 2 - w / 2, y - 20, w, 38, 19); g.fillStyle = 'rgba(124,58,237,.22)'; g.fill(); g.strokeStyle = V2; g.lineWidth = 1.6; g.stroke();
  txt(label, SW / 2, y + 5, { size: 15, w: 700, align: 'center', col: '#fff' });
}
function gtitle(t, y, size = 84) {
  g.font = `900 ${size}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = '-2px'; const w = g.measureText(t).width, x0 = SW / 2 - w / 2;
  const gr = g.createLinearGradient(x0, 0, x0 + w, 0); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.45, '#e9d5ff'); gr.addColorStop(1, PINK);
  txt(t, SW / 2, y, { size, w: 900, align: 'center', ls: -2, col: gr });
}
function subtitle(t, y) {
  txt(t, SW / 2, y, { size: 18, align: 'center', col: '#d4cdf0' });
  const gr = g.createLinearGradient(SW / 2 - 60, 0, SW / 2 + 60, 0); gr.addColorStop(0, 'rgba(168,85,247,0)'); gr.addColorStop(.5, V2); gr.addColorStop(1, 'rgba(168,85,247,0)');
  g.fillStyle = gr; g.fillRect(SW / 2 - 60, y + 16, 120, 3);
}
function vcard(x, y, w, h, r = 18) {
  rr(x, y, w, h, r); const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, 'rgba(124,58,237,.26)'); gr.addColorStop(1, 'rgba(30,10,70,.4)');
  g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(167,139,250,.38)'; g.lineWidth = 1.3; g.stroke();
}
function sparkle(x, y, r, a = 1) { g.save(); g.globalAlpha *= a; g.fillStyle = '#e9d5ff'; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); g.restore(); }
function icon(kind, cx, cy) {   // 46px violet tile + simple white glyph
  g.beginPath(); g.arc(cx, cy, 24, 0, 7); g.fillStyle = 'rgba(124,58,237,.35)'; g.fill();
  g.strokeStyle = '#c4b5fd'; g.fillStyle = '#c4b5fd'; g.lineWidth = 2.4; g.lineCap = 'round'; g.lineJoin = 'round';
  if (kind === 'code') { g.beginPath(); g.moveTo(cx - 5, cy - 8); g.lineTo(cx - 13, cy); g.lineTo(cx - 5, cy + 8); g.moveTo(cx + 5, cy - 8); g.lineTo(cx + 13, cy); g.lineTo(cx + 5, cy + 8); g.moveTo(cx + 2, cy - 10); g.lineTo(cx - 2, cy + 10); g.stroke(); }
  else if (kind === 'web') { rr(cx - 13, cy - 11, 26, 18, 3); g.stroke(); g.beginPath(); g.arc(cx, cy - 2, 5, 0, 7); g.moveTo(cx - 5, cy - 2); g.lineTo(cx + 5, cy - 2); g.moveTo(cx - 5, cy + 11); g.lineTo(cx + 5, cy + 11); g.stroke(); }
  else if (kind === 'db') { [-8, 0, 8].forEach((o, i) => { g.beginPath(); g.ellipse(cx, cy + o, 11, 4.5, 0, 0, 7); i ? g.stroke() : (g.fill()); }); g.beginPath(); g.moveTo(cx - 11, cy - 8); g.lineTo(cx - 11, cy + 8); g.moveTo(cx + 11, cy - 8); g.lineTo(cx + 11, cy + 8); g.stroke(); }
  else if (kind === 'cube') { g.beginPath(); g.moveTo(cx, cy - 13); g.lineTo(cx + 12, cy - 6); g.lineTo(cx + 12, cy + 7); g.lineTo(cx, cy + 14); g.lineTo(cx - 12, cy + 7); g.lineTo(cx - 12, cy - 6); g.closePath(); g.moveTo(cx - 12, cy - 6); g.lineTo(cx, cy + 1); g.lineTo(cx + 12, cy - 6); g.moveTo(cx, cy + 1); g.lineTo(cx, cy + 14); g.stroke(); }
  else if (kind === 'tools') { g.beginPath(); g.moveTo(cx - 11, cy + 11); g.lineTo(cx + 9, cy - 9); g.moveTo(cx + 11, cy + 11); g.lineTo(cx - 9, cy - 9); g.stroke(); g.beginPath(); g.arc(cx + 9, cy - 9, 3.5, 0, 7); g.arc(cx - 9, cy - 9, 3.5, 0, 7); g.stroke(); }
  else if (kind === 'chart') { [[-10, 8], [-2, 16], [6, 24]].forEach(([o, h]) => { rr(cx + o, cy + 12 - h * .75, 7, h * .75, 2); g.fill(); }); }
  else { g.beginPath(); g.arc(cx, cy - 6, 5, 0, 7); g.fill(); g.beginPath(); g.arc(cx - 11, cy - 3, 3.5, 0, 7); g.arc(cx + 11, cy - 3, 3.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx, cy + 10, 10, 6, 0, Math.PI, 0); g.fill(); }
}
function floatTile(x, y, s, label, t, ph) {
  y += Math.sin(t * 1.5 + ph) * 6; g.save(); g.shadowColor = V2; g.shadowBlur = 18; rr(x, y, s, s, 14); g.fillStyle = 'rgba(76,29,149,.85)'; g.fill(); g.strokeStyle = 'rgba(196,181,253,.6)'; g.lineWidth = 1.5; g.stroke(); g.restore();
  txt(label, x + s / 2, y + s / 2 + 8, { size: s * .36, w: 800, align: 'center', col: '#e9d5ff' });
}
function illoLaptop(cx, cy, t) {
  glowAt(cx, cy, 230, .45);
  g.save(); g.shadowColor = V2; g.shadowBlur = 30; rr(cx - 135, cy - 115, 270, 175, 16);
  const gr = g.createLinearGradient(cx - 135, cy - 115, cx + 135, cy + 60); gr.addColorStop(0, '#5b21b6'); gr.addColorStop(1, '#2e1065'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#a78bfa'; g.lineWidth = 3; g.stroke(); g.restore();
  txt('</>', cx, cy - 12, { size: 82, w: 900, align: 'center', col: '#a78bfa', ls: -4 });
  rr(cx - 165, cy + 62, 330, 16, 8); const b = g.createLinearGradient(0, cy + 62, 0, cy + 78); b.addColorStop(0, '#c4b5fd'); b.addColorStop(1, '#7c3aed'); g.fillStyle = b; g.fill();
  floatTile(cx + 105, cy - 190, 66, '{ }', t, 1); floatTile(cx - 175, cy - 205, 62, '</>', t, 3);
  sparkle(cx - 200, cy + 20, 14 + Math.sin(t * 2) * 3); sparkle(cx + 170, cy + 70, 9); sparkle(cx - 130, cy - 150, 7);
}
function illoCert(cx, cy, t) {
  glowAt(cx, cy, 220, .4);
  g.save(); g.translate(cx, cy + Math.sin(t * 1.3) * 5); g.rotate(-.12);
  g.shadowColor = V2; g.shadowBlur = 28; rr(-110, -80, 220, 160, 14); const gr = g.createLinearGradient(-110, -80, 110, 80); gr.addColorStop(0, '#ddd6fe'); gr.addColorStop(1, '#8b5cf6'); g.fillStyle = gr; g.fill(); g.shadowBlur = 0;
  txt('CERTIFICATE', -90, -30, { size: 21, w: 900, col: '#4c1d95' });
  [-6, 14, 34].forEach((o, i) => { rr(-90, o, 120 - i * 25, 8, 4); g.fillStyle = 'rgba(76,29,149,.45)'; g.fill(); });
  g.fillStyle = '#7c3aed'; g.beginPath(); g.moveTo(50, 40); g.lineTo(38, 100); g.lineTo(55, 88); g.lineTo(68, 100); g.lineTo(72, 40); g.fill();
  g.shadowColor = '#fbbf24'; g.shadowBlur = 16; g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(62, 38, 30, 0, 7); g.fill(); g.shadowBlur = 0; g.fillStyle = '#fcd34d'; g.beginPath(); g.arc(62, 38, 22, 0, 7); g.fill();
  txt('★', 62, 48, { size: 28, w: 900, align: 'center', col: '#b45309' });
  // graduation cap
  g.fillStyle = '#4c1d95'; g.beginPath(); g.moveTo(-120, -92); g.lineTo(-60, -122); g.lineTo(0, -92); g.lineTo(-60, -64); g.closePath(); g.fill(); g.fillStyle = '#6d28d9'; g.beginPath(); g.moveTo(-96, -80); g.lineTo(-96, -58); g.quadraticCurveTo(-60, -40, -24, -58); g.lineTo(-24, -80); g.lineTo(-60, -64); g.closePath(); g.fill();
  g.strokeStyle = '#f59e0b'; g.lineWidth = 3; g.beginPath(); g.moveTo(-8, -92); g.lineTo(-8, -50); g.stroke();
  g.restore(); sparkle(cx - 170, cy + 80, 12); sparkle(cx + 160, cy - 100, 9 + Math.sin(t * 2) * 2);
}
function illoMail(cx, cy, t) {
  glowAt(cx, cy, 220, .4);
  g.save(); g.strokeStyle = 'rgba(196,181,253,.7)'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy + 10, 170, 60, -.5, 0, 7); g.stroke(); g.restore();
  g.save(); g.translate(cx, cy + Math.sin(t * 1.4) * 5); g.rotate(-.1); g.shadowColor = V2; g.shadowBlur = 28;
  rr(-115, -70, 230, 150, 14); const gr = g.createLinearGradient(-115, -70, 115, 80); gr.addColorStop(0, '#8b5cf6'); gr.addColorStop(1, '#4c1d95'); g.fillStyle = gr; g.fill(); g.shadowBlur = 0; g.strokeStyle = '#c4b5fd'; g.lineWidth = 2.5; g.stroke();
  g.beginPath(); g.moveTo(-112, -62); g.lineTo(0, 22); g.lineTo(112, -62); g.stroke();
  g.fillStyle = '#ede9fe'; g.beginPath(); g.moveTo(10, -92); g.lineTo(95, -128); g.lineTo(60, -62); g.lineTo(42, -88); g.closePath(); g.fill();
  g.restore();
  g.beginPath(); g.arc(cx + 150, cy - 105, 30, 0, 7); g.fillStyle = 'rgba(76,29,149,.9)'; g.fill(); g.strokeStyle = '#a78bfa'; g.lineWidth = 2; g.stroke(); txt('@', cx + 150, cy - 93, { size: 34, w: 800, align: 'center', col: '#ddd6fe' });
  sparkle(cx - 150, cy + 85, 9); sparkle(cx + 40, cy - 150, 6 + Math.sin(t * 2) * 2);
}
const dots = Array.from({ length: 45 }, () => ({ x: Math.random() * SW, y: Math.random() * SH, r: 2 + Math.random() * 7, v: .15 + Math.random() * .5, a: .2 + Math.random() * .5 }));

const S = [
function hero(t) {
  glowAt(930, 430, 380, .95);
  if (imgs.portrait) face(740, 150, 390, 560, 24); else silhouette(930, 740);
  txt(C.eyebrow, 90, 270, { size: 15, w: 800, col: GLOW, ls: 3 });
  txt(C.name.toUpperCase(), 90, 360, { size: C.name.length > 12 ? 62 : 80, w: 900, ls: -3 });
  txt(C.role, 90, 410, { size: 22, w: 700, ls: 1 });
  txt(C.tagline, 90, 452, { size: 19, col: '#9a9a9a' });
  rr(90, 495, 220, 52, 26); g.fillStyle = 'rgba(0,0,0,.6)'; g.fill(); g.strokeStyle = RED; g.lineWidth = 2; g.stroke();
  g.save(); g.shadowColor = GLOW; g.shadowBlur = 18; rr(90, 570, 230, 50, 25); g.fillStyle = RED; g.fill(); g.restore();
  txt('DOWNLOAD RESUME ↓', 205, 601, { size: 14, w: 800, align: 'center' }); hit(90, 570, 230, 50, { download: 1 });
  { let x = 90; [['LinkedIn ↗', C.linkedin], ['GitHub ↗', C.github]].forEach(([l, u]) => { if (!u) return; const w = chip(l, x, 640); hit(x, 640, w - 10, 34, { link: u }); x += w; }); }
  hit(90, 495, 220, 52, { go: 1 }); hit(325, 495, 170, 52, { go: 6 });
  txt('EXPLORE MY WORK', 200, 527, { size: 14, w: 800, align: 'center' });
  rr(325, 495, 170, 52, 26); g.fillStyle = '#fff'; g.fill();
  txt('GET IN TOUCH', 410, 527, { size: 14, w: 800, align: 'center', col: '#000' });
},
function projects(t) {
  txt('FEATURED WORKS', SW / 2, 120, { size: 14, w: 800, col: GLOW, align: 'center', ls: 4 });
  title('PROJECTS.', 200, 80);
  const P = C.projects.slice(0, 3), n = P.length, cw = 500, ch = 170, top = 250, gapY = (SH - 40 - top - ch) / Math.max(1, n - 1);
  // S-shaped path: one full sine period from top to bottom, centred on the screen
  const y0 = top + ch / 2 - 20, y1 = top + (n - 1) * gapY + ch / 2 + 20, AMP = 62, CX = SW / 2;
  const pt = u => ({ x: CX + AMP * Math.sin(u * Math.PI * 2 - Math.PI * 0.0) * -1, y: y0 + (y1 - y0) * u });
  // reveal clock (restarts each time the section scrolls into view)
  if (visP > .55) { if (projT0 < 0) projT0 = t; } else if (visP < .25) projT0 = -1;
  const el = projT0 < 0 ? 0 : t - projT0, drawn = clamp(el / (1.1 + n * .5));
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const steps = 90;
  for (const [lw, col, blur] of [[10, 'rgba(168,85,247,.18)', 0], [3.5, GLOW, 14]]) {
    g.beginPath(); g.shadowColor = GLOW; g.shadowBlur = blur; g.strokeStyle = col; g.lineWidth = lw; if (lw < 5) g.setLineDash([2, 12]); else g.setLineDash([]);
    for (let i = 0; i <= steps * drawn; i++) { const q = pt(i / steps); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }
    g.stroke();
  }
  g.setLineDash([]); g.shadowBlur = 0;
  // travelling spark
  if (drawn >= 1) { const q = pt((t * .18) % 1); glowAt(q.x, q.y, 40, .9); g.fillStyle = '#fff'; g.beginPath(); g.arc(q.x, q.y, 4, 0, 7); g.fill(); }
  g.restore();
  P.forEach((p, i) => {
    const u = n === 1 ? .5 : i / (n - 1), q = pt(u), left = i % 2 === 0;
    const a0 = sm(clamp((el - .5 - i * .55) / .6)); if (a0 <= 0) return;
    const x = left ? CX - AMP - 40 - cw : CX + AMP + 40, y = top + i * gapY, slide = (1 - a0) * 60 * (left ? -1 : 1);
    g.save(); g.globalAlpha = a0; g.translate(slide, 0);
    // connector from the S-curve to the card
    g.strokeStyle = GLOW; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(left ? x + cw : x, q.y); g.stroke();
    // numbered node on the curve
    g.shadowColor = GLOW; g.shadowBlur = 18; g.fillStyle = RED; g.beginPath(); g.arc(q.x, q.y, 20, 0, 7); g.fill(); g.shadowBlur = 0;
    txt(String(i + 1).padStart(2, '0'), q.x, q.y + 6, { size: 15, w: 900, align: 'center' });
    // card
    g.save(); rr(x, y, cw, ch, 20); g.clip();
    const gr = g.createLinearGradient(x, y, x + cw, y + ch); gr.addColorStop(0, p.color); gr.addColorStop(.55, '#111'); gr.addColorStop(1, '#070707');
    g.fillStyle = gr; g.fillRect(x, y, cw, ch);
    const iw = 235;
    if (imgs['p' + i]) cover(imgs['p' + i], x, y, iw, ch, 0);
    else {
      const kind = p.mock || (/food/i.test(p.title) ? 'food' : /job|track/i.test(p.title) ? 'tracker' : /placement/i.test(p.title) ? 'placement' : '');
      g.save(); g.translate(x + 6, y + 8); g.scale(.62, .62);
      if (kind === 'food') mockFood(0, 0, 360); else if (kind === 'tracker') mockTracker(0, 0, 360); else if (kind === 'placement') mockPlacement(0, 0, 360);
      g.restore();
    }
    g.restore();
    rr(x, y, cw, ch, 20); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1.5; g.stroke();
    const tx = x + iw + 20, tw = cw - iw - 36; let fs = 22; if ('letterSpacing' in g) g.letterSpacing = '0px';
    const words = p.title.split(' '); let lines = [], ln = '';
    g.font = `800 ${fs}px ${FONT}`; words.forEach(w => { const tt = ln + w + ' '; if (g.measureText(tt).width > tw && ln) { lines.push(ln); ln = w + ' '; } else ln = tt; }); lines.push(ln);
    txt('PROJECT ' + String(i + 1).padStart(2, '0'), tx, y + 38, { size: 12, w: 800, col: GLOW, ls: 2 });
    lines.forEach((l, k) => txt(l.trim(), tx, y + 70 + k * 27, { size: fs, w: 800 }));
    txt(p.tag, tx, y + 76 + lines.length * 27, { size: 14, col: '#aaa' });
    txt('View project ↗', tx, y + ch - 20, { size: 14, w: 700, col: '#fff' });
    g.restore();
    if (a0 > .9) hit(x, y, cw, ch, { link: p.link || C.github });
  });
},
function about(t) {
  txt('ABOUT', 90, 190, { size: 90, w: 900, ls: -3 });
  txt(C.name.toUpperCase() + '.', 90, 275, { size: C.name.length > 12 ? 52 : 80, w: 900, ls: -3 });
  g.shadowColor = GLOW; g.shadowBlur = 14; g.fillStyle = RED; g.fillRect(90, 305, 100, 5); g.shadowBlur = 0;
  if (C.internship) txt(C.internship, 210, 313, { size: 16, w: 700 });
  glass(90, 340, 720, 380);
  let y = 392; C.about.forEach(p => { y = wrap(p, 120, y, 660, 28, { size: 18, col: '#e6e6e6' }) + 8; });
  txt('CORE TOOLKIT & SPECIALIZATIONS', 120, Math.max(y + 24, 590), { size: 12, w: 800, col: GLOW, ls: 2 });
  let cx = 120, cy = Math.max(y + 44, 610);
  C.toolkit.forEach(k => { g.font = `600 15px ${FONT}`; if (cx + g.measureText(k).width + 40 > 780) { cx = 120; cy += 42; } cx += chip(k, cx, cy); });
  glowAt(1020, 450, 250, .55);
  if (infoP > .02) { /* flipping: drawn below */ } else if (imgs.portrait) face(870, 190, 300, 480, 24); else { rr(870, 190, 300, 480, 24); g.fillStyle = 'rgba(50,15,100,.7)'; g.fill(); silhouette(1020, 660); }
  hit(870, 190, 300, 480, { info: 1 });
  infoP = lerp(infoP, infoOpen ? 1 : 0, .09);
  if (infoP < .02) {   // hint pill
    const pw = 170, px = 1020 - pw / 2, py = 172 + Math.sin(t * 3) * 3; rr(px, py + 488, pw, 28, 14); g.fillStyle = 'rgba(0,0,0,.6)'; g.fill(); g.strokeStyle = GLOW; g.lineWidth = 1.2; g.stroke();
    txt('Click photo to flip', 1020, py + 507, { size: 12, w: 700, align: 'center' });
  }
  if (infoP > .02) {   // flip: the photo turns edge-on, the back (details) turns into view
    const sx = Math.abs(Math.cos(infoP * Math.PI)), back = infoP > .5, X = 870, Y = 190, W = 300, H = 480;
    g.save(); g.translate(X + W / 2, 0); g.scale(Math.max(sx, .001), 1); g.translate(-(X + W / 2), 0);
    if (!back) { g.fillStyle = '#06021a'; rr(X, Y, W, H, 24); g.fill(); if (imgs.portrait) face(X, Y, W, H, 24); }
    else {
      rr(X, Y, W, H, 24); const bg = g.createLinearGradient(X, Y, X + W, Y + H); bg.addColorStop(0, '#2a0b5e'); bg.addColorStop(.5, '#0d0d10'); bg.addColorStop(1, '#070708'); g.fillStyle = bg; g.fill();
      g.save(); g.shadowColor = GLOW; g.shadowBlur = 18; g.strokeStyle = GLOW; g.lineWidth = 2; g.stroke(); g.restore();
      txt('ABOUT ME', X + 30, Y + 52, { size: 12, w: 800, col: GLOW, ls: 3 });
      txt(C.name.toUpperCase(), X + 30, Y + 92, { size: 32, w: 900, ls: -1 });
      g.fillStyle = RED; g.fillRect(X + 30, Y + 108, 56, 4);
      let ry = Y + 160;
      [['EMAIL', C.email, 0], ['LOCATION', C.location, 1], ['EXPERIENCE', C.experience, 2]].forEach(([l, v, k]) => {
        rr(X + 30, ry - 24, 40, 40, 12); g.fillStyle = 'rgba(168,85,247,.16)'; g.fill(); g.strokeStyle = 'rgba(168,85,247,.55)'; g.lineWidth = 1.2; g.stroke();
        g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 1.8; const ix = X + 50, iy = ry - 4;
        if (k === 0) { rr(ix - 9, iy - 6, 18, 12, 2); g.stroke(); g.beginPath(); g.moveTo(ix - 9, iy - 5); g.lineTo(ix, iy + 2); g.lineTo(ix + 9, iy - 5); g.stroke(); }
        else if (k === 1) { g.beginPath(); g.arc(ix, iy - 3, 6, Math.PI, 0); g.lineTo(ix, iy + 9); g.closePath(); g.stroke(); g.beginPath(); g.arc(ix, iy - 3, 2, 0, 7); g.fill(); }
        else { rr(ix - 9, iy - 5, 18, 12, 2); g.stroke(); g.beginPath(); g.moveTo(ix - 4, iy - 5); g.lineTo(ix - 4, iy - 8); g.lineTo(ix + 4, iy - 8); g.lineTo(ix + 4, iy - 5); g.stroke(); }
        txt(l, X + 84, ry - 10, { size: 11, w: 800, col: GLOW, ls: 2 });
        let fs = 17; g.font = `700 ${fs}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = '0px'; while (g.measureText(v).width > W - 114 && fs > 10) { fs--; g.font = `700 ${fs}px ${FONT}`; }
        txt(v, X + 84, ry + 12, { size: fs, w: 700 });
        if (k === 0 && infoP > .95) hit(X + 24, ry - 28, W - 48, 50, { link: 'mailto:' + C.email });
        ry += 78;
      });
      txt('Click to flip back', X + W / 2, Y + H - 28, { size: 12, w: 700, col: 'rgba(255,255,255,.5)', align: 'center' });
    }
    g.restore();
  }
},
function internship(t) {
  const I = C.internshipInfo; if (!I) return;
  pill('Experience', 100); gtitle('Internship', 185, 84); subtitle('Hands-on training building real full stack applications', 225);
  const X = 150, Y = 270, W = 980, H = 420;
  hit(X, Y, W, H, { flipI: 1 });
  internP = lerp(internP, internOpen ? 1 : 0, .09);
  const sx = Math.abs(Math.cos(internP * Math.PI)), back = internP > .5;
  g.save(); g.translate(X + W / 2, 0); g.scale(Math.max(sx, .001), 1); g.translate(-(X + W / 2), 0);
  if (!back) {
  vcard(X, Y, W, H, 24);
  // left: organisation block
  glowAt(X + 190, Y + 130, 170, .35);
  g.save(); g.shadowColor = V2; g.shadowBlur = 24; rr(X + 40, Y + 40, 120, 120, 28); const gr = g.createLinearGradient(X + 40, Y + 40, X + 160, Y + 160); gr.addColorStop(0, '#8b5cf6'); gr.addColorStop(1, '#4c1d95'); g.fillStyle = gr; g.fill(); g.restore();
  rr(X + 40, Y + 40, 120, 120, 28); g.strokeStyle = 'rgba(221,214,254,.6)'; g.lineWidth = 2; g.stroke();
  txt('TAP', X + 100, Y + 112, { size: 44, w: 900, align: 'center', ls: -1 });
  txt(I.org, X + 40, Y + 205, { size: 20, w: 900, ls: 1 });
  txt(I.place, X + 40, Y + 233, { size: 15, col: '#cfc8ea' });
  let cy = Y + 262; const chips = ['Internship'].concat(I.period ? [I.period] : []);
  let cx = X + 40; chips.forEach(c => { cx += chip(c, cx, cy); });
  txt('TECH STACK', X + 40, Y + 330, { size: 11, w: 800, col: V3, ls: 2 });
  cx = X + 40; let ty = Y + 344; const stack = ['Java', 'Spring Boot', 'MySQL', 'React'];
  stack.forEach(k => { g.font = `600 15px ${FONT}`; const w = g.measureText(k).width + 40; if (cx + w > X + 330) { cx = X + 40; ty += 42; } cx += chip(k, cx, ty); });
  // divider (timeline line with a glowing node)
  const dg = g.createLinearGradient(0, Y + 30, 0, Y + H - 30); dg.addColorStop(0, 'rgba(168,85,247,0)'); dg.addColorStop(.5, V2); dg.addColorStop(1, 'rgba(168,85,247,0)');
  g.fillStyle = dg; g.fillRect(X + 372, Y + 30, 3, H - 60);
  g.save(); g.shadowColor = V2; g.shadowBlur = 16; g.fillStyle = '#fff'; g.beginPath(); g.arc(X + 373.5, Y + 70 + (Math.sin(t * 1.2) * .5 + .5) * (H - 140), 7, 0, 7); g.fill(); g.restore();
  // right: role + highlights
  txt('ROLE', X + 420, Y + 62, { size: 12, w: 800, col: V3, ls: 3 });
  let fs = 30; g.font = `900 ${fs}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = '0px'; while (g.measureText(I.role).width > W - 460 && fs > 18) { fs--; g.font = `900 ${fs}px ${FONT}`; }
  txt(I.role, X + 420, Y + 102, { size: fs, w: 900 });
  txt('WHAT I DID', X + 420, Y + 152, { size: 12, w: 800, col: V3, ls: 3 });
  let y = Y + 190;
  I.points.slice(0, 5).forEach(pt => {
    g.beginPath(); g.arc(X + 432, y - 6, 12, 0, 7); g.fillStyle = 'rgba(124,58,237,.4)'; g.fill(); g.strokeStyle = V2; g.lineWidth = 1.4; g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 2.2; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(X + 426, y - 6); g.lineTo(X + 430.5, y - 1.5); g.lineTo(X + 438, y - 11); g.stroke();
    y = wrap(pt, X + 462, y, W - 520, 24, { size: 17, col: '#e6e0f7' }) + 12;
  });
  // hint
    if (internP < .02) { const hw = 230, hx = X + W - hw - 28, hy = Y + H - 52 + Math.sin(t * 3) * 2; rr(hx, hy, hw, 30, 15); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill(); g.strokeStyle = V2; g.lineWidth = 1.2; g.stroke(); txt('Click to view certificate', hx + hw / 2, hy + 20, { size: 13, w: 700, align: 'center' }); }
  } else {
    const ci = Math.max(0, C.certificates.findIndex(c => /tap/i.test(c.org))), cert = C.certificates[ci] || {}, im = imgs['c' + ci];
    vcard(X, Y, W, H, 24); glowAt(X + 350, Y + 210, 260, .3);
    const fx = X + 28, fy = Y + 28, fw = 640, fh = H - 56;
    rr(fx, fy, fw, fh, 16); g.fillStyle = 'rgba(6,2,22,.85)'; g.fill();
    if (im) { const k = Math.min((fw - 20) / im.width, (fh - 20) / im.height), dw = im.width * k, dh = im.height * k; g.drawImage(im, fx + (fw - dw) / 2, fy + (fh - dh) / 2, dw, dh); } else txt('Certificate preview', fx + fw / 2, fy + fh / 2, { size: 18, align: 'center', col: '#9a9a9a' });
    rr(fx, fy, fw, fh, 16); g.strokeStyle = 'rgba(196,181,253,.45)'; g.lineWidth = 1.5; g.stroke();
    const tx = X + 710;
    txt('CERTIFICATE', tx, Y + 70, { size: 12, w: 800, col: V3, ls: 3 });
    wrap(cert.title || I.role, tx, Y + 112, W - 740, 32, { size: 26, w: 900 });
    txt(cert.org || I.org, tx, Y + 196, { size: 15, w: 800, col: V2, ls: 2 });
    wrap(cert.desc || '', tx, Y + 232, W - 740, 22, { size: 15, col: '#cfc8ea' });
    const bw = 200, bx = tx, byy = Y + H - 108; rr(bx, byy, bw, 46, 23); g.fillStyle = '#fff'; g.fill(); txt('Open full size ↗', bx + bw / 2, byy + 29, { size: 15, w: 800, align: 'center', col: '#1e0a4a' });
    if (internP > .95 && cert.link) hit(bx, byy, bw, 46, { link: cert.link });
    txt('Click card to flip back', tx, Y + H - 30, { size: 12, w: 700, col: 'rgba(255,255,255,.5)' });
  }
  g.restore();
},
function certs(t) {
  pill('My Certifications', 100); gtitle('Certificates', 185, 84); subtitle('My achievements and professional certifications', 225);
  illoCert(235, 470, t);
  const Cs = C.certificates.slice(0, 3), n = Cs.length, cw = 262, gap = 16, x0 = SW - 50 - (n * cw + (n - 1) * gap), y = 268, ch = 462;
  Cs.forEach((c, i) => {
    const x = x0 + i * (cw + gap); vcard(x, y, cw, ch);
    const fx = x + 14, fy = y + 14, fw = cw - 28, fh = 160;
    rr(fx, fy, fw, fh, 12); g.fillStyle = 'rgba(6,2,22,.8)'; g.fill();
    const im = imgs['c' + i];
    if (im) { const k = Math.min((fw - 12) / im.width, (fh - 12) / im.height), dw = im.width * k, dh = im.height * k; g.drawImage(im, fx + (fw - dw) / 2, fy + (fh - dh) / 2, dw, dh); }
    rr(fx, fy, fw, fh, 12); g.strokeStyle = 'rgba(196,181,253,.3)'; g.lineWidth = 1.2; g.stroke();
    rr(x + 16, y + 192, g.measureText(c.org).width + 28, 26, 13); g.font = `800 11px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = '1px';
    const ow = g.measureText(c.org).width + 26; rr(x + 16, y + 190, ow, 26, 13); g.fillStyle = 'rgba(124,58,237,.35)'; g.fill(); g.strokeStyle = V2; g.lineWidth = 1; g.stroke();
    txt(c.org, x + 29, y + 207, { size: 11, w: 800, col: '#e9d5ff', ls: 1 });
    let fs = 21; if ('letterSpacing' in g) g.letterSpacing = '0px'; g.font = `800 ${fs}px ${FONT}`;
    while (g.measureText(c.title).width > cw - 32 && fs > 13) { fs--; g.font = `800 ${fs}px ${FONT}`; }
    txt(c.title, x + 16, y + 250, { size: fs, w: 800 });
    wrap(c.desc, x + 16, y + 280, cw - 32, 21, { size: 14, col: '#c9c2e6' });
    g.strokeStyle = 'rgba(167,139,250,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 16, y + ch - 56); g.lineTo(x + cw - 16, y + ch - 56); g.stroke();
    txt('View certificate', x + 16, y + ch - 22, { size: 15, w: 700 }); txt('↗', x + cw - 16, y + ch - 22, { size: 18, w: 800, col: V3, align: 'right' });
    hit(x, y, cw, ch, { link: c.link });
  });
},
function skills(t) {
  pill('My Skills', 100); gtitle('Skills', 185, 84); subtitle('Technologies and tools I work with to build innovative solutions', 225);
  illoLaptop(235, 480, t);
  const G = C.skillGroups, r1 = G.slice(0, 4), r2 = G.slice(4), RX0 = 440, RX1 = SW - 50, RW = RX1 - RX0;
  function row(arr, y, h) {
    const gap = 14, w = (RW - (arr.length - 1) * gap) / arr.length;
    arr.forEach((it, i) => {
      const x = RX0 + i * (w + gap), key = 'sk' + y + '_' + i;
      zoom[key] = lerp(zoom[key] || 0, hov && hov.act.zoom === key ? 1 : 0, .16);
      const z = zoom[key], sc2 = 1 + .07 * z;
      g.save(); g.translate(x + w / 2, y + h / 2); g.scale(sc2, sc2); g.translate(-(x + w / 2), -(y + h / 2));
      if (z > .02) { g.shadowColor = V2; g.shadowBlur = 26 * z; }
      vcard(x, y, w, h); g.shadowBlur = 0;
      if (z > .02) { rr(x, y, w, h, 18); g.strokeStyle = `rgba(216,180,254,${.9 * z})`; g.lineWidth = 2; g.stroke(); }
      icon(it.icon, x + 40, y + 44);
      let fs = 16; g.font = `800 ${fs}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = '0px';
      const ty = wrap(it.title, x + 74, y + 38, w - 88, 20, { size: fs, w: 800 });
      wrap(it.items.join(' · '), x + 18, Math.max(ty + 18, y + 98), w - 32, 22, { size: 15, col: '#cfc8ea' });
      g.restore();
      hit(x, y, w, h, { zoom: key });
    });
  }
  row(r1, 275, 175); row(r2, 470, 175);
},
function contact(t) {
  pill('Get in Touch', 100); gtitle('Contact Me', 185, 84); subtitle("Let's connect and build something great together!", 225);
  illoMail(235, 470, t);
  const RX0 = 440, RX1 = SW - 50, items = [['Email', C.email, 'mail', 'mailto:' + C.email, 340], ['Phone', C.phone, 'phone', C.phone ? 'tel:' + C.phone.replace(/\s/g, '') : '', 230], ['Location', C.location, 'pin', '', 230]].filter(a => a[1]);
  const gap = 16, tot = items.reduce((a, b) => a + b[4], 0) + gap * (items.length - 1); let x = RX0 + (RX1 - RX0 - tot) / 2; const y = 290;
  items.forEach(([l, v, k, u, w]) => {
    vcard(x, y, w, 96, 20);
    g.strokeStyle = V3; g.fillStyle = V3; g.lineWidth = 2.4; g.lineCap = 'round'; g.lineJoin = 'round'; const ix = x + 40, iy = y + 48;
    if (k === 'mail') { rr(ix - 15, iy - 11, 30, 22, 3); g.stroke(); g.beginPath(); g.moveTo(ix - 15, iy - 9); g.lineTo(ix, iy + 3); g.lineTo(ix + 15, iy - 9); g.stroke(); }
    else if (k === 'pin') { g.beginPath(); g.arc(ix, iy - 4, 10, Math.PI, 0); g.lineTo(ix, iy + 15); g.closePath(); g.stroke(); g.beginPath(); g.arc(ix, iy - 4, 3.5, 0, 7); g.fill(); }
    else { rr(ix - 9, iy - 15, 18, 30, 4); g.stroke(); g.beginPath(); g.moveTo(ix - 3, iy + 10); g.lineTo(ix + 3, iy + 10); g.stroke(); }
    txt(l, x + 76, y + 40, { size: 16, w: 800 });
    let fs = 16; g.font = `500 ${fs}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = '0px'; while (g.measureText(v).width > w - 92 && fs > 10) { fs--; g.font = `500 ${fs}px ${FONT}`; }
    txt(v, x + 76, y + 66, { size: fs, col: '#d4cdf0' });
    if (u) hit(x, y, w, 96, { link: u }); x += w + gap;
  });
  // follow me
  const fcx = RX0 + (RX1 - RX0) / 2;
  txt('Follow Me', fcx, 450, { size: 20, w: 800, align: 'center' });
  const soc = [['in', C.linkedin, '#0a66c2'], ['GH', C.github, '#24113f']].filter(a => a[1]); let sx = fcx - (soc.length * 72 - 16) / 2;
  soc.forEach(([l, u, col]) => { g.save(); g.shadowColor = V2; g.shadowBlur = 14; g.beginPath(); g.arc(sx + 28, 505, 28, 0, 7); g.fillStyle = col; g.fill(); g.restore(); g.strokeStyle = 'rgba(196,181,253,.6)'; g.lineWidth = 1.5; g.beginPath(); g.arc(sx + 28, 505, 28, 0, 7); g.stroke(); txt(l, sx + 28, 513, { size: l === 'in' ? 24 : 18, w: 900, align: 'center' }); hit(sx, 477, 56, 56, { link: u }); sx += 72; });
  // buttons
  const by = 585; rr(fcx - 190, by, 190, 56, 28); g.fillStyle = 'rgba(124,58,237,.3)'; g.fill(); g.save(); g.shadowColor = V2; g.shadowBlur = 16; g.strokeStyle = V2; g.lineWidth = 2; g.stroke(); g.restore();
  txt("Let's Connect  →", fcx - 95, by + 35, { size: 17, w: 800, align: 'center' }); hit(fcx - 190, by, 190, 56, { form: 1 });
  rr(fcx + 14, by, 190, 56, 28); g.fillStyle = '#fff'; g.fill(); txt('Resume ↓', fcx + 109, by + 35, { size: 17, w: 800, align: 'center', col: '#1e0a4a' }); hit(fcx + 14, by, 190, 56, { download: 1 });
  txt(`© ${new Date().getFullYear()} ${C.name.toUpperCase()}. All rights reserved.`, SW / 2, 765, { size: 13, col: '#7c6fa8', align: 'center' });

}];

function drawScreen(scroll, t) {
  hits = [];
  g.fillStyle = '#06021a'; g.fillRect(0, 0, SW, SH);
  dots.forEach(d => {
    const y = (((d.y - t * d.v * 40 - scroll * .25) % SH) + SH) % SH, gr = g.createRadialGradient(d.x, y, 0, d.x, y, d.r * 3);
    gr.addColorStop(0, `rgba(168,85,247,${d.a})`); gr.addColorStop(1, 'rgba(168,85,247,0)'); g.fillStyle = gr; g.beginPath(); g.arc(d.x, y, d.r * 3, 0, 7); g.fill();
  });
  S.forEach((fn, i) => {
    const rel = (i * SH - scroll) / SH; if (Math.abs(rel) >= 1) return;
    off = i * SH - scroll; g.save(); g.translate(0, i * SH - scroll); g.globalAlpha = .1 + .9 * sm((1 - Math.abs(rel)) * 1.8); visP = 1 - Math.abs(rel); fn(t); g.restore();
  });
  off = 0; // fixed nav bar
  hit(60, 18, 200, 34, { go: 0 }); hit(1105, 20, 110, 30, { go: 6 });
  const NAV = ['PROJECTS', 'ABOUT', 'INTERNSHIP', 'CERTIFICATES', 'SKILLS', 'CONTACT']; g.font = `800 11px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = '0px';
  const navW = NAV.map(l => g.measureText(l).width); let navX = 540; const navXs = NAV.map((l, i) => { const x = navX; navX += navW[i] + 26; return x; });
  NAV.forEach((l, i) => hit(navXs[i] - 8, 22, navW[i] + 16, 28, { go: i + 1 }));
  rr(40, 12, SW - 80, 46, 14); g.fillStyle = 'rgba(10,10,10,.82)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1.5; g.stroke();
  txt(C.name[0].toUpperCase(), 66, 42, { size: 20, w: 900, col: RED }); { const fw = g.measureText(C.name[0].toUpperCase()).width; txt(C.name.slice(1).toUpperCase() + '.', 66 + fw, 42, { size: 20, w: 900 }); }
  NAV.forEach((l, i) => txt(l, navXs[i], 40, { size: 11, w: 800, col: '#ccc' }));
  rr(1110, 22, 100, 26, 13); g.fillStyle = RED; g.fill(); txt("LET'S TALK", 1160, 40, { size: 11, w: 800, align: 'center' });
  if (hov && !hov.act.zoom) { g.save(); g.shadowColor = GLOW; g.shadowBlur = 22; rr(hov.x - 3, hov.y - 3, hov.w + 6, hov.h + 6, 16); g.strokeStyle = GLOW; g.lineWidth = 3; g.stroke(); g.restore(); }
}

/* ================= THREE SCENE ================= */
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x04010d);
scene.fog = new THREE.FogExp2(0x04010d, .045);
const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);

scene.add(new THREE.AmbientLight(0x331111, .8));
const rim = new THREE.PointLight(0x7c3aed, 2, 18); rim.position.set(0, 3.5, -4.5); scene.add(rim);
const rim2 = new THREE.PointLight(0xa855f7, .8, 14); rim2.position.set(-4, 2, 1); scene.add(rim2);
const purple = new THREE.PointLight(0x8b3dff, 2.4, 6); purple.position.set(0, .9, .2); scene.add(purple);
const screenLight = new THREE.PointLight(0xa78bfa, .5, 8); screenLight.position.set(0, 1.9, 1.2); scene.add(screenLight);

// floor + red pool of light
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0x060606, roughness: .85, metalness: .15 }));
floor.rotation.x = -Math.PI / 2; scene.add(floor);
const fc = document.createElement('canvas'); fc.width = fc.height = 256; const fg = fc.getContext('2d');
const fgr = fg.createRadialGradient(128, 128, 0, 128, 128, 128); fgr.addColorStop(0, 'rgba(168,85,247,.22)'); fgr.addColorStop(1, 'rgba(168,85,247,0)');
fg.fillStyle = fgr; fg.fillRect(0, 0, 256, 256);
const pool = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(fc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
pool.rotation.x = -Math.PI / 2; pool.position.y = .01; scene.add(pool);

// laptop
const laptop = new THREE.Group(); scene.add(laptop);
const metal = new THREE.MeshStandardMaterial({ color: 0x17171b, roughness: .35, metalness: .85 });
const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, .14, 2.7), metal); base.position.y = .07; laptop.add(base);
const deck = new THREE.Mesh(new THREE.BoxGeometry(3.9, .01, 2.4), new THREE.MeshStandardMaterial({ color: 0x08080a, roughness: .7 })); deck.position.set(0, .145, 0); laptop.add(deck);
const pad = new THREE.Mesh(new THREE.BoxGeometry(1.4, .012, .75), new THREE.MeshStandardMaterial({ color: 0x1c1c22, roughness: .3, metalness: .5 })); pad.position.set(0, .15, 1.0); laptop.add(pad);

// RGB keyboard (keycaps + glowing underlight)
const keys = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) keys.push([(c - 6.5) * .262, -.92 + r * .27, .22]);
keys.push([0, -.92 + 4 * .27, 1.6]);
const capM = new THREE.MeshStandardMaterial({ color: 0x0b0b10, roughness: .6, metalness: .1 });
const glowM = new THREE.MeshBasicMaterial({ color: 0xffffff });
const caps = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), capM, keys.length);
const glows = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), glowM, keys.length);
const d = new THREE.Object3D();
keys.forEach(([x, z, w], i) => {
  d.position.set(x, .185, z); d.scale.set(w, .05, .22); d.updateMatrix(); caps.setMatrixAt(i, d.matrix);
  d.position.set(x, .158, z); d.scale.set(w + .035, .03, .255); d.updateMatrix(); glows.setMatrixAt(i, d.matrix);
  glows.setColorAt(i, new THREE.Color(0x6a2dd8));
});
laptop.add(glows); laptop.add(caps);

// lid + screen
const lid = new THREE.Group(); lid.position.set(0, .14, -1.35); lid.rotation.x = -.2; laptop.add(lid);
const shell = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.7, .07), metal); shell.position.y = 1.35; lid.add(shell);
const tex = new THREE.CanvasTexture(sc); tex.encoding = THREE.sRGBEncoding; tex.minFilter = THREE.LinearFilter; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
const screen = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.5), new THREE.MeshBasicMaterial({ map: tex })); screen.position.set(0, 1.35, .037); lid.add(screen);
const bezel = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 2.6), new THREE.MeshBasicMaterial({ color: 0x000000 })); bezel.position.set(0, 1.35, .036); lid.add(bezel);

// embers
const ec = document.createElement('canvas'); ec.width = ec.height = 64; const eg = ec.getContext('2d');
const egr = eg.createRadialGradient(32, 32, 0, 32, 32, 32); egr.addColorStop(0, 'rgba(233,213,255,1)'); egr.addColorStop(.3, 'rgba(168,85,247,.7)'); egr.addColorStop(1, 'rgba(124,58,237,0)');
eg.fillStyle = egr; eg.fillRect(0, 0, 64, 64);
const EN = 700, ep = new Float32Array(EN * 3), ev = new Float32Array(EN);
for (let i = 0; i < EN; i++) { ep[i * 3] = (Math.random() - .5) * 26; ep[i * 3 + 1] = Math.random() * 11; ep[i * 3 + 2] = (Math.random() - .5) * 26 - 3; ev[i] = .15 + Math.random() * .5; }
const eGeo = new THREE.BufferGeometry(); eGeo.setAttribute('position', new THREE.BufferAttribute(ep, 3));
const embers = new THREE.Points(eGeo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(ec), size: .32, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xc084fc }));
scene.add(embers);

/* ================= CAMERA PATH ================= */
const zp = [0, 0, 0], zl = [0, 0, 0];
const path = [[0, [6.5, 3.4, 7.8], [0, .9, -.8]], [.14, [0, 2.3, 6.4], [0, 1.0, -.9]], [.18, zp, zl], [.84, zp, zl], [1, [-5.4, 2.7, 5.6], [0, .9, -.8]]];
function resize() {
  const w = innerWidth, h = innerHeight, a = w / h; renderer.setSize(w, h, false); camera.aspect = a; camera.updateProjectionMatrix();
  const th = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), D = Math.max(2.5 / (2 * th) * 1.2, 4 / (2 * th * a) * 1.08);
  const cx = 0, cy = .14 + 1.35 * Math.cos(.2), cz = -1.35 - 1.35 * Math.sin(.2), nx = 0, ny = Math.sin(.2), nz = Math.cos(.2);
  zp[0] = cx; zp[1] = cy + ny * D + .35; zp[2] = cz + nz * D; zl[0] = cx; zl[1] = cy - .12; zl[2] = cz + .2;
}
addEventListener('resize', resize); resize();
function camAt(p) {
  let i = 0; while (i < path.length - 2 && p > path[i + 1][0]) i++;
  const a = path[i], b = path[i + 1], k = sm((p - a[0]) / (b[0] - a[0]));
  return [0, 1, 2].map(j => lerp(a[1][j], b[1][j], k)).concat([0, 1, 2].map(j => lerp(a[2][j], b[2][j], k)));
}

/* ================= SCROLL / UI ================= */
const space = document.getElementById('space'), hud = [...document.querySelectorAll('#hud a[data-i]')];
const hint = document.getElementById('hint'), cta = document.getElementById('cta');
cta.href = 'mailto:' + C.email;
[['sl', C.linkedin], ['sg', C.github], ['hl', C.linkedin], ['hg', C.github]].forEach(([id, u]) => { const a = document.getElementById(id); if (u) a.href = u; else a.style.display = 'none'; }); document.title = C.name + ' | ' + C.role.replace(/\b\w+/g, w => w[0] + w.slice(1).toLowerCase());
const prog = i => .18 + .66 * (i / (N - 1));
function go(i) { const max = document.documentElement.scrollHeight - innerHeight; scrollTo({ top: prog(i) * max, behavior: 'smooth' }); }
hud.forEach(a => a.addEventListener('click', () => go(+a.dataset.i)));
let mx = 0, my = 0, tmx = 0, tmy = 0;
let ndc = null, overUI = false;
const ray = new THREE.Raycaster();
function setPointer(e) { tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5; ndc = new THREE.Vector2(tmx * 2, -tmy * 2); overUI = !!(e.target.closest && e.target.closest('#hud,#cta,#modal')); }
addEventListener('mousemove', setPointer);
function updateHover() {
  hov = null; if (!ndc || overUI || modal.classList.contains('open')) return;
  camera.updateMatrixWorld(); ray.setFromCamera(ndc, camera);
  const h = ray.intersectObject(screen)[0]; if (!h || !h.uv) return;
  const x = h.uv.x * SW, y = (1 - h.uv.y) * SH;
  for (let i = hits.length - 1; i >= 0; i--) { const r = hits[i]; if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) { hov = r; return; } }
}
const modal = document.getElementById('modal');
const RESUME_FILE = 'assets/Harshitha_Resume.pdf', RESUME_NAME = 'Harshitha_Pesarapati_Resume.pdf';
let dlCap = null; // hosted preview: platform download capability (resume is embedded there as RESUME_B64)
if (typeof RESUME_B64 !== 'undefined' && window.claude && window.claude.use) window.claude.use('downloads').then(d => { dlCap = d; }).catch(() => {});
function downloadResume() {
  if (dlCap && typeof RESUME_B64 !== 'undefined') {
    const bin = atob(RESUME_B64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    dlCap.save({ filename: RESUME_NAME, data: new Blob([u], { type: 'application/pdf' }) }).catch(() => {}); return;
  }
  const a = document.createElement('a'); a.href = RESUME_FILE; a.download = RESUME_NAME; document.body.appendChild(a); a.click(); a.remove();
}
document.getElementById('hr').addEventListener('click', e => { e.preventDefault(); downloadResume(); });
function act(a) {
  if (a.download) downloadResume();
  else if (a.go !== undefined) go(a.go);
  else if (a.info) infoOpen = !infoOpen;
  else if (a.flipI) internOpen = !internOpen;
  else if (a.link && a.link.startsWith('mailto:')) location.href = a.link;
  else if (a.link && a.link !== '#') window.open(a.link, '_blank', 'noopener');
  else if (a.form) { modal.classList.add('open'); }
}
canvas.addEventListener('click', e => { setPointer(e); updateHover(); if (hov) act(hov.act); });
const closeM = () => modal.classList.remove('open');
document.getElementById('mclose').onclick = closeM;
modal.addEventListener('click', e => { if (e.target === modal) closeM(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeM(); });
document.getElementById('mform').addEventListener('submit', async e => {
  e.preventDefault(); const form = e.target, f = new FormData(form), btn = form.querySelector('.send');
  btn.disabled = true; btn.textContent = 'Sending...';
  try { // FormSubmit delivers the message to C.email
    const r = await fetch('https://formsubmit.co/ajax/' + C.email, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: f.get('name'), email: f.get('email'), message: f.get('msg'), _subject: 'Portfolio enquiry from ' + f.get('name'), _replyto: f.get('email'), _captcha: 'false', _template: 'table' })
    });
    const j = await r.json();
    if (!r.ok || String(j.success) !== 'true') throw new Error(j.message);
    form.reset(); btn.textContent = 'Message sent ✓';
    setTimeout(() => { closeM(); btn.textContent = 'Send Message'; btn.disabled = false; }, 1800);
  } catch (err) { // not delivered: fall back to the visitor's mail app, keep what they typed
    console.warn('Form send failed:', err);
    btn.textContent = 'Opening your mail app...'; setTimeout(() => { btn.textContent = 'Send Message'; btn.disabled = false; closeM(); }, 2500);
    location.href = `mailto:${C.email}?subject=${encodeURIComponent('Portfolio enquiry from ' + f.get('name'))}&body=${encodeURIComponent(f.get('msg') + '\n\nReply to: ' + f.get('email'))}`;
  }
});

let pp = 0, ready = false;
function frame(ms) {
  const t = ms / 1000, max = document.documentElement.scrollHeight - innerHeight, target = max > 0 ? scrollY / max : 0;
  pp = lerp(pp, target, .08); mx = lerp(mx, tmx, .05); my = lerp(my, tmy, .05);
  const scroll = clamp((pp - .18) / .66) * (N - 1) * SH;
  updateHover(); canvas.style.cursor = hov && !hov.act.zoom ? 'pointer' : 'default';
  drawScreen(scroll, t); tex.needsUpdate = true;
  const c = camAt(pp), par = 1 - sm((pp - .1) / .1) * .75;
  camera.position.set(c[0] + mx * .8 * par, c[1] - my * .5 * par, c[2]);
  camera.lookAt(c[3], c[4], c[5]);
  // keyboard RGB wave
  const col = new THREE.Color();
  keys.forEach(([x, z], i) => { const v = .5 + .5 * Math.sin(x * 1.4 + t * 1.8 + z * .9); col.setRGB(.28 + .3 * v, .08 + .12 * v, .55 + .45 * v); glows.setColorAt(i, col); });
  glows.instanceColor.needsUpdate = true;
  // embers
  for (let i = 0; i < EN; i++) { ep[i * 3 + 1] += ev[i] * .012; ep[i * 3] += Math.sin(t + i) * .0015; if (ep[i * 3 + 1] > 11) ep[i * 3 + 1] = 0; }
  eGeo.attributes.position.needsUpdate = true;
  rim.intensity = 2 + Math.sin(t * 1.5) * .4;
  laptop.rotation.y = Math.sin(t * .4) * .03 * par;
  // UI
  const idx = clamp(Math.round(scroll / SH), 0, N - 1); hud.forEach((a, i) => a.classList.toggle('on', i === idx && pp > .12));
  hint.style.opacity = pp < .03 ? 1 : 0; cta.classList.toggle('show', pp > .9);
  renderer.render(scene, camera);
  if (!ready) { ready = true; const L = document.getElementById('loader'), go = () => L.classList.add('off'); if (window.Greeting && Greeting.gate) Greeting.gate(go); else go(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
