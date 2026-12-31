// One viewer for every picture on the site. A picture grows out of its spot on the page,
// zooms with the scroll wheel, a pinch, a double-click or double-tap, or the + and − buttons,
// can be dragged around once zoomed, and shrinks back into its spot when closed.
// Click anywhere outside the picture, press Escape, or press Close to leave.
// Without JavaScript, the pictures stay where they are and the screen links open the file.
// attachZoom() is shared with the Extras lightbox on the show pages (player.js).

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(.2, .7, .2, 1)';
export const MAX_ZOOM = 5;

// Zoom and pan for one picture sitting centred in its box.
export function attachZoom(img, { onScale } = {}) {
  let s = 1, x = 0, y = 0;
  const pts = new Map();
  let pinch = null, last = null, start = null, moved = false, tap = { t: 0, x: 0, y: 0 };
  img.draggable = false;
  img.style.touchAction = 'none';
  const box = () => img.parentElement;

  function clamp() {
    const b = box(); if (!b) return;
    const mx = Math.max(0, (img.offsetWidth * s - b.clientWidth) / 2);
    const my = Math.max(0, (img.offsetHeight * s - b.clientHeight) / 2);
    x = Math.min(mx, Math.max(-mx, x));
    y = Math.min(my, Math.max(-my, y));
  }
  function cursor() { img.style.cursor = s > 1 ? (pts.size ? 'grabbing' : 'grab') : 'zoom-in'; }
  function apply(animate) {
    img.style.transition = animate && !reduce.matches ? `transform 220ms ${EASE}` : 'none';
    img.style.transform = s === 1 && !x && !y ? '' : `translate(${x}px, ${y}px) scale(${s})`;
    if (box()) box().style.overflow = s > 1 ? 'hidden' : '';
    cursor();
    if (onScale) onScale(s);
  }
  // zoom to scale ns, keeping the point under (cx, cy) where it is
  function zoomTo(ns, cx, cy, animate) {
    ns = Math.min(MAX_ZOOM, Math.max(1, ns));
    const r = img.getBoundingClientRect();
    if (cx == null) { const b = box().getBoundingClientRect(); cx = b.left + b.width / 2; cy = b.top + b.height / 2; }
    const k = ns / s;
    x -= (cx - (r.left + r.width / 2)) * (k - 1);
    y -= (cy - (r.top + r.height / 2)) * (k - 1);
    s = ns;
    if (s === 1) x = y = 0;
    clamp(); apply(animate);
  }

  img.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    img.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { start = { x: e.clientX, y: e.clientY }; moved = false; }
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s };
      moved = true;
    }
    last = { x: e.clientX, y: e.clientY };
    cursor();
  });
  img.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size >= 2 && pinch) {
      const [a, b] = [...pts.values()];
      zoomTo(pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2);
    } else if (pts.size === 1) {
      if (s > 1) { x += e.clientX - last.x; y += e.clientY - last.y; clamp(); apply(false); }
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) moved = true;
    }
    last = { x: e.clientX, y: e.clientY };
  });
  function up(e) {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 1) last = { ...[...pts.values()][0] };
    if (!pts.size && !moved && e.type === 'pointerup') {
      // double-click or double-tap: zoom in there, or back out to fit
      const now = performance.now();
      if (now - tap.t < 320 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 30) {
        s > 1 ? zoomTo(1, null, null, true) : zoomTo(2.5, e.clientX, e.clientY, true);
        tap.t = 0;
      } else tap = { t: now, x: e.clientX, y: e.clientY };
    }
    cursor();
  }
  img.addEventListener('pointerup', up);
  img.addEventListener('pointercancel', up);

  apply(false);
  return {
    wheel(e) { zoomTo(s * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0018)), e.clientX, e.clientY); },
    zoomBy(f) { zoomTo(s * f, null, null, true); },
    reset(animate) { zoomTo(1, null, null, animate); },
    get scale() { return s; },
  };
}

// A picture or pile appearing in a dialog, and leaving it: grow out of / shrink back into
// the thumbnail when it's on screen, otherwise a small zoom and fade.
export function fly(el, thumb, opening) {
  if (!el) return Promise.resolve();
  let kf;
  if (reduce.matches) kf = [{ opacity: 0 }, { opacity: 1 }];
  else {
    const end = el.getBoundingClientRect();
    const r = thumb && thumb.isConnected ? thumb.getBoundingClientRect() : null;
    const onScreen = r && r.width && end.width && r.bottom > 0 && r.top < window.innerHeight;
    if (onScreen) {
      const k = r.width / end.width;
      const dx = r.left + r.width / 2 - (end.left + end.width / 2), dy = r.top + r.height / 2 - (end.top + end.height / 2);
      kf = [{ transform: `translate(${dx}px, ${dy}px) scale(${k})`, opacity: 0.4 }, { transform: 'none', opacity: 1 }];
    } else kf = [{ transform: 'scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }];
  }
  if (!opening) kf.reverse();
  const a = el.animate(kf, { duration: reduce.matches ? 160 : opening ? 340 : 260, easing: EASE, fill: opening ? 'none' : 'forwards' });
  return a.finished.catch(() => {});
}

// The dark room and the buttons fade with the picture.
export function fadeRoom(dlg, opening) {
  const kf = opening ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }];
  const o = { duration: reduce.matches ? 160 : opening ? 300 : 240, easing: EASE, fill: opening ? 'none' : 'forwards' };
  try { dlg.animate(kf, { ...o, pseudoElement: '::backdrop' }); } catch {}
  dlg.querySelectorAll('.sr-top, .sr-controls, .zv-hint').forEach((n) => n.animate(kf, o));
}

