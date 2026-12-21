// Small Hours Pictures: the paperwork's behaviour. Everything here is progressive:
// with JavaScript off, the site works and the stamps are simply already down.

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- stamps thunk down once when they come into view ---------- */
const stamps = document.querySelectorAll('[data-stamp]');
if (reduce.matches || !('IntersectionObserver' in window)) {
  stamps.forEach((s) => s.classList.add('thunk'));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      // wait for the opening slate to lift before stamping what's under it
      const delay = root.classList.contains('ident-on') ? 900 : 180;
      setTimeout(() => en.target.classList.add('thunk'), delay + Math.random() * 120);
      io.unobserve(en.target);
    });
  }, { threshold: 0.6 });
  stamps.forEach((s) => io.observe(s));
}

/* ---------- page changes: the top sheet is pulled off, the next page is underneath ---------- */
// The outgoing sheet gets its own name, so the browser slides it away instead of morphing it into
// the new page, and the new page lands at its top (or its #section), never mid-page.
window.addEventListener('pageswap', (e) => {
  const s = document.querySelector('.sheet');
  if (!s || !e.viewTransition) return;
  s.style.viewTransitionName = 'sheet-old';
  const r = s.getBoundingClientRect();
  try { sessionStorage.setItem('shp-pull', `${Math.round(innerWidth / 2 - r.left)}px ${Math.round(innerHeight / 2 - r.top)}px`); } catch {}
});
window.addEventListener('pageshow', () => {
  const s = document.querySelector('.sheet');
  if (s) s.style.viewTransitionName = '';
});
function isInternal(a, e) {
  if (!a || e.defaultPrevented || e.button !== 0) return false;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  if (a.target && a.target !== '_self') return false;
  if (a.hasAttribute('download')) return false;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return false;
  if (url.pathname === location.pathname) return false; // same page, or a jump within it
  return true;
}
// Browsers with cross-document view transitions (recent Chrome, Edge, Safari) swap the sheets
// themselves (see @view-transition in global.css), with no empty desk between pages.
// Everyone else gets this scripted pull: the sheet slides off, then the next page appears.
const nativeSwap = 'onpagereveal' in window;
document.addEventListener('click', (e) => {
  const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
  if (reduce.matches || nativeSwap || !isInternal(a, e)) return;
  e.preventDefault();
  try { sessionStorage.setItem('shp-sheet', '1'); } catch {}
  root.classList.add('sheet-out');
  setTimeout(() => { location.href = a.href; }, 600);
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) root.classList.remove('sheet-out', 'sheet-in');
});

/* ---------- the slate on the home page claps once, after the opening has lifted ---------- */
const homeSlate = document.querySelector('.intro .slate');
if (homeSlate && !reduce.matches && 'IntersectionObserver' in window) {
  const clap = () => setTimeout(() => homeSlate.classList.add('clap'), 450);
  const whenOpen = (fn) => {
    if (!root.classList.contains('ident-on')) return fn();
    const mo = new MutationObserver(() => {
      if (!root.classList.contains('ident-on')) { mo.disconnect(); fn(); }
    });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  };
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((en) => en.isIntersecting)) return;
    io.disconnect();
    whenOpen(clap);
  }, { threshold: 0.5 });
  io.observe(homeSlate);
}

/* ---------- phone menu: drops down like a sheet; Esc, a tap outside or a link closes it ---------- */
const head = document.querySelector('.site-head');
const menuBtn = head && head.querySelector('.menu-btn');
if (menuBtn) {
  const word = menuBtn.querySelector('.menu-word');
  const setOpen = (open, refocus) => {
    head.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    word.textContent = open ? 'Close' : 'Menu';
    if (!open && refocus) menuBtn.focus();
  };
  menuBtn.addEventListener('click', () => setOpen(menuBtn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && head.classList.contains('menu-open')) setOpen(false, true);
  });
  document.addEventListener('click', (e) => {
    if (head.classList.contains('menu-open') && !head.contains(e.target)) setOpen(false);
  });
  head.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  window.matchMedia('(min-width: 761px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
}

/* ---------- smooth scrolling only after the page has landed ---------- */
// Arriving at /about#contact jumps straight there; in-page links (skip link, #projects) still glide.
window.addEventListener('load', () => {
  requestAnimationFrame(() => document.documentElement.classList.add('smooth'));
});
