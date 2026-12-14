/* Start screen: language wheel, 3D book cover, open-the-book transition, app QR code, animated waveform background, sound. Developer: Firas Wahbeh.Syria */
(function () {
  const ST = window.START, S = window.BookSound || {tick() {}, chime() {}, pad() {}, set() {}, on: false};
  const $ = (s) => document.querySelector(s);
  const langs = ST.langs; const KEY = 'ptx.book.lang';
  let cur = (() => { try { const v = localStorage.getItem(KEY); if (v && langs.some(l => l.code === v)) return v; } catch {}
    const n = (navigator.language || 'en').slice(0, 2).toLowerCase(); return langs.some(l => l.code === n) ? n : 'en'; })();
  let pos = langs.findIndex(l => l.code === cur), target = pos, vel = 0, drag = null, moved = false, lastTick = Math.round(pos);
  const wheel = $('.wheel'), items = langs.map(l => { const d = document.createElement('div'); d.className = 'it'; d.lang = l.code; d.dir = l.dir; d.innerHTML = `<span>${l.name}</span><i>${l.code.toUpperCase()}</i>`; wheel.appendChild(d); return d; });
  const ROW = 46, n = langs.length;
  function layout() {
    items.forEach((el, i) => { let d = i - pos; d = ((d % n) + n + n / 2) % n - n / 2; // wrap around
      const a = d * 24, y = Math.sin(a * Math.PI / 180) * ROW * 2.4, z = (Math.cos(a * Math.PI / 180) - 1) * 90, o = Math.max(0, 1 - Math.abs(d) * 0.34);
      el.style.transform = `translateY(${y}px) translateZ(${z}px) rotateX(${-a}deg)`; el.style.opacity = o.toFixed(3);
      el.style.color = Math.abs(d) < 0.5 ? '#fff' : '#9fb3c3'; el.style.visibility = Math.abs(d) > 2.6 ? 'hidden' : ''; });
  }
  function loop() {
    if (!drag) { const diff = target - pos; vel = vel * 0.8 + diff * 0.12; pos += vel; if (Math.abs(diff) < 0.001 && Math.abs(vel) < 0.001) { pos = target; } }
    const r = Math.round(pos); if (r !== lastTick) { lastTick = r; S.tick(1500 + ((r % n) + n) % n * 60); }
    layout(); const k = ((Math.round(pos) % n) + n) % n; if (langs[k].code !== cur) setLang(langs[k].code);
    requestAnimationFrame(loop);
  }
  wheel.addEventListener('pointerdown', (e) => { wheel.setPointerCapture(e.pointerId); drag = {y: e.clientY, p: pos, t: performance.now(), v: 0}; moved = false; wheel.focus(); });
  wheel.addEventListener('pointermove', (e) => { if (!drag) return; if (Math.abs(e.clientY - drag.y) > 5) moved = true; const np = drag.p - (e.clientY - drag.y) / (ROW * 1.15); const now = performance.now(); drag.v = (np - pos) / Math.max(1, now - drag.t) * 16; drag.t = now; pos = np; });
  const end = () => { if (!drag) return; target = Math.round(pos + drag.v * 6); vel = 0; drag = null; };
  wheel.addEventListener('pointerup', end); wheel.addEventListener('pointercancel', end);
  wheel.addEventListener('wheel', (e) => { e.preventDefault(); target = Math.round(target + Math.sign(e.deltaY)); }, {passive: false});
  wheel.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { target = Math.round(target) + 1; e.preventDefault(); } else if (e.key === 'ArrowUp') { target = Math.round(target) - 1; e.preventDefault(); } else if (e.key === 'Enter') openBook(); });
  wheel.addEventListener('click', (e) => { if (moved) return; const r = wheel.getBoundingClientRect(); const dy = e.clientY - (r.top + r.height / 2); if (Math.abs(dy) > ROW / 2) target = Math.round(target + Math.round(dy / (ROW * 1.05))); });
  // ---- texts, cover and direction follow the selected language
  const front = $('.book3d .front'); let imA = front.querySelector('img');
  function setLang(code) {
    cur = code; const L = langs.find(l => l.code === code); try { localStorage.setItem(KEY, code); } catch {}
    document.documentElement.lang = code; document.body.classList.toggle('rtl', L.dir === 'rtl');
    for (const k of ['title', 'sub', 'ed', 'choose', 'roll', 'open', 'get', 'scan', 'apk', 'pages', 'foot']) { const el = document.querySelector(`[data-t=${k}]`); if (el) el.innerHTML = L.s[k]; }
    document.querySelectorAll('[data-dir]').forEach(el => el.dir = L.dir);
    $('[data-a=fs]').title = L.s.fs; $('[data-a=snd]').title = L.s.snd; wheel.setAttribute('aria-label', L.s.choose);
    document.title = L.s.title + ' · Physiotherapy Modalities Atlas';
    const im = new Image(); im.className = 'nx'; im.alt = ''; im.src = code + '/cover.webp'; front.appendChild(im);
    im.onload = () => { requestAnimationFrame(() => { im.classList.remove('nx'); const old = imA; imA = im; setTimeout(() => old && old.remove(), 600); }); };
  }
  // ---- open the book
  function openBook() { const b = $('.book3d'); b.classList.add('opening'); S.chime(); setTimeout(() => $('.fade').classList.add('on'), 650); setTimeout(() => { location.href = cur + '/index.html'; }, 1050); }
  $('.open').onclick = openBook;
  // ---- app link and QR
  const appRel = 'app/index.html';
  const url = ST.appUrl || new URL(appRel, location.href).href; const a = $('.app a.web'); a.href = ST.appUrl || appRel; a.textContent = url.replace(/^https?:\/\//, '').replace(/^file:\/\/\/?/, '');
  try { const q = qrcode(0, 'M'); q.addData(url); q.make(); $('.qr').innerHTML = q.createSvgTag({cellSize: 4, margin: 0, scalable: true}); } catch (e) { $('.qr').style.display = 'none'; }
  // ---- tools
  const fsB = $('[data-a=fs]'); fsB.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); };
  document.addEventListener('fullscreenchange', () => fsB.classList.toggle('on', !!document.fullscreenElement));
  const sB = $('[data-a=snd]'); const sSync = () => sB.classList.toggle('off', !S.on); sSync();
  sB.onclick = () => { S.set(!S.on); sSync(); if (S.on) { S.pad(); S.tick(); } };
  S.pad();
  // ---- background: slow therapeutic waveforms drifting like an oscilloscope
  const cv = $('#bg'), x = cv.getContext('2d'); const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const knee = (t, k) => { const u = ((t % 1) + 1) % 1; if (k % 3 === 0) return 30 + 26 * Math.sin(u * Math.PI * 8); if (k % 3 === 1) { const p = (u * 6) % 1; return 30 + (p < 0.08 ? 34 : p < 0.16 ? -10 : 0); } return 30 + 28 * Math.sin(u * Math.PI * 40) * Math.cos(u * Math.PI * 4); };
  function draw(ms) {
    const W = cv.width = innerWidth * devicePixelRatio, H = cv.height = innerHeight * devicePixelRatio; const t = ms / 1000;
    const g = x.createRadialGradient(W * 0.68, H * 0.45, 0, W * 0.68, H * 0.45, Math.max(W, H) * 0.7); g.addColorStop(0, '#0f2738'); g.addColorStop(0.5, '#0a1724'); g.addColorStop(1, '#060d16'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.lineWidth = devicePixelRatio; x.strokeStyle = 'rgba(56,214,255,.045)';
    for (let gx = 0; gx < W; gx += 64 * devicePixelRatio) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
    for (let gy = 0; gy < H; gy += 64 * devicePixelRatio) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
    for (let k = 0; k < 6; k++) {
      const off = k * 0.17 + t * (0.018 + k * 0.004), amp = H * (0.0022 + k * 0.0004), base = H * (0.36 + k * 0.085);
      x.beginPath(); for (let px = 0; px <= W; px += 6 * devicePixelRatio) { const v = knee(px / W * 1.6 + off, k); const y = base - v * amp * 3; px ? x.lineTo(px, y) : x.moveTo(px, y); }
      x.strokeStyle = `rgba(${k % 2 ? '58,160,255' : '56,214,255'},${0.05 + k * 0.012})`; x.lineWidth = (1.2 + k * 0.25) * devicePixelRatio; x.stroke();
    }
    if (!still) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  setLang(cur); layout(); requestAnimationFrame(loop);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
