/* ===== Talking portrait: voice greeting + lip-sync =====
   Edit the greeting text / voice settings below.
   How it works:
   - The browser's built-in speech synthesis speaks the greeting (no audio file, works offline).
   - Mouth shape is driven by a syllable timeline built from the text, re-anchored to the real
     word timing whenever the browser reports word boundaries, so lips follow the voice.
   - The photo is warped in real time (jaw opens, mouth interior, blinks, head sway, glow). */
(function () {
  const SETTINGS = {
    text: "Hello, I'm Harshitha. Welcome to my portfolio!",
    rate: 0.93,      // 0.5 slow ... 1.5 fast
    pitch: 1.12,     // slightly bright and friendly
    volume: 1,
    lang: 'en-IN'    // preferred accent; falls back to any English voice
  };

  /* ---- face landmarks, in pixels of assets/me.png (1086 x 1448) ---- */
  const F = {
    // lip seam measured from the photo: y = A*x^2 + B*x + Cc, between the two mouth corners
    A: -0.00270777, B: 3.19235976, Cc: -220.646, xl: 502, xr: 648,
    jawHold: 795, jawEnd: 905, jawW: 190, jawCx: 575,   // how far down / sideways the jaw moves with the mouth
    eyes: [{ x: 488, y: 523, rx: 56, ry: 28 }, { x: 696, y: 536, rx: 54, ry: 28 }],
    lid: ['rgb(206,132,94)', 'rgb(182,118,87)'],
    pivot: { x: 575, y: 760 }
  };
  const seam = x => F.A * x * x + F.B * x + F.Cc;

  const supported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- timeline from text ---------- */
  const words = [];
  (function build() {
    const re = /[A-Za-z']+|[,.!?;]/g; let m;
    while ((m = re.exec(SETTINGS.text))) {
      const w = m[0];
      if (/[,.!?;]/.test(w)) { words.push({ ci: m.index, pause: w === ',' ? 0.2 : 0.42, syl: [], dur: 0, text: w }); continue; }
      const lw = w.toLowerCase().replace(/'/g, '');
      let groups = lw.match(/[aeiouy]+/g) || ['a'];
      if (groups.length > 1 && /[^aeiouy]e$/.test(lw) && !/le$/.test(lw)) groups.pop();
      const syl = groups.map(gp => {
        const c = gp[0];
        const open = { a: .95, o: .8, u: .6, e: .62, i: .46, y: .5 }[c] || .6;
        const width = /[ou]/.test(c) ? .8 : /[ei]/.test(c) ? 1.12 : 1;
        return { open, width };
      });
      words.push({ ci: m.index, text: w, syl, pause: 0, dur: (0.085 * w.length + 0.07 * syl.length) / SETTINGS.rate });
    }
    let t = 0.1;
    words.forEach(w => { w.start = t; t += w.dur + w.pause; });
    words.total = t;
  })();

  /* ---------- state ---------- */
  const S = { speaking: false, played: false, t0: 0, anchor: 0, mouth: 0, width: 1, nod: 0, glow: 0, last: 0, blinkAt: 1.2, blinkT: -1, word: -1, hasBoundary: false };
  let voice = null, utter = null, ui = null;

  function pickVoice() {
    const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
    if (!vs.length) return null;
    const score = v => {
      let s = 0; const n = v.name;
      if (/natural|neural|online/i.test(n)) s += 6;
      if (v.lang.toLowerCase() === SETTINGS.lang.toLowerCase()) s += 4;
      if (/female|zira|aria|jenny|sonia|libby|samantha|karen|moira|tessa|veena|heera|neerja|swara|google uk english female|google us english|serena|susan|hazel|catherine/i.test(n)) s += 5;
      if (/male|david|mark|james|george|daniel|alex|fred|rishi|ravi|prabhat/i.test(n) && !/female/i.test(n)) s -= 6;
      if (!v.localService) s += 1;
      return s;
    };
    return vs.sort((a, b) => score(b) - score(a))[0];
  }
  if (supported) { voice = pickVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', () => { voice = pickVoice(); }); }

  /* ---------- speaking ---------- */
  function setUI(mode) {
    if (!ui) return;
    ui.btn.dataset.mode = mode;
    ui.label.textContent = mode === 'speaking' ? 'Speaking…' : mode === 'idle' && S.played ? '' : 'Hear my greeting';
    ui.cap.classList.toggle('on', mode === 'speaking');
    if (mode !== 'speaking') ui.cap.innerHTML = '';
  }
  function caption(i) {
    if (!ui) return;
    let html = '', last = 0, tx = SETTINGS.text;
    words.forEach((w, k) => {
      html += tx.slice(last, w.ci).replace(/</g, '&lt;') + (k <= i && !/[,.!?;]/.test(w.text) ? '<b>' : '<span>') + w.text + (k <= i && !/[,.!?;]/.test(w.text) ? '</b>' : '</span>');
      last = w.ci + w.text.length;
    });
    ui.cap.innerHTML = html + tx.slice(last);
  }

  function begin() { if (S.onBegin) { const f = S.onBegin; S.onBegin = null; f(); } S.speaking = true; S.played = true; S.t0 = performance.now() / 1000; S.anchor = 0; S.word = -1; S.hasBoundary = false; setUI('speaking'); caption(-1); }
  function finish() { S.speaking = false; setUI('idle'); }

  function speak() {
    if (!supported) return false;
    try { speechSynthesis.cancel(); } catch (e) { }
    utter = new SpeechSynthesisUtterance(SETTINGS.text);
    if (!voice) voice = pickVoice();
    if (voice) { utter.voice = voice; utter.lang = voice.lang; } else utter.lang = SETTINGS.lang;
    utter.rate = SETTINGS.rate; utter.pitch = SETTINGS.pitch; utter.volume = SETTINGS.volume;
    let started = false;
    utter.onstart = () => { started = true; begin(); };
    utter.onboundary = e => {
      if (e.name && e.name !== 'word') return;
      const i = words.findIndex(w => w.ci === e.charIndex);
      if (i < 0) return;
      S.hasBoundary = true;
      const now = performance.now() / 1000 - S.t0;
      S.anchor = now - words[i].start;          // re-anchor the predicted timeline to the real voice
      caption(i);
    };
    utter.onend = finish;
    utter.onerror = e => { finish(); if (e && e.error === 'not-allowed') needGesture(); };
    speechSynthesis.speak(utter);
    // some browsers never fire onstart when audio is blocked
    setTimeout(() => { if (!started && !S.speaking) needGesture(); }, 1600);
    return true;
  }

  /* browsers only allow sound after a tap/click/key press: try straight away, otherwise
     wait for the first interaction and speak then */
  let waiting = false;
  function needGesture() {
    if (S.played || waiting) return; waiting = true;
    if (ui) ui.btn.classList.add('attn');
    const go = () => { removeEventListener('pointerdown', go, true); removeEventListener('keydown', go, true); removeEventListener('touchend', go, true); waiting = false; if (!S.played) speak(); };
    addEventListener('pointerdown', go, true); addEventListener('keydown', go, true); addEventListener('touchend', go, true);
  }

  /* ---------- per-frame mouth / head model ---------- */
  function update() {
    const now = performance.now() / 1000, dt = Math.min(.05, S.last ? now - S.last : .016); if (now === S.last) return; S.last = now;
    let tgt = 0, wid = 1, stress = 0;
    if (S.speaking) {
      const t = now - S.t0 - S.anchor;
      for (let i = 0; i < words.length; i++) {
        const w = words[i]; if (!w.syl.length) continue;
        if (t >= w.start && t < w.start + w.dur) {
          const n = w.syl.length, p = (t - w.start) / w.dur, loc = p * n, k = Math.min(n - 1, Math.floor(loc)), f = loc - k;
          const env = Math.pow(Math.sin(Math.PI * f), .75), y = w.syl[k];
          tgt = y.open * env * (.9 + .1 * Math.sin(now * 23)); wid = y.width; stress = k === 0 ? 1 : .4;
          if (!S.hasBoundary && S.word !== i) { S.word = i; caption(i); }
          break;
        }
      }
    }
    if (S.hold) return;
    S.mouth += (tgt - S.mouth) * (1 - Math.exp(-dt * (tgt > S.mouth ? 34 : 20)));
    S.width += (wid - S.width) * (1 - Math.exp(-dt * 14));
    S.nod += (stress * S.mouth - S.nod) * (1 - Math.exp(-dt * 8));
    S.glow += ((S.speaking ? .35 + S.mouth * .65 : 0) - S.glow) * (1 - Math.exp(-dt * 6));
    // blinking
    if (S.blinkT < 0 && now > S.blinkAt) S.blinkT = 0;
    if (S.blinkT >= 0) { S.blinkT += dt; if (S.blinkT > .22) { S.blinkT = -1; S.blinkAt = now + 2.2 + Math.random() * 3; } }
  }

  /* ---------- drawing ---------- */
  function rrPath(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* one mouth shape rendered to its own small canvas (image-pixel coordinates).
     The lips are cut along the real lip line of the photo, so the mouth opens exactly where yours is. */
  const cache = {};
  const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  function bake(im, m, wid) {
    const d = m * 44, cxm = (F.xl + F.xr) / 2, hw = ((F.xr - F.xl) / 2 - 12) * wid, xl = cxm - hw, xr = cxm + hw;
    const X0 = Math.floor(F.jawCx - F.jawW), X1 = Math.ceil(F.jawCx + F.jawW), Y0 = 640, Y1 = F.jawEnd + 60;
    const cv = document.createElement('canvas'); cv.width = X1 - X0; cv.height = Y1 - Y0;
    const g = cv.getContext('2d'); g.translate(-X0, -Y0);
    const hx = x => { const t = (x - xl) / (xr - xl); return t <= 0 || t >= 1 ? 0 : Math.pow(Math.sin(Math.PI * t), .55); };   // 0 at mouth corners, 1 in the middle
    const jx = x => .5 + .5 * Math.cos(Math.PI * Math.max(-1, Math.min(1, (x - F.jawCx) / F.jawW)));
    const fy = y => y < F.jawHold ? 1 : .5 + .5 * Math.cos(Math.PI * Math.min(1, (y - F.jawHold) / (F.jawEnd - F.jawHold)));
    const disp = (x, y) => { const u = y - seam(x), h = hx(x), soft = ss((u + 30) / 90); return d * jx(x) * fy(y) * (h * (u >= 0 ? 1 : 0) + (1 - h) * soft); };
    // mouth interior (between the upper lip edge and the lowered lower lip)
    const step = 2, top = [], bot = [];
    for (let x = Math.ceil(xl); x <= xr; x += step) { top.push([x, seam(x)]); bot.push([x, seam(x) + disp(x, seam(x) + 1) + 1.5]); }
    g.save(); g.beginPath(); top.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let i = bot.length - 1; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1]); g.closePath(); g.clip();
    const gr = g.createLinearGradient(0, seam(cxm), 0, seam(cxm) + d + 4); gr.addColorStop(0, '#2b0d11'); gr.addColorStop(1, '#6a2029');
    g.fillStyle = gr; g.fillRect(xl - 2, 650, hw * 2 + 4, 140);
    if (m > .28) {            // upper teeth, following the curve of the lip
      g.fillStyle = 'rgba(238,228,218,.94)'; g.beginPath();
      const th = Math.min(11, d * .26), a0 = cxm - hw * .6, a1 = cxm + hw * .6;
      for (let x = a0; x <= a1; x += 2) { const y = seam(x) - 1; x === a0 ? g.moveTo(x, y) : g.lineTo(x, y); }
      for (let x = a1; x >= a0; x -= 2) g.lineTo(x, seam(x) - 1 + th * (.55 + .45 * Math.sin(Math.PI * (x - a0) / (a1 - a0))));
      g.closePath(); g.fill();
    }
    if (m > .45) { g.fillStyle = 'rgba(196,86,94,.92)'; g.beginPath(); g.ellipse(cxm, seam(cxm) + d * .9, hw * .42, d * .24, 0, 0, 7); g.fill(); }   // tongue
    g.restore();
    // lower face, moved down block by block
    const bw = 3, bh = 3;
    for (let sx = X0; sx < X1; sx += bw) {
      const x = sx + bw / 2, y0 = Math.floor(seam(Math.min(Math.max(x, F.xl), F.xr)) - 30);
      for (let sy = y0; sy < F.jawEnd; sy += bh) {
        const dd = disp(x, sy + bh / 2);
        g.drawImage(im, sx, sy, bw + 1, bh + 1, sx, sy + dd, bw + 1, bh + 1);
      }
    }
    return { cv, x: X0, y: Y0 };
  }
  let baking = false;
  function prebake(im) {
    if (baking) return; baking = true;
    const keys = []; for (let lv = 1; lv <= 18; lv++) for (let wv = 0; wv < 3; wv++) keys.push([lv, wv]);
    (function next() { const k = keys.shift(); if (!k) return; const key = k[0] * 3 + k[1]; if (!cache[key]) cache[key] = bake(im, k[0] / 18, [.8, 1, 1.06][k[1]]); setTimeout(next, 25); })();
  }

  function draw(g, im, x, y, w, h, r, t) {
    update(); prebake(im);
    const now = performance.now() / 1000;
    const k = Math.max(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k, ox = x + (w - dw) / 2, oy = y + (h - dh) / 2;
    const m = S.mouth, still = reduced;
    // soft glow ring that breathes with the voice
    g.save();
    g.shadowColor = 'rgba(255,70,30,' + (.35 + S.glow * .6) + ')'; g.shadowBlur = 24 + S.glow * 40;
    rrPath(g, x, y, w, h, r); g.fillStyle = '#000'; g.fill(); g.restore();

    g.save(); rrPath(g, x, y, w, h, r); g.clip();
    g.translate(ox, oy); g.scale(k, k);
    // idle life: breathing, gentle sway, nod while talking
    const sway = still ? 0 : Math.sin(now * .7) * .008 + Math.sin(now * 1.9) * .002, bob = still ? 0 : Math.sin(now * 1.1) * 4 - S.nod * 9, sc = 1.035 + (still ? 0 : Math.sin(now * 1.3) * .004);
    g.translate(F.pivot.x + (still ? 0 : Math.sin(now * .5) * 5), F.pivot.y + bob); g.rotate(sway); g.scale(sc, sc); g.translate(-F.pivot.x, -F.pivot.y);

    g.drawImage(im, 0, 0);

    // blinks
    if (S.blinkT >= 0 && !still) {
      const b = Math.sin(Math.PI * Math.min(1, S.blinkT / .22));   // 0 -> 1 -> 0
      F.eyes.forEach((e, i) => {
        g.save(); g.beginPath(); g.ellipse(e.x, e.y, e.rx, e.ry, -.04, 0, 7); g.clip();
        const ly = e.y - e.ry + b * e.ry * 2 * .92;
        g.fillStyle = F.lid[i]; g.fillRect(e.x - e.rx - 4, e.y - e.ry - 4, e.rx * 2 + 8, ly - (e.y - e.ry) + 4);
        g.restore();
        if (b > .35) { g.strokeStyle = 'rgba(40,20,14,' + (.75 * b) + ')'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(e.x - e.rx + 8, ly - 1); g.quadraticCurveTo(e.x, ly + 6 * b, e.x + e.rx - 8, ly - 2); g.stroke(); }
      });
    }

    // lips: open the jaw, show the mouth interior (pre-rendered per mouth shape, so it stays fast)
    if (m > .015) {
      const lv = Math.round(m * 18), wv = S.width < .93 ? 0 : S.width > 1.06 ? 2 : 1, key = lv * 3 + wv;
      let c = cache[key];
      if (!c) c = cache[key] = bake(im, lv / 18, [.8, 1, 1.06][wv]);
      g.drawImage(c.cv, c.x, c.y);
    }
    g.restore();

    // gentle light sweep / vignette for depth
    g.save(); rrPath(g, x, y, w, h, r); g.clip();
    const vg = g.createLinearGradient(0, y, 0, y + h); vg.addColorStop(0, 'rgba(255,255,255,.04)'); vg.addColorStop(.6, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)');
    g.fillStyle = vg; g.fillRect(x, y, w, h);
    g.restore();
    g.save(); rrPath(g, x, y, w, h, r); g.lineWidth = 2; g.strokeStyle = 'rgba(255,120,80,' + (.25 + S.glow * .6) + ')'; g.stroke(); g.restore();
  }

  /* ---------- UI (button + captions) ---------- */
  function mountUI() {
    if (!supported) return;
    const wrap = document.createElement('div'); wrap.id = 'greet';
    wrap.innerHTML = '<button id="greetBtn" type="button" aria-label="Play greeting"><span class="bars"><i></i><i></i><i></i><i></i></span><span class="lab">Hear my greeting</span></button><div id="greetCap" aria-live="polite"></div>';
    document.body.appendChild(wrap);
    ui = { btn: wrap.querySelector('#greetBtn'), label: wrap.querySelector('.lab'), cap: wrap.querySelector('#greetCap') };
    ui.btn.addEventListener('click', e => { e.stopPropagation(); if (S.speaking) { try { speechSynthesis.cancel(); } catch (x) { } finish(); } else { waiting = false; speak(); } });
    setUI('idle'); ui.label.textContent = 'Hear my greeting';
  }

  window.Greeting = { _set(v){ S.hold = true; S.mouth = v; S.width = 1; S.blinkT = -1; S.blinkAt = 1e9; }, draw, speak, supported, text: SETTINGS.text };
  window.addEventListener('DOMContentLoaded', mountUI);
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.speaking) { try { speechSynthesis.cancel(); } catch (e) { } finish(); } });
  window.addEventListener('pagehide', () => { try { speechSynthesis.cancel(); } catch (e) { } });
  /* Called once the 3D scene is ready. Tries to speak straight away. Browsers refuse sound
     until the visitor interacts, so if that happens the loading screen turns into a
     "Tap to enter" screen; the tap opens the site AND starts the greeting. */
  function gate(done) {
    if (!supported) return done();
    let finished = false, shown = false;
    const loader = document.getElementById('loader');
    const open = () => { if (finished) return; finished = true; removeEventListener('pointerdown', tap, true); removeEventListener('keydown', tap, true); removeEventListener('touchend', tap, true); if (loader) { loader.classList.remove('wait'); loader.textContent = 'Loading experience…'; } done(); };
    const tap = () => { if (!S.played && !S.speaking) speak(); open(); };
    S.onBegin = open;                       // speech started on its own: just open the site
    speak();
    setTimeout(() => {
      if (finished) return;
      if (S.speaking || S.played) return open();
      shown = true; if (loader) { loader.classList.add('wait'); loader.textContent = 'TAP ANYWHERE TO ENTER'; }
      addEventListener('pointerdown', tap, true); addEventListener('keydown', tap, true); addEventListener('touchend', tap, true);
    }, 1100);
  }
  window.Greeting.gate = gate;
})();
