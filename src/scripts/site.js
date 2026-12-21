// Small Hours Pictures: the paperwork's behaviour. Everything here is progressive:
// with JavaScript off, the site works and the stamps are simply already down.

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

// the opening slate greets people arriving at the home page. Landing on any other page counts as
// arriving, so the slate doesn't show later in the same visit when they click through to home.
if (!document.getElementById('ident')) { try { sessionStorage.setItem('shp-ident', '1'); } catch {} }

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
// Just before the browser pictures the outgoing page, put the sheet in a screen-tall frame at the spot it
// was showing, so the picture is only the paper on screen; it slides away over the next page
// (see @view-transition in global.css).
window.addEventListener('pageswap', (e) => {
  const sheet = document.querySelector('.sheet');
  if (!e.viewTransition || !sheet) return;
  const r = sheet.getBoundingClientRect();
  const hd = sheet.querySelector('.site-head');
  const hdTop = hd ? hd.getBoundingClientRect().top : 0;
  // a stand-in of the same height keeps the page its length, so the browser remembers your spot for Back
  const stand = document.createElement('div');
  stand.className = 'pull-stand';
  stand.style.height = `${r.height}px`;
  const frame = document.createElement('div');
  frame.className = 'pull-frame';
  frame.style.left = `${r.left}px`;
  frame.style.width = `${r.width}px`;
  sheet.style.width = `${r.width}px`;
  sheet.style.marginTop = `${r.top}px`;
  sheet.replaceWith(stand);
  frame.append(sheet);
  document.body.append(frame);
  // the header was stuck at the top of the screen; keep it there in the picture
  if (hd) hd.style.transform = `translateY(${hdTop - hd.getBoundingClientRect().top}px)`;
});
// coming back with the back button: put the sheet back on the desk
window.addEventListener('pageshow', () => {
  const stand = document.querySelector('.pull-stand');
  const sheet = document.querySelector('.pull-frame > .sheet');
  if (!stand || !sheet) return;
  sheet.style.width = '';
  sheet.style.marginTop = '';
  const hd = sheet.querySelector('.site-head');
  if (hd) hd.style.transform = '';
  const frame = sheet.parentElement;
  stand.replaceWith(sheet);
  frame.remove();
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
  setTimeout(() => { location.href = a.href; }, 560);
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

/* ---------- sticky header: its height (for anchor links and the résumé side column) and a line under it once scrolled ---------- */
if (head) {
  const measure = () => {
    const pad = parseFloat(getComputedStyle(head).paddingTop) || 0;
    root.style.setProperty('--head-h', `${Math.round(head.offsetHeight - pad + 10)}px`);
  };
  measure();
  addEventListener('resize', measure, { passive: true });
  if (document.fonts) document.fonts.ready.then(measure);
  const flag = () => root.classList.toggle('scrolled', scrollY > 30);
  flag();
  addEventListener('scroll', flag, { passive: true });
}
