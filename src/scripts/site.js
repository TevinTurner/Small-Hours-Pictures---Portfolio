// Small Hours Pictures: the room's behaviour. Everything here is progressive:
// with JavaScript off, the site still works, it just doesn't dim the lights.

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- letterbox: bars open on arrival, close before leaving ---------- */
function openBars() {
  if (!root.classList.contains('lb-closed')) return;
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('lb-closed')));
}
openBars();

function isInternal(a, e) {
  if (!a || e.defaultPrevented || e.button !== 0) return false;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  if (a.target && a.target !== '_self') return false;
  if (a.hasAttribute('download')) return false;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return false;
  if (url.pathname === location.pathname && url.hash) return false; // same-page jump
  return true;
}
document.addEventListener('click', (e) => {
  const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
  if (reduce.matches || !isInternal(a, e)) return;
  e.preventDefault();
  try { sessionStorage.setItem('shp-lb', '1'); } catch {}
  root.classList.add('lb-closing');
  setTimeout(() => { location.href = a.href; }, 520);
});
// coming back with the back button: never leave the bars shut
window.addEventListener('pageshow', (e) => {
  if (e.persisted) root.classList.remove('lb-closing', 'lb-closed');
});

/* ---------- show pages: the house lights dim into the show's colour ---------- */
if (root.dataset.screen === 'on') {
  if (reduce.matches) {
    root.classList.add('lights-down', 'screen-on');
  } else {
    setTimeout(() => root.classList.add('lights-down', 'screen-on'), 250);
  }
}

/* ---------- the programme: hovering a show brings its light up behind the list ---------- */
document.querySelectorAll('[data-accent]').forEach((row) => {
  const on = (e) => {
    root.style.setProperty('--accent', row.dataset.accent);
    if (e && 'clientX' in e && e.clientX) {
      root.style.setProperty('--lx', `${(e.clientX / innerWidth) * 100}%`);
      root.style.setProperty('--ly', `${(e.clientY / innerHeight) * 100}%`);
    } else {
      const r = row.getBoundingClientRect();
      root.style.setProperty('--lx', '30%');
      root.style.setProperty('--ly', `${((r.top + r.height / 2) / innerHeight) * 100}%`);
    }
    root.classList.add('screen-on');
  };
  const off = () => root.classList.remove('screen-on');
  row.addEventListener('pointerenter', on);
  row.addEventListener('pointerleave', off);
  row.addEventListener('focusin', () => on());
  row.addEventListener('focusout', off);
});

/* ---------- trailers: play muted after a held hover (desktop only, never under reduced motion) ---------- */
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
document.querySelectorAll('[data-trailer]').forEach((frame) => {
  const video = frame.querySelector('video');
  if (!video) return;
  let t;
  frame.addEventListener('pointerenter', () => {
    if (!canHover.matches || reduce.matches) return;
    t = setTimeout(() => { frame.classList.add('playing'); video.play().catch(() => {}); }, 300);
  });
  frame.addEventListener('pointerleave', () => {
    clearTimeout(t); frame.classList.remove('playing'); video.pause();
  });
});

/* ---------- end credits roll once when they come into view ---------- */
const credits = document.querySelector('[data-credits]');
if (credits && !reduce.matches && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) { credits.classList.add('rolling'); io.disconnect(); }
  }, { threshold: 0.35 });
  io.observe(credits);
}