/* ---------- the site-wide viewer, for anything marked data-zoom ---------- */
if (document.querySelector('[data-zoom]') && !document.getElementById('zoom-view')) {
  const dlg = document.createElement('dialog');
  dlg.className = 'screening lightbox zoom-view';
  dlg.id = 'zoom-view';
  dlg.setAttribute('aria-labelledby', 'zv-title');
  dlg.innerHTML = `
    <div class="sr-top">
      <div><p class="label zv-label"></p><h2 id="zv-title" class="sr-title"></h2></div>
      <button type="button" class="sr-close" data-close>Close <span aria-hidden="true">✕</span></button>
    </div>
    <div class="lb-stage zv-stage"></div>
    <div class="sr-controls">
      <button type="button" class="sr-nav zv-btn" data-zoom-step="-1" aria-label="Zoom out">−</button>
      <span class="sr-count zv-pct">Fit</span>
      <button type="button" class="sr-nav zv-btn" data-zoom-step="1" aria-label="Zoom in">+</button>
    </div>
    <p class="zv-hint"><span class="zv-mouse">Scroll or double-click to zoom, drag to look around. Click outside the picture to close.</span><span class="zv-touch">Pinch or double-tap to zoom. Tap outside the picture to close.</span></p>`;
  document.body.appendChild(dlg);
  const stage = dlg.querySelector('.zv-stage'), title = dlg.querySelector('#zv-title'), label = dlg.querySelector('.zv-label');
  const pct = dlg.querySelector('.zv-pct'), out = dlg.querySelector('[data-zoom-step="-1"]'), inn = dlg.querySelector('[data-zoom-step="1"]');
  let cur = null, z = null, closing = false;

  async function open(trigger) {
    const thumb = trigger.matches('img') ? trigger : trigger.querySelector('img');
    const img = new Image();
    img.className = 'lb-img zv-img';
    img.alt = thumb?.alt || '';
    img.src = trigger.dataset.zoom || trigger.getAttribute('href') || thumb?.currentSrc;
    img.style.opacity = '0';
    title.textContent = trigger.dataset.zoomTitle || '';
    label.textContent = trigger.dataset.zoomLabel || 'Picture';
    stage.replaceChildren(img);
    z = attachZoom(img, {
      onScale(s) {
        pct.textContent = s > 1.01 ? `${Math.round(s * 100)}%` : 'Fit';
        out.disabled = s <= 1.01; inn.disabled = s >= MAX_ZOOM - 0.01;
      },
    });
    cur = { thumb, img };
    closing = false;
    dlg.showModal();
    fadeRoom(dlg, true);
    try { await img.decode(); } catch {}
    if (!dlg.open || cur?.img !== img) return;
    img.style.opacity = '';
    if (thumb) thumb.style.visibility = 'hidden';
    fly(img, thumb, true);
  }
  async function shut() {
    if (!dlg.open || closing) return;
    closing = true;
    z?.reset(false);
    if (cur?.thumb) cur.thumb.style.visibility = '';
    fadeRoom(dlg, false);
    await fly(cur?.img, cur?.thumb, false);
    dlg.close();
  }
  dlg.addEventListener('close', () => {
    if (cur?.thumb) cur.thumb.style.visibility = '';
    dlg.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    stage.replaceChildren(); cur = null; z = null; closing = false;
  });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
  dlg.addEventListener('wheel', (e) => { e.preventDefault(); z?.wheel(e); }, { passive: false });
  dlg.addEventListener('click', (e) => {
    const step = e.target.closest('[data-zoom-step]');
    if (step) { z?.zoomBy(Number(step.dataset.zoomStep) > 0 ? 1.6 : 1 / 1.6); return; }
    if (e.target.closest('[data-close]')) { shut(); return; }
    if (e.target === cur?.img || e.target.closest('button')) return;
    shut(); // anywhere outside the picture
  });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === '+' || e.key === '=') z?.zoomBy(1.6);
    else if (e.key === '-' || e.key === '_') z?.zoomBy(1 / 1.6);
    else if (e.key === '0') z?.reset(true);
  });
  window.addEventListener('resize', () => { if (dlg.open) z?.reset(false); });

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-zoom]');
    if (!t || e.defaultPrevented) return;
    // a link still opens in a new tab with Cmd/Ctrl-click or a middle click
    if (t.tagName === 'A' && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) return;
    e.preventDefault();
    open(t);
  });
}
