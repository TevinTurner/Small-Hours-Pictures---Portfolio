// The screening room: plays a series' episodes, trailer and video extras from YouTube
// inside the site. Nothing from YouTube loads until someone presses Play.
// Episodes roll straight on: when one ends, a slate card shows the next episode
// for 1.5 s, then it plays. A trailer or an extra plays on its own.
// Without JavaScript, every Play link simply opens the video on YouTube.
// The lightbox shows the still extras (collages) full size, with the same zoom as every
// other picture on the site (zoom.js).

import { attachZoom, fly, fadeRoom, MAX_ZOOM } from './zoom.js';

const pad = (n) => String(n).padStart(2, '0');

const dlg = document.getElementById('screening');
if (dlg) {
  const eps = JSON.parse(dlg.dataset.episodes || '[]');
  const key = `shp-watch:${dlg.dataset.slug}`;
  const $ = (s) => dlg.querySelector(s);
  const title = $('.sr-title'), card = $('.sr-card'), note = $('.sr-note'), count = $('.sr-count');
  const prevBtn = $('[data-step="-1"]'), nextBtn = $('[data-step="1"]');
  const CARD_MS = 1500, BLOCKED_MS = 3500;

  // list: what is playing now. Episodes roll on; a single clip doesn't.
  let list = eps, rollOn = true, at = 0;
  let player = null, ready = null, cardTimer = 0, blockedTimer = 0;

  const store = {
    get() { try { return Number(localStorage.getItem(key)) || 0; } catch { return 0; } },
    set(n) { try { n ? localStorage.setItem(key, String(n)) : localStorage.removeItem(key); } catch {} },
  };

  // "Continue Ep. 03" on the main button when the visitor stopped partway
  const main = document.querySelector('.play-btn[data-continue]');
  const saved = eps.findIndex((e) => e.n === store.get());
  if (main && saved > 0) {
    main.dataset.play = String(eps[saved].n);
    main.href = `https://www.youtube.com/watch?v=${eps[saved].id}`;
    main.querySelector('.play-text').textContent = `Continue Ep. ${pad(eps[saved].n)}`;
  }

  function loadApi() {
    if (ready) return ready;
    ready = new Promise((resolve) => {
      if (window.YT && window.YT.Player) return resolve();
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) prev(); resolve(); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      document.head.appendChild(s);
    });
    return ready;
  }

  function name(item) {
    if (!rollOn) return item.title;
    return `Ep. ${pad(item.n)}${item.title && item.title !== 'Untitled' ? `: ${item.title}` : ''}`;
  }

  function label(i) {
    title.textContent = name(list[i]);
    const many = rollOn && list.length > 1;
    count.textContent = many ? `${i + 1} of ${list.length}` : '';
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === list.length - 1;
    prevBtn.hidden = nextBtn.hidden = !many;
  }

  function hideCard() { clearTimeout(cardTimer); card.hidden = true; }
  function showNote(text) { note.textContent = text; note.hidden = !text; }

  function play(i) {
    at = i;
    hideCard();
    showNote('');
    label(i);
    if (rollOn) store.set(list[i].n);
    clearTimeout(blockedTimer);
    const what = rollOn ? `Ep. ${pad(list[i].n)}` : 'it';
    if (player && player.loadVideoById) {
      player.loadVideoById(list[i].id);
      // Safari can refuse to start a video by itself; then the visitor taps it
      blockedTimer = setTimeout(() => {
        const st = player.getPlayerState ? player.getPlayerState() : 1;
        if (st !== 1 && st !== 3) showNote(`Tap the video to play ${what}.`);
      }, BLOCKED_MS);
      return;
    }
    loadApi().then(() => {
      player = new window.YT.Player('sr-player', {
        host: 'https://www.youtube-nocookie.com',
        videoId: list[i].id,
        width: '100%',
        height: '100%',
        playerVars: { autoplay: 1, playsinline: 1, rel: 0, iv_load_policy: 3 },
        events: {
          onReady: (e) => e.target.playVideo(),
          onStateChange: (e) => {
            if (e.data === 1) { clearTimeout(blockedTimer); showNote(''); }
            if (e.data === 0) ended();
          },
        },
      });
    });
  }

  function ended() {
    const next = at + 1;
    card.hidden = false;
    const k = $('.sr-card-k'), ep = $('.sr-card-ep'), t = $('.sr-card-t'), back = $('.sr-card-btn');
    if (rollOn && next < list.length) {
      k.textContent = 'Up next';
      ep.textContent = `Ep. ${pad(list[next].n)}`;
      t.textContent = list[next].title !== 'Untitled' ? list[next].title : '';
      back.hidden = true;
      card.classList.remove('end');
      cardTimer = setTimeout(() => play(next), CARD_MS);
      return;
    }
    card.classList.add('end');
    back.hidden = false;
    if (rollOn) {
      k.textContent = "That's a wrap";
      ep.textContent = "That's all for now.";
      t.textContent = dlg.dataset.end || '';
      back.textContent = 'Back to the episodes';
      store.set(0); // finished: next visit starts from the top
    } else {
      k.textContent = 'The end';
      ep.textContent = list[at].title;
      t.textContent = '';
      back.textContent = 'Back to the series';
    }
    back.focus();
  }

  // the screen takes the shape of what's playing: the series' frame for episodes,
  // the clip's own frame for a trailer or an extra
  function shape(f) { dlg.dataset.frame = f === 'wide' ? 'wide' : 'vertical'; }
  function openEpisode(n) {
    list = eps; rollOn = true;
    shape(dlg.dataset.seriesFrame);
    if (!dlg.open) dlg.showModal();
    play(Math.max(0, eps.findIndex((e) => e.n === n)));
  }
  function openClip(id, t, f) {
    list = [{ id, title: t || 'Extra' }]; rollOn = false;
    shape(f || dlg.dataset.seriesFrame);
    if (!dlg.open) dlg.showModal();
    play(0);
  }

  function stop() {
    hideCard();
    clearTimeout(blockedTimer);
    showNote('');
    if (player && player.stopVideo) player.stopVideo();
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-play], [data-clip]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (a.dataset.clip) openClip(a.dataset.clip, a.dataset.clipTitle, a.dataset.clipFrame);
    else openEpisode(Number(a.dataset.play));
  });
  dlg.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) dlg.close();
    const step = e.target.closest('[data-step]');
    if (step) {
      const i = at + Number(step.dataset.step);
      if (i >= 0 && i < list.length) play(i);
    }
  });
  dlg.addEventListener('close', stop);
}

