/* Physiotherapy Modalities Atlas user-manual book: two-page spreads with 3D page turns (one page on narrow screens), contents, language switch,
   print, full screen, sound, picture / page / clip viewer with zoom and pan. Right-to-left editions turn the other way. */
(function () {
  const B = window.BOOK, L = B.L, rtl = B.dir === 'rtl', S = window.BookSound || {flip() {}, tick() {}, set() {}, on: false};
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PW = 794, PH = 1123;
  const src = $$('#pages > .pg'); const N = src.length;
  // ---- clip buttons on pictures that have a matching screen recording
  src.forEach(pg => $$('.shot[data-shot]', pg).forEach(sh => { const c = B.clips && B.clips[sh.dataset.shot]; if (!c) return;
    const b = document.createElement('button'); b.className = 'clipb'; b.type = 'button'; b.dataset.clip = c; b.textContent = L.clip; sh.appendChild(b); }));
  // ---- spreads: cover alone, inner pages in pairs (a blank page keeps the back cover alone), back cover alone
  const blank = document.createElement('section'); blank.className = 'pg blank';
  blank.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-items:center;opacity:.08">' + B.mark + '</div>';
  const pageEl = (i) => i === -1 ? blank : src[i];
  const inner = []; for (let i = 1; i < N - 1; i++) inner.push(i); if (inner.length % 2) inner.push(-1);
  const spreads = [[null, 0]]; for (let i = 0; i < inner.length; i += 2) spreads.push([inner[i], inner[i + 1]]); spreads.push([N - 1, null]);
  const spreadOf = (p) => spreads.findIndex(s => s[0] === p || s[1] === p);
  // ---- elements
  const book = $('.bk-book'), slot = {L: $('.slot.L'), R: $('.slot.R')}, leaf = $('.leaf'), leafF = $('.leaf .f'), leafB = $('.leaf .b');
  const prevB = $('.navb.prev'), nextB = $('.navb.next'), sl = $('.bk-sl'), pgLab = $('.bk-pg'), chap = $('.bk-chap');
  let mode = 'spread', idx = 0, busy = false;
  const sides = (k) => { const s = spreads[k]; return rtl ? {L: s[1], R: s[0]} : {L: s[0], R: s[1]}; };
  function fill(el, p) {
    el.textContent = ''; el.classList.toggle('empty', p == null); if (p == null) return;
    const c = pageEl(p).cloneNode(true); c.dataset.p = p; el.appendChild(c);
  }
  const firstPage = () => mode === 'spread' ? (spreads[idx][0] ?? spreads[idx][1]) : idx;
  function render() {
    book.className = 'bk-book ' + mode;
    if (mode === 'spread') { const s = sides(idx); fill(slot.L, s.L); fill(slot.R, s.R); slot.L.style.display = ''; }
    else { fill(slot.R, idx); slot.L.style.display = 'none'; }
    ui();
  }
  function ui() {
    const max = mode === 'spread' ? spreads.length - 1 : N - 1;
    const back = rtl ? nextB : prevB, fwd = rtl ? prevB : nextB; // buttons sit on screen sides; in RTL the right button goes back
    back.disabled = idx <= 0; fwd.disabled = idx >= max;
    sl.max = max; sl.value = idx; sl.style.setProperty('--p', (max ? idx / max * 100 : 0) + '%');
    let ps = mode === 'spread' ? spreads[idx].filter(p => p != null && p >= 0) : [idx]; ps = ps.map(p => p + 1);
    pgLab.textContent = (ps.length > 1 ? L.pages : L.page).replace('{a}', ps[0]).replace('{b}', ps[ps.length - 1]).replace('{n}', N);
    const fp = firstPage(); const t = B.pages[fp >= 0 ? fp : Math.max(0, fp)]; chap.textContent = t ? t.title : '';
    $$('.bk-toc li button').forEach(b => b.classList.toggle('on', ps.includes(+b.dataset.p + 1)));
    try { history.replaceState(null, '', '#p=' + ps[0]); } catch {}
  }
  // ---- fit to the window
  function fit() {
    const W = innerWidth, H = innerHeight - 58 - 52; const wide = W / H > 1.05 && W >= 880;
    const nm = wide ? 'spread' : 'single';
    if (nm !== mode) { const p = firstPage(); mode = nm; idx = mode === 'spread' ? Math.max(0, spreadOf(p < 0 ? N - 2 : p)) : Math.max(0, p); render(); }
    const pad = W < 720 ? 64 : 140; const bw = mode === 'spread' ? 2 * PW : PW;
    const s = Math.min((W - pad) / bw, (H - 26) / PH);
    book.style.width = bw + 'px'; book.style.height = PH + 'px'; book.style.transform = `scale(${s})`;
    book.style.margin = `${-(PH * (1 - s)) / 2}px ${-(bw * (1 - s)) / 2}px`;
  }
  // ---- page turn
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function animate(a0, a1, dur, done) {
    const t0 = performance.now();
    const step = (now) => { const t = Math.min(1, (now - t0) / dur), e = ease(t); leaf.style.transform = `rotateY(${a0 + (a1 - a0) * e}deg)`;
      leaf.style.setProperty('--shade', (Math.sin(e * Math.PI) * 0.85).toFixed(3)); if (t < 1) requestAnimationFrame(step); else done(); };
    requestAnimationFrame(step);
  }
  let pending = 0;
  function go(d, fast) {
    if (busy) { pending = d; return; } const max = mode === 'spread' ? spreads.length - 1 : N - 1; const ni = idx + d; if (ni < 0 || ni > max) return;
    if (reduced) { idx = ni; render(); S.tick(1200); return; }
    busy = true; S.flip(fast ? 1.6 : 1); const dur = fast ? 420 : 760;
    if (mode === 'spread') {
      const cur = sides(idx), nxt = sides(ni); const fromR = (d > 0) !== rtl; const X = fromR ? 'R' : 'L', O = fromR ? 'L' : 'R';
      fill(slot[X], nxt[X]); fill(leafF, cur[X]); fill(leafB, nxt[O]);
      leaf.classList.toggle('fromL', !fromR); leaf.style.left = (fromR ? PW : 0) + 'px'; leaf.style.transformOrigin = fromR ? '0 50%' : '100% 50%';
      leafF.classList.toggle('blankface', cur[X] == null); leafB.style.visibility = nxt[O] == null ? 'hidden' : '';
      leafF.style.visibility = cur[X] == null ? 'hidden' : '';
      leaf.classList.add('on');
      animate(0, fromR ? -180 : 180, dur, () => { fill(slot[O], nxt[O]); leaf.classList.remove('on'); leaf.style.transform = ''; idx = ni; busy = false; ui(); queued(); });
    } else {
      const fwd = d > 0, origin = rtl ? '100% 50%' : '0 50%', sgn = rtl ? 1 : -1;
      leaf.style.left = '0px'; leaf.style.transformOrigin = origin; leaf.classList.toggle('fromL', rtl); leafB.style.visibility = ''; leafF.style.visibility = '';
      if (fwd) { fill(leafF, idx); leafB.textContent = ''; fill(slot.R, ni); leaf.classList.add('on'); animate(0, 180 * sgn, dur, end); }
      else { fill(leafF, ni); leafB.textContent = ''; leaf.classList.add('on'); animate(180 * sgn, 0, dur, () => { fill(slot.R, ni); end(); }); }
      function end() { leaf.classList.remove('on'); leaf.style.transform = ''; idx = ni; busy = false; ui(); queued(); }
    }
  }
  function queued() { if (pending) { const d = pending; pending = 0; go(d, true); } }
  function jump(p) { const k = mode === 'spread' ? Math.max(0, spreadOf(p)) : p; if (k === idx) return; const d = k - idx;
    if (Math.abs(d) === 1) return go(d); idx = k; render(); S.flip(1.8); }
  const next = () => go(1), prev = () => go(-1);
  // buttons on the screen edges: the left one goes back in LTR and forward in RTL
  prevB.onclick = () => rtl ? next() : prev(); nextB.onclick = () => rtl ? prev() : next();
  sl.oninput = () => { const k = +sl.value; const ps = mode === 'spread' ? spreads[k].filter(p => p != null && p >= 0) : [k]; pgLab.textContent = L.goto.replace('{a}', ps[0] + 1); };
  sl.onchange = () => { const k = +sl.value; if (k !== idx) { idx = k; render(); S.flip(1.8); } };
  addEventListener('keydown', (e) => {
    if (e.target.closest('input,textarea') && e.target !== sl) return;
    if (e.key === 'Escape') { closeAll(); return; }
    if ($('.lb.on')) return;
    const k = e.key; if (k === 'ArrowRight') { e.preventDefault(); rtl ? prev() : next(); } else if (k === 'ArrowLeft') { e.preventDefault(); rtl ? next() : prev(); }
    else if (k === 'PageDown' || k === ' ') { e.preventDefault(); next(); } else if (k === 'PageUp') { e.preventDefault(); prev(); }
    else if (k === 'Home') { idx = 0; render(); } else if (k === 'End') { idx = mode === 'spread' ? spreads.length - 1 : N - 1; render(); }
  });
  // swipe
  let sx = null, sy = 0, moved = false;
  const stage = $('.bk-stage');
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; sx = e.clientX; sy = e.clientY; moved = false; });
  stage.addEventListener('pointermove', (e) => { if (sx != null && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) moved = true; });
  stage.addEventListener('pointerup', (e) => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) { (dx < 0) !== rtl ? next() : prev(); } });
  // ---- pictures, pages and clips in the viewer
  const lb = $('.lb'), lbc = $('.lb-c'), lbCap = $('.lb-cap'); let vs = {s: 1, x: 0, y: 0}, cw = 0, ch = 0;
  const apply = () => { lbc.style.transform = `translate(${vs.x}px,${vs.y}px) scale(${vs.s})`; };
  function fitLb() { const W = innerWidth, H = innerHeight; const s = Math.min((W * 0.94) / cw, (H * 0.86) / ch, 4); vs = {s, x: (W - cw * s) / 2, y: (H - ch * s) / 2 - 8}; apply(); }
  function openLb(node, w, h, cap) { lbc.textContent = ''; lbc.appendChild(node); cw = w; ch = h; lbCap.textContent = cap || ''; lb.classList.add('on'); fitLb(); S.tick(2200); }
  function openImg(img) { const cap = img.closest('.shot')?.nextElementSibling?.classList.contains('cap') ? img.closest('.shot').nextElementSibling.textContent : '';
    const im = new Image(); im.src = img.currentSrc || img.src; const go2 = () => openLb(im, im.naturalWidth, im.naturalHeight, cap); im.complete ? go2() : (im.onload = go2); }
  function openPage(p) { const c = pageEl(p).cloneNode(true); openLb(c, PW, PH, B.pages[p] ? B.pages[p].title : ''); }
  function openClip(url, cap) { const v = document.createElement('video'); v.src = url; v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true; v.controls = true;
    v.addEventListener('loadedmetadata', () => { cw = v.videoWidth; ch = v.videoHeight; fitLb(); }); openLb(v, 1280, 720, cap); }
  book.addEventListener('click', (e) => {
    if (moved || busy) return; const cb = e.target.closest('.clipb'); if (cb) { e.stopPropagation(); const cap = cb.closest('.shot')?.nextElementSibling?.textContent || ''; openClip(cb.dataset.clip, cap); return; }
    const img = e.target.closest('.shot img'); if (img) { openImg(img); return; }
    const pg = e.target.closest('.pg'); if (pg && pg.dataset.p != null) openPage(+pg.dataset.p);
  });
  // pan / zoom
  let pts = new Map(), last = null, pinch = null;
  lb.addEventListener('pointerdown', (e) => { if (e.target.closest('.lb-bar') || e.target.tagName === 'VIDEO' && e.offsetY > e.target.clientHeight - 48) return; lb.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = {d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: vs.s}; } });
  lb.addEventListener('pointermove', (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()]; const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2; zoomAt(cx, cy, pinch.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d / vs.s); return; }
    if (last) { vs.x += e.clientX - last[0]; vs.y += e.clientY - last[1]; last = [e.clientX, e.clientY]; apply(); } });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) last = null; };
  lb.addEventListener('pointerup', up); lb.addEventListener('pointercancel', up);
  function zoomAt(px, py, k) { const ns = Math.min(8, Math.max(0.1, vs.s * k)); const f = ns / vs.s; vs.x = px - (px - vs.x) * f; vs.y = py - (py - vs.y) * f; vs.s = ns; apply(); }
  lb.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0015)); }, {passive: false});
  lb.addEventListener('dblclick', (e) => { if (e.target.tagName === 'VIDEO') return; zoomAt(e.clientX, e.clientY, vs.s < 1.5 ? 2 : 0.5); });
  $('.lb [data-a=zin]').onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, 1.4);
  $('.lb [data-a=zout]').onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, 1 / 1.4);
  $('.lb [data-a=fit]').onclick = fitLb;
  $('.lb [data-a=close]').onclick = () => closeAll();
  // ---- contents, languages, scrim
  const toc = $('.bk-toc'), langs = $('.bk-langs'), scrim = $('.scrim');
  $('.bk-toc ol').innerHTML = B.pages.map((p, i) => `<li><button data-p="${i}"><span class="n">${i + 1}</span><span class="t">${esc(p.title || (i === 0 ? L.cover : i === N - 1 ? L.backc : ''))}</span></button></li>`).join('');
  $$('.bk-toc li button').forEach(b => b.onclick = () => { closeAll(); jump(+b.dataset.p); });
  function closeAll() { toc.classList.remove('on'); langs.classList.remove('on'); scrim.classList.remove('on'); lb.classList.remove('on'); const v = $('video', lbc); if (v) v.pause(); }
  $('[data-a=toc]').onclick = () => { const o = !toc.classList.contains('on'); closeAll(); if (o) { toc.classList.add('on'); scrim.classList.add('on'); S.tick(); } };
  $('[data-a=toc-x]').onclick = closeAll; scrim.onclick = closeAll;
  $('[data-a=lang]').onclick = (e) => { e.stopPropagation(); const o = !langs.classList.contains('on'); closeAll(); if (o) { langs.classList.add('on'); scrim.classList.add('on'); S.tick(); } };
  $$('.bk-langs a').forEach(a => a.onclick = (e) => { e.preventDefault(); location.href = a.getAttribute('href') + '#p=' + (firstPage() + 1); });
  $('[data-a=print]').onclick = () => { closeAll(); toast(L.printing); setTimeout(() => print(), 300); };
  const fsB = $('[data-a=fs]'); fsB.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => toast(L.nofs)); };
  document.addEventListener('fullscreenchange', () => fsB.classList.toggle('on', !!document.fullscreenElement));
  const sB = $('[data-a=snd]'); const sSync = () => { sB.classList.toggle('off', !S.on); sB.title = S.on ? L.mute : L.unmute; }; sSync();
  sB.onclick = () => { S.set(!S.on); sSync(); S.tick(); toast(S.on ? L.sndOn : L.sndOff); };
  function toast(t) { const el = $('.toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 1800); }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])); }
  // ---- start
  addEventListener('resize', () => { fit(); if (lb.classList.contains('on')) fitLb(); });
  const h = /#p=(\d+)/.exec(location.hash); const p0 = h ? Math.min(N - 1, Math.max(0, +h[1] - 1)) : 0;
  fit(); idx = mode === 'spread' ? Math.max(0, spreadOf(p0)) : p0; render(); fit();
  const intro = $('.intro'); const done = () => intro && intro.classList.add('off');
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(done, 350)); setTimeout(done, 2500);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('../sw.js').catch(() => {});
})();
