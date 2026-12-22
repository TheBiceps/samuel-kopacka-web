/* Samuel Kopačka portfolio. No build step: edit, save, refresh.
   Everything that moves with the scroll is drawn in render(), section by section. */
(() => {
  const C = window.CONTENT;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement, body = document.body;

  /* ---------- maths ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (p, a, b) => clamp((p - a) / (b - a));              // progress inside a slice of the scroll
  const io = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  const out = t => 1 - (1 - t) ** 4;
  const inn = t => t * t * t;
  const mix = (a, b, t) => ({ w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t), x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) }); // x,y = centre
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mixC = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const lum = c => { const f = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };

  let vw, vh, safe, pad, mobile;
  const LIGHT = rgb('#e6e8e9'), FILM = rgb('#0d1213');

  /* ---------- build the parts that come from content.js ---------- */
  $('#work').innerHTML = C.work.map((w, i) => `
    <article class="work ${w.layout}" data-wall="${w.wall}">
      <figure><img src="${w.src}" width="${w.w}" height="${w.h}" alt="${w.alt}" ${i > 1 ? 'loading="lazy"' : ''} decoding="async"></figure>
      <div class="work-text"><h3>${w.title}</h3><p>${w.info}</p></div>
    </article>`).join('');
  const works = $$('.work').map(el => ({ el, fig: $('figure', el), img: $('img', el), h3: $('h3', el), wide: el.classList.contains('wide') }));

  const reelVideo = $('#reelVideo');
  reelVideo.poster = C.reel.poster; reelVideo.src = C.reel.video;

  const shots = C.archive.map(([id, alt]) => ({ id, alt, full: `photos/archive/${id}.webp`, thumb: `photos/archive/thumbs/${id}.webp`, z: 1 }));
  const startAt = Math.max(0, shots.findIndex(s => s.id === C.archiveStart));

  /* ---------- helpers for the frame ---------- */
  const clipTo = (el, r) => {
    const t = Math.max(0, r.y - r.h / 2), b = Math.max(0, vh - r.y - r.h / 2), l = Math.max(0, r.x - r.w / 2), rt = Math.max(0, vw - r.x - r.w / 2);
    const gone = r.w < 1 || r.h < 1;
    el.style.visibility = gone ? 'hidden' : 'visible';
    el.style.clipPath = `inset(${t}px ${rt}px ${b}px ${l}px)`;
  };
  // Lay an image over rectangle r like object-fit: cover, with a focus point and extra zoom
  const cover = (img, r, zoom = 1) => {
    const nw = img.naturalWidth || 4, nh = img.naturalHeight || 5, [fx, fy] = img._f || (img._f = (img.dataset.focus || '.5,.5').split(',').map(Number));
    const s = Math.max(r.w / nw, r.h / nh) * zoom, w = nw * s, h = nh * s;
    const x = clamp(r.x - w * fx, r.x + r.w / 2 - w, r.x - r.w / 2), y = clamp(r.y - h * fy, r.y + r.h / 2 - h, r.y - r.h / 2);
    img.style.transform = `translate3d(${x}px,${y}px,0) scale(${s})`;
  };
  const measure = document.createElement('span');
  measure.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:0;top:0;font-size:100px;line-height:1';
  const textWidth = (txt, css) => { measure.style.cssText += ';' + css; measure.textContent = txt; body.append(measure); const w = measure.getBoundingClientRect().width / 100; measure.remove(); return w; };

  /* ---------- 1. opening ---------- */
  const stage = $('#stage'), lPhoto = $('#lPhoto'), lFilm = $('#lFilm'), lAir = $('#lAir');
  const [iPhoto, iFilm, iAir] = [lPhoto, lFilm, lAir].map(l => $('img', l));
  const burst = $('#burst'), names = $$('.name'), heroShade = $('#heroShade');
  const cPhoto = $('#cPhoto'), cFilm = $('#cFilm'), cAir = $('#cAir');
  let intro = 0, F = {}, nameH = 0;

  function layoutStage() {
    F.full = { w: vw, h: vh, x: vw / 2, y: vh / 2 };
    const stack = mobile || vw < vh; /* text under the frame instead of beside it */ const sh = safe * .27; F.seed = { w: sh * .8, h: sh, x: vw / 2, y: safe * .5 };
    const ph = stack ? Math.min(safe * .56, vw * .8 * 1.25) : Math.min(vh * .74, vw * .34 * 1.25);
    F.photo = { w: ph * .8, h: ph, x: vw / 2, y: stack ? 76 + ph / 2 : vh * .52 };
    const fw = mobile ? vw - pad * 2 : Math.min(vw * .86, vh * (vh < 500 ? .44 : .56) * 2.39);
    F.film = { w: fw, h: fw / 2.39, x: vw / 2, y: mobile ? safe * .46 : vh * .53 };

    const W600 = 'font-weight:600;font-family:Archivo;', wide = W600 + 'letter-spacing:-.045em;font-stretch:125%';
    const fs = mobile ? (vw - pad * 2) / Math.max(textWidth('Samuel', wide), textWidth('Kopačka', wide)) * .98
                      : (vw - pad * 2) / (textWidth('Samuel', wide) + textWidth('Kopačka', wide) + .3);
    names.forEach(n => n.style.fontSize = fs + 'px'); nameH = names[0].offsetHeight;

    const put = (el, word, css, width, max) => { const s = Math.min(width / textWidth(word, W600 + 'letter-spacing:-.035em;' + css), max); $('h2', el).style.fontSize = s + 'px'; return s; };
    const p = F.photo, f = F.film, S = (el, o) => Object.assign(el.style, { left: '', right: '', top: '', bottom: '', width: '' }, o);
    if (stack) {
      put(cPhoto, 'Photography', 'font-stretch:62%', p.w, 220); S(cPhoto, { left: p.x - p.w / 2 + 'px', width: p.w + 'px', top: p.y + p.h / 2 + 12 + 'px' });
      const s = put(cFilm, 'Cinematography', 'font-stretch:125%', f.w, 260); S(cFilm, { left: f.x - f.w / 2 + 'px', width: f.w + 'px', top: f.y - f.h / 2 - s * 1.25 - 4 + 'px' });
      $('p', cFilm).style.marginTop = f.h + 24 + 'px';
      put(cAir, 'Aerial', '', vw * .62, 160); S(cAir, { left: pad + 'px', right: pad + 'px', bottom: vh - safe + 28 + 'px' });
    } else {
      const col = p.x - p.w / 2 - pad * 2;
      const s0 = put(cPhoto, 'Photography', 'font-stretch:62%', col, 190); S(cPhoto, { left: pad + 'px', width: col + 'px', top: p.y + p.h / 2 - s0 * 1.2 - 80 + 'px' });
      const s = put(cFilm, 'Cinematography', 'font-stretch:125%', f.w, 260); S(cFilm, { left: f.x - f.w / 2 + 'px', width: f.w + 'px', top: f.y - f.h / 2 - s * 1.2 + 'px' });
      $('p', cFilm).style.marginTop = f.h + 22 + 'px'; $('p', cFilm).style.maxWidth = '44em';
      put(cAir, 'Aerial', '', vw * .4, 420); S(cAir, { left: pad + 'px', right: pad + 'px', bottom: vh - safe + 34 + 'px' });
    }
  }

  const word = (el, a) => {               // slide a craft title in from below, a: 0 hidden, 1 shown
    el.style.visibility = a > .001 ? 'visible' : 'hidden';
    $('h2 span', el).style.transform = `translateY(${(1 - a) * 112}%)`;
    const p = $('p', el); p.style.opacity = seg(a, .5, 1);
  };

  let stageWall = LIGHT, stageNav = '#fff', stageClear = true;
  function renderStage(p) {
    const z = calm ? 0 : 1;
    // a) full screen shrinks to a 4:5 photograph, b) shutter closes, c) opens as 2.39:1, d) the drone takes off
    const a = io(seg(p, .02, .2)), close = inn(seg(p, .34, .41)), open = out(seg(p, .41, .52)), fly = io(seg(p, .64, .82));

    let r = intro < 1 ? mix(F.seed, F.full, io(intro)) : mix(F.full, F.photo, a);
    if (close > 0) r = { ...mix(F.photo, { ...F.film, h: 0 }, close), h: F.photo.h * (1 - close) };
    clipTo(lPhoto, close >= 1 ? { w: 0, h: 0, x: 0, y: 0 } : r); cover(iPhoto, { ...r, h: Math.max(r.h, F.photo.h * .55 * (close > 0)) }, 1 + .12 * z * (1 - io(intro)));
    heroShade.style.opacity = io(intro) * (1 - a);

    const fr = { ...F.film, h: F.film.h * open };
    clipTo(lFilm, close < 1 || fly >= 1 ? { w: 0, h: 0, x: 0, y: 0 } : fr); cover(iFilm, F.film, 1.14 - .12 * z * seg(p, .41, .8));
    const ar = mix({ w: 0, h: 0, x: F.film.x, y: F.film.y }, F.full, fly);
    clipTo(lAir, fly <= 0 ? { w: 0, h: 0, x: 0, y: 0 } : ar); cover(iAir, F.full, 1 + z * (1.5 * (1 - fly) + .14 * (1 - seg(p, .8, 1))));

    // the name stretches as the frame opens and condenses as it closes
    const wide = intro < 1 ? io(intro) : 1 - a, gone = inn(seg(p, .08, .19));
    const y0 = safe * .5 - nameH / 2, y1 = safe - nameH - (mobile ? 14 : 10), y = lerp(y0, y1, io(intro)) + gone * (vh - y1 + 20);
    names.forEach(n => { n.style.fontStretch = lerp(62, 125, wide) + '%'; n.style.transform = `translate3d(0,${y}px,0)`; });

    word(cPhoto, out(seg(p, .17, .25)) * (1 - inn(seg(p, .32, .36))));
    word(cFilm, out(seg(p, .44, .54)) * (1 - inn(seg(p, .62, .67))));
    word(cAir, out(seg(p, .78, .88)));

    stageWall = mixC(LIGHT, FILM, seg(p, .37, .45));
    stageClear = true;
    stageNav = intro < 1 || p < .07 || p > .41 ? '#fff' : '#0b0c0d';
  }

  /* ---------- walls: background colour follows the scroll ---------- */
  const wallEls = $$('[data-wall]').map(el => ({ el, c: rgb(el.dataset.wall) }));
  let lastInk = '', lastWall = '';
  function setWall(c) {
    const s = `rgb(${c.map(Math.round)})`; if (s === lastWall) return; lastWall = s;
    root.style.setProperty('--wall', s);
    const ink = lum(c) > .2 ? '#0b0c0d' : '#ffffff'; if (ink !== lastInk) root.style.setProperty('--ink', lastInk = ink);
  }

  /* ---------- 3. reel, 4. retronaut ---------- */
  const reel = $('#reel'), lReel = $('#lReel'), play = $('#play');
  const retro = $('.retro-run'), cinema = $('#cinema'), flood = $('#flood'), wm = $('#wordmark'), wmSub = $('#wordmarkSub'), film = $('#film'), fFrame = $('.film-frame'), stills = $$('.film-frame img'), subs = $$('.subs p'), subBox = $('.subs');
  let Q, wmW, wmH;
  function layoutRetro() {
    const s = Math.min(vh * .62, vw * .84, 620); Q = { s, x: (vw - s) / 2, y: safe * .5 - s * .56 };
    cinema.style.width = cinema.style.height = s + 'px';
    wm.style.fontSize = Math.min((vw - pad * 2) / textWidth('retronaut', 'font-family:Besley;font-weight:700;letter-spacing:-.03em;font-stretch:100%'), vh * .36) + 'px';
    wmW = wm.offsetWidth; wmH = wm.offsetHeight;
    const fw = Math.min(vw - pad * 2, 1180, vh * (vh < 500 ? .46 : .62) * 2.39), fh = fw / 2.39, top = safe * (mobile || vh < 500 ? .4 : .47) - fh / 2;
    Object.assign(fFrame.style, { width: fw + 'px', height: fh + 'px', left: (vw - fw) / 2 + 'px', top: top + 'px' });
    subBox.style.top = top + fh + 26 + 'px';
  }
  function renderRetro(p) {
    const z = seg(p, .1, .34), e = z * z * (3 - 2 * z), s = Math.exp(lerp(0, Math.log(Math.max(vw, vh) / Q.s * 9), e));
    const ox = .3 * Q.s, oy = .37 * Q.s;                              // a point on the cinema screen
    const cx = lerp(Q.x + ox, vw / 2, Math.min(1, e * 1.6)), cy = lerp(Q.y + oy, vh / 2, Math.min(1, e * 1.6));
    cinema.style.transform = `translate3d(${cx - ox * s}px,${cy - oy * s}px,0) scale(${s})`;
    cinema.style.opacity = p < .37 ? out(seg(p, -.05, .04)) : 0;
    flood.style.opacity = seg(p, .29, .34) * (1 - seg(p, .36, .4));    // the screen fills the room, then the lights go down
    const t = inn(seg(p, .1, .22));
    wm.style.transform = `translate3d(${(vw - wmW) / 2}px,${safe - wmH - (mobile ? 110 : 34) + t * vh * .6}px,0)`;
    wmSub.style.opacity = 1 - seg(p, .06, .1); wmSub.style.top = (mobile ? safe - 90 : Q.y - 44) + 'px';
    const on = p > .39; film.style.visibility = on ? 'visible' : 'hidden';
    if (on) {
      const cuts = [.4, .51, .6, .69, 1.0]; let k = 0; while (k < 3 && p >= cuts[k + 1]) k++;
      stills.forEach((im, i) => { im.style.visibility = i === k ? 'visible' : 'hidden'; if (i === k) im.style.transform = `scale(${1.02 + (calm ? 0 : .09) * seg(p, cuts[i], cuts[i + 1])})`; });
      subs.forEach((el, i) => el.style.visibility = i === k ? 'visible' : 'hidden');
      film.style.opacity = seg(p, .39, .42);
    }
    else film.style.opacity = 0;
  }

  /* ---------- 5. archive: a contact sheet on canvas ---------- */
  const arch = $('#archive'), sheet = $('#sheet'), ctx = sheet.getContext('2d'), tiles = $('#tiles'), aHead = $('#archiveHead');
  let G, archP = 0, mouse = null, archLoaded = false, archDirty = true;
  function layoutArchive() {
    const cols = vw < vh * .9 ? 8 : 12, rows = Math.ceil(shots.length / cols), gap = mobile ? 3 : 8;
    const top = 72 + aHead.offsetHeight + (mobile ? 18 : 24), H = safe - top - 24, W = vw - pad * 2;
    const tw = Math.min((W - gap * (cols - 1)) / cols, (H - gap * (rows - 1)) / rows * .8), th = tw * 1.25;
    const gw = tw * cols + gap * (cols - 1), gh = th * rows + gap * (rows - 1), x0 = (vw - gw) / 2, y0 = top + Math.max(0, (H - gh) / 2);
    shots.forEach((s, i) => { s.x = x0 + (i % cols) * (tw + gap); s.y = y0 + Math.floor(i / cols) * (th + gap); });
    G = { tw, th, s0: Math.max(vw / tw, vh / th) * 1.02 };
    const d = Math.min(devicePixelRatio || 1, 2); sheet.width = vw * d; sheet.height = vh * d; G.d = d;
    tiles.innerHTML = shots.map((s, i) => `<button data-i="${i}" aria-label="Open photo: ${s.alt}" style="left:${s.x}px;top:${s.y}px;width:${tw + gap}px;height:${th + gap}px"></button>`).join('');
    archDirty = true;
  }
  // decode off the main thread so the first draw does not drop frames
  const load = async src => { const im = new Image(); im.src = src; await im.decode(); return window.createImageBitmap ? createImageBitmap(im) : im; };
  function loadArchive() {
    archLoaded = true;
    // a few at a time, and draw each one once at 1px, so the graphics card has them before the zoom starts
    const queue = [[shots[startAt], 'big', shots[startAt].full], ...shots.map(s => [s, 'im', s.thumb])];
    const next = async () => { const job = queue.shift(); if (!job) return; const [s, key, src] = job; try { const b = await load(src); ctx.drawImage(b, 0, 0, 1, 1); s[key] = b; archDirty = true; } catch {} requestAnimationFrame(next); };
    for (let i = 0; i < 6; i++) next();
  }
  const crop = (im, x, y, w, h) => {
    const nw = im.naturalWidth || im.width, nh = im.naturalHeight || im.height, k = Math.min(nw / w, nh / h), sw = w * k, sh = h * k;
    ctx.drawImage(im, (nw - sw) / 2, (nh - sh) / 2, sw, sh, x, y, w, h);
  };
  function drawArchive() {
    const t = seg(archP, .06, .8), e = t * t * (3 - 2 * t), s = Math.exp(lerp(Math.log(G.s0), 0, e)), c = shots[startAt];
    const u = (1 / s - 1 / G.s0) / (1 - 1 / G.s0), cx = c.x + G.tw / 2, cy = c.y + G.th / 2, px = lerp(vw / 2, cx, u), py = lerp(vh / 2, cy, u);
    ctx.setTransform(G.d, 0, 0, G.d, 0, 0); ctx.clearRect(0, 0, vw, vh); ctx.imageSmoothingQuality = 'high';
    const ready = t >= 1; let moving = false;
    const order = shots.map((q, i) => {
      let target = 1;
      if (ready && mouse) { const dx = mouse.x - q.x - G.tw / 2, dy = mouse.y - q.y - G.th / 2; target = 1 + 1.15 * Math.exp(-(dx * dx + dy * dy) / (2 * (G.tw * .85) ** 2)); }
      q.z += (target - q.z) * (calm ? 1 : .16); if (Math.abs(target - q.z) > .002) moving = true; else q.z = target;
      return q;
    });
    if (ready && mouse) order.sort((m, n) => m.z - n.z);
    for (const q of order) {
      const w = G.tw * s * q.z, h = G.th * s * q.z, x = (q.x + G.tw / 2 - cx) * s + px - w / 2, y = (q.y + G.th / 2 - cy) * s + py - h / 2;
      if (x > vw || y > vh || x + w < 0 || y + h < 0) continue;
      const im = q.big && w > 300 ? q.big : q.im;
      if (im) crop(im, x, y, w, h); else { ctx.fillStyle = 'rgba(11,12,13,.08)'; ctx.fillRect(x, y, w, h); }
    }
    aHead.style.opacity = seg(archP, .72, .82); tiles.classList.toggle('on', ready);
    archDirty = moving;
  }
  tiles.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse = { x: e.clientX, y: e.clientY - sheet.getBoundingClientRect().top }; archDirty = true; } });
  tiles.addEventListener('pointerleave', () => { mouse = null; archDirty = true; });
  tiles.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { const q = shots[e.target.dataset.i]; mouse = { x: q.x + G.tw / 2, y: q.y + G.th / 2 }; archDirty = true; } });
  tiles.addEventListener('focusout', () => { mouse = null; archDirty = true; });

  /* ---------- draw everything for the current scroll position ---------- */
  const prog = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - vh)); };
  const near = r => r.bottom > -vh * .3 && r.top < vh * 1.3;
  const stageSec = $('#top'), nav = $('#nav'), contactTitle = $('#contactTitle');
  let lastY = 0, navAway = false;

  function render() {
    const y = scrollY;
    const st = stageSec.getBoundingClientRect();
    let wall, navInk = '', clear = false;
    if (near(st)) renderStage(prog(stageSec));
    wall = stageWall;
    if (st.bottom > 30) { navInk = stageNav; clear = true; }

    for (const w of wallEls) { const k = seg(w.el.getBoundingClientRect().top / vh, .8, .35); if (k <= 0) break; wall = mixC(wall, w.c, k); }
    setWall(wall);

    for (const w of works) {
      const r = w.fig.getBoundingClientRect(); if (!near(r)) continue;
      const a = calm ? 1 : out(seg(r.top / vh, 1, .28)), pass = clamp((vh - r.top) / (vh + r.height));
      w.fig.style.clipPath = `inset(${(1 - a) * 34}% 0)`;
      w.img.style.transform = calm ? '' : `translate3d(0,${(pass - .5) * 7}%,0) scale(1.09)`;
      w.h3.style.fontStretch = lerp(62, w.wide ? 125 : 100, a) + '%';
    }

    const rr = reel.getBoundingClientRect();
    if (near(rr)) {
      const p = clamp((vh * .5 - rr.top) / (rr.height - vh * .8)), k = io(seg(p, .02, .62)), w = lerp(vw * .3, vw, k);
      const hEnd = mobile ? Math.min(vh, vw * 1.25) : vh, h = lerp(w / 2.39, hEnd, k);
      clipTo(lReel, { w, h, x: vw / 2, y: vh / 2 });
      // the video box always covers the frame at its own 2.39:1 shape, scaled so nothing re-flows
      const s = Math.max(w / vw, h / (vw / 2.39)); reelVideo.style.width = vw + 'px'; reelVideo.style.height = vw / 2.39 + 'px'; reelVideo.style.transformOrigin = '0 0';
      reelVideo.style.transform = `translate3d(${(vw - vw * s) / 2}px,${(vh - vw / 2.39 * s) / 2}px,0) scale(${s})`;
      if (reelVideo.paused && !calm && !$('#player').open) reelVideo.play().catch(() => {});
      if (rr.top < 40 && rr.bottom > 30) { clear = true; navInk = '#fff'; }
    } else if (!reelVideo.paused) reelVideo.pause();

    const re = retro.getBoundingClientRect(); if (near(re)) renderRetro(prog(retro));
    if (re.top < 40 && re.bottom > vh * .5) { clear = true; const p = prog(retro); navInk = p > .27 && p < .38 ? '#0b0c0d' : '#fff'; }

    const ac = arch.getBoundingClientRect();
    if (ac.top < vh * 4 && !archLoaded) loadArchive();
    if (near(ac)) { archP = prog(arch); archDirty = true; if (ac.top < 40 && archP < .5) { clear = true; navInk = '#0b0c0d'; } }

    const ct = contactTitle.getBoundingClientRect(); if (ct.top < vh * 1.1) contactTitle.style.fontStretch = lerp(62, 125, calm ? 1 : out(seg(ct.top / vh, 1, .25))) + '%';

    if (Math.abs(y - lastY) > 4) { navAway = y > lastY && y > vh * .5; lastY = y; }
    nav.classList.toggle('away', navAway); nav.classList.toggle('clear', clear);
    nav.style.setProperty('--nav', navInk || 'var(--ink)');
  }

  /* ---------- layout ---------- */
  function layout() {
    vw = root.clientWidth; vh = stage.clientHeight; safe = Math.min(innerHeight, vh); pad = parseFloat(getComputedStyle(nav).paddingLeft); mobile = vw <= 760;
    layoutStage(); layoutRetro(); layoutArchive(); splitLines();
    contactTitle.style.fontSize = Math.min((vw - pad * 2) / textWidth('Let’s shoot', 'font-family:Archivo;font-weight:600;letter-spacing:-.035em;font-stretch:125%'), 300) + 'px';
    render();
  }
  // Break the intro sentence into real lines so each one can slide up on its own
  const about = $('#about'), aboutText = about.textContent; about.setAttribute('aria-label', aboutText);
  function splitLines() {
    about.innerHTML = aboutText.split(' ').map(w => `<i style="font-style:normal">${w}</i>`).join(' ');
    const L = []; let top = null; $$('i', about).forEach(i => { if (top === null || Math.abs(i.offsetTop - top) > 6) { L.push([]); top = i.offsetTop; } L.at(-1).push(i.textContent); });
    about.innerHTML = L.map((l, i) => `<span class="ln" aria-hidden="true"><span style="transition-delay:${i * 90}ms">${l.join(' ')}</span></span>`).join('');
  }
  new IntersectionObserver(e => about.classList.toggle('in', e[0].isIntersecting || about.classList.contains('in')), { threshold: .3 }).observe(about);

  /* ---------- smooth scroll ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const lenis = !calm && window.Lenis ? new Lenis({ lerp: .11, wheelMultiplier: .95 }) : null;
  const go = (el, now) => { const y = el.id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY + (el.id === 'archive' ? el.offsetHeight - vh : 0); lenis ? lenis.scrollTo(y, { immediate: now, duration: 1.8, easing: io, force: true }) : scrollTo(0, y); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return; const el = $(a.getAttribute('href')); if (!el) return;
    e.preventDefault(); menu(false); endIntro(); go(el); history.replaceState(null, '', el.id === 'top' ? location.pathname : '#' + el.id);
  });
  const toggle = $('#navToggle');
  function menu(on) { body.classList.toggle('menu-open', on); toggle.setAttribute('aria-expanded', on); toggle.textContent = on ? 'Close' : 'Menu'; if (lenis && intro >= 1) on ? lenis.stop() : lenis.start(); }
  toggle.onclick = () => menu(!body.classList.contains('menu-open'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('menu-open')) { menu(false); toggle.focus(); } });

  /* ---------- splash: a burst of photographs, then the frame opens ---------- */
  let introDone = false, introStart = 0;
  function endIntro() { if (introDone) return; introDone = true; intro = 1; burst.remove(); body.classList.remove('is-intro'); lenis && lenis.start(); layout(); [iFilm, iAir].forEach(i => i.decode().catch(() => {})); }
  async function splash() {
    lenis && lenis.stop();
    const ids = ['37', '01', '78', '15', '33', '50', '09', '62', '10', '00', '26', '58', '24', '68', '11'].filter(i => shots.some(s => s.id === i));
    const ims = ids.map(i => { const im = new Image(); im.alt = ''; im.src = `photos/archive/thumbs/${i}.webp`; im.style.visibility = 'hidden'; burst.append(im); return im; });
    iPhoto.style.opacity = 0; body.classList.add('ready');   // the name is there at once, photos follow when loaded
    const timeout = new Promise(r => setTimeout(r, 5000));
    await Promise.race([Promise.allSettled([iPhoto.decode(), ...ims.map(i => i.decode())]), timeout]);
    iPhoto.style.opacity = 1; layout();
    if (location.hash && $(location.hash)) { endIntro(); go($(location.hash), true); return; }
    if (calm) return endIntro();
    ims.forEach(im => { im.dataset.focus = '.5,.5'; cover(im, F.seed, 1.03); });
    for (const ev of ['pointerdown', 'keydown', 'wheel']) addEventListener(ev, () => { if (!introStart && !introDone) introStart = performance.now(); }, { once: true, passive: true });
    let gap = 210;
    for (const im of ims) { if (introStart || introDone) break; ims.forEach(o => o.style.visibility = o === im ? 'visible' : 'hidden'); await new Promise(r => setTimeout(r, gap)); gap = Math.max(75, gap * .88); }
    ims.forEach(o => o.style.visibility = 'hidden');
    if (!introDone) introStart = introStart || performance.now();
  }

  /* ---------- main loop ---------- */
  let dirty = true;
  addEventListener('scroll', () => dirty = true, { passive: true });
  let rw = 0; addEventListener('resize', () => { if (innerWidth === rw && matchMedia('(pointer: coarse)').matches) return; rw = innerWidth; layout(); }); rw = innerWidth;
  function tick(t) {
    lenis && lenis.raf(t);
    if (introStart && !introDone) { intro = clamp((performance.now() - introStart) / 1700); dirty = true; if (intro >= 1) endIntro(); }
    if (dirty) { dirty = false; render(); }
    if (archDirty && G && near(arch.getBoundingClientRect())) drawArchive();
    requestAnimationFrame(tick);
  }

  /* ---------- photo viewer ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap'); let cur = 0;
  function show(i, from) {
    cur = (i + shots.length) % shots.length; const s = shots[cur];
    lbImg.src = s.full; lbImg.alt = s.alt; lbCap.textContent = s.alt;
    if (calm) return;
    lbImg.decode().catch(() => {}).then(() => {
      if (from) { const b = lbImg.getBoundingClientRect(), k = from.height / b.height; lbImg.animate([{ transform: `translate(${from.left + from.width / 2 - b.left - b.width / 2}px,${from.top + from.height / 2 - b.top - b.height / 2}px) scale(${k})` }, { transform: 'none' }], { duration: 750, easing: 'cubic-bezier(.2,.7,.1,1)' }); }
      else lbImg.animate([{ clipPath: 'inset(50% 0)' }, { clipPath: 'inset(0)' }], { duration: 480, easing: 'cubic-bezier(.2,.7,.1,1)' });
    });
  }
  const hold = on => lenis && (on ? lenis.stop() : lenis.start());
  tiles.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const r = b.getBoundingClientRect(); lb.showModal(); hold(true); show(+b.dataset.i, r); });
  $('#lbPrev').onclick = () => show(cur - 1); $('#lbNext').onclick = () => show(cur + 1); $('#lbClose').onclick = () => lb.close();
  lb.addEventListener('close', () => hold(false));
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  let sx = null; lbImg.addEventListener('pointerdown', e => sx = e.clientX); lbImg.addEventListener('dragstart', e => e.preventDefault()); lbImg.style.touchAction = 'pan-y pinch-zoom';
  lbImg.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 40) show(cur + (e.clientX < sx ? 1 : -1)); sx = null; });

  /* ---------- reel player ---------- */
  const player = $('#player'), pv = $('#playerVideo');
  play.onclick = () => { pv.src = C.reel.video; pv.poster = C.reel.poster; player.showModal(); hold(true); reelVideo.pause(); pv.play().catch(() => {}); };
  $('#playerClose').onclick = () => player.close();
  player.addEventListener('close', () => { pv.pause(); hold(false); dirty = true; });

  /* ---------- contact form ---------- */
  const form = $('#form'), note = $('#formNote'), btn = $('.btn', form);
  const rules = { name: ['e-name', v => v.trim() ? '' : 'Add your name.'], email: ['e-email', v => /^\S+@\S+\.\S+$/.test(v) ? '' : 'Add an email address Samuel can reply to.'], message: ['e-msg', v => v.trim() ? '' : 'Add a few words about the job.'] };
  const check = n => { const f = form.elements[n], [id, fn] = rules[n], m = fn(f.value); $('#' + id).textContent = m; f.setAttribute('aria-invalid', !!m); f.setAttribute('aria-describedby', id); return !m; };
  Object.keys(rules).forEach(n => form.elements[n].addEventListener('input', () => form.elements[n].getAttribute('aria-invalid') === 'true' && check(n)));
  form.addEventListener('submit', async e => {
    e.preventDefault(); note.textContent = '';
    const bad = Object.keys(rules).filter(n => !check(n)); if (bad.length) return form.elements[bad[0]].focus();
    const d = new FormData(form);
    if (C.formEndpoint) {
      btn.disabled = true; note.textContent = 'Sending your message.';
      try { const r = await fetch(C.formEndpoint, { method: 'POST', body: d, headers: { Accept: 'application/json' } }); if (!r.ok) throw 0; form.reset(); note.textContent = 'Message sent. Samuel will reply by email.'; }
      catch { note.innerHTML = `The message did not go through. Try again, or <a href="https://ig.me/m/${C.instagram}" target="_blank" rel="noopener">write to Samuel on Instagram</a>.`; }
      btn.disabled = false; return;
    }
    const text = `${d.get('type')}\n\n${d.get('message')}\n\n${d.get('name')}, ${d.get('email')}`;
    const link = `<a href="https://ig.me/m/${C.instagram}" target="_blank" rel="noopener">Open Instagram</a>`;
    try { await navigator.clipboard.writeText(text); note.innerHTML = `Your message is copied, but not sent yet. ${link} and paste it to Samuel.`; }
    catch { note.innerHTML = `Your message is not sent yet. ${link} and write to Samuel there.`; }
  });

  /* ---------- start ---------- */
  Promise.all(['600 20px Archivo', '700 20px Besley'].map(f => document.fonts.load(f, 'Kopačka'))).catch(() => {}).then(() => { layout(); requestAnimationFrame(tick); splash(); });
})();