const lb = document.getElementById('lightbox');
if (lb) {
  // One extra at a time: a single picture, or a collage that opens as its pile.
  // Tap a photo in the pile to see it on its own, then page through the rest.
  const stage = lb.querySelector('.lb-stage'), t = lb.querySelector('.sr-title'), count = lb.querySelector('.sr-count');
  const prev = lb.querySelector('[data-step="-1"]'), next = lb.querySelector('[data-step="1"]'), back = lb.querySelector('.lb-back');
  const zoomGroup = lb.querySelector('.zv-group'), hint = lb.querySelector('.zv-hint');
  let pics = [], layout = null, wide = false, at = -1, z = null, img = null, opener = null, closing = false;

  function nav(on) { prev.hidden = next.hidden = !on; }
  function zoomUi(on) { zoomGroup.hidden = hint.hidden = !on; if (!on) { z = null; img = null; } }
  function showPile(focusIndex) {
    at = -1;
    stage.innerHTML = '';
    const pile = document.createElement('div');
    pile.className = wide ? 'pile-big wide' : 'pile-big';
    layout.forEach((sp, k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pp';
      b.style.cssText = `left:${sp.x}%;top:${sp.y}%;width:${sp.w}%;--r:${sp.r}deg;z-index:${sp.z}`;
      b.setAttribute('aria-label', `Photo ${k + 1} of ${pics.length}${pics[k].alt ? `: ${pics[k].alt}` : ''}`);
      b.innerHTML = `<img src="${pics[k].src}" alt="">${sp.tape ? '<span class="pp-tape"></span>' : ''}`;
      b.addEventListener('click', () => showPhoto(k));
      pile.appendChild(b);
    });
    stage.appendChild(pile);
    count.textContent = `${pics.length} photos · tap one`;
    nav(false); back.hidden = true; zoomUi(false);
    if (focusIndex != null) pile.children[focusIndex]?.focus();
  }
  function showPhoto(i) {
    at = i;
    stage.innerHTML = '';
    img = document.createElement('img');
    img.className = 'lb-img'; img.src = pics[i].src; img.alt = pics[i].alt || `Photo ${i + 1}`;
    stage.appendChild(img);
    zoomUi(true);
    const [zOut, zIn] = zoomGroup.querySelectorAll('button');
    z = attachZoom(img, { onScale(s) { zOut.disabled = s <= 1.01; zIn.disabled = s >= MAX_ZOOM - 0.01; } });
    count.textContent = pics.length > 1 ? `${i + 1} of ${pics.length}` : '';
    nav(pics.length > 1);
    prev.disabled = i === 0; next.disabled = i === pics.length - 1;
    back.hidden = !layout;
    // the photo that was tapped is gone from the page now; keep focus inside the dialog
    if (!lb.contains(document.activeElement)) (layout ? back : lb.querySelector('[data-close]')).focus();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pics]');
    if (!b) return;
    pics = JSON.parse(b.dataset.pics || '[]');
    layout = b.dataset.layout ? JSON.parse(b.dataset.layout) : null;
    wide = b.dataset.frame === 'wide';
    t.textContent = b.dataset.title || '';
    opener = b.querySelector('.extra-print img, .extra-pile');
    closing = false;
    lb.showModal();
    layout ? showPile() : showPhoto(0);
    fadeRoom(lb, true);
    fly(stage.firstElementChild, opener, true);
  });
  async function shut() {
    if (!lb.open || closing) return;
    closing = true;
    z?.reset(false);
    fadeRoom(lb, false);
    await fly(stage.firstElementChild, opener, false);
    lb.close();
  }
  back.addEventListener('click', () => { const i = at; showPile(i); });
  lb.addEventListener('click', (e) => {
    const zs = e.target.closest('[data-zoom-step]');
    if (zs) { z?.zoomBy(Number(zs.dataset.zoomStep) > 0 ? 1.6 : 1 / 1.6); return; }
    if (e.target.closest('[data-close]')) { shut(); return; }
    const step = e.target.closest('[data-step]');
    if (step && at >= 0) { const i = at + Number(step.dataset.step); if (i >= 0 && i < pics.length) showPhoto(i); return; }
    // anywhere outside the photo or the pile's photos closes it
    if (e.target === img || e.target.closest('button, .pp')) return;
    shut();
  });
  lb.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
  lb.addEventListener('wheel', (e) => { e.preventDefault(); z?.wheel(e); }, { passive: false });
  window.addEventListener('resize', () => { if (lb.open) z?.reset(false); });
  lb.addEventListener('keydown', (e) => {
    if (z && (e.key === '+' || e.key === '=')) z.zoomBy(1.6);
    if (z && (e.key === '-' || e.key === '_')) z.zoomBy(1 / 1.6);
    if (z && e.key === '0') z.reset(true);
    if (at < 0) return;
    if (e.key === 'ArrowLeft' && at > 0) showPhoto(at - 1);
    if (e.key === 'ArrowRight' && at < pics.length - 1) showPhoto(at + 1);
  });
  lb.addEventListener('close', () => {
    lb.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    stage.innerHTML = ''; zoomUi(false); closing = false;
  });
}
