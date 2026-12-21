// The screening room: plays a series' episodes, trailer and video extras from YouTube
// inside the site. Nothing from YouTube loads until someone presses Play.
// Episodes roll straight on: when one ends, a slate card shows the next episode
// for 1.5 s, then it plays. A trailer or an extra plays on its own.
// Without JavaScript, every Play link simply opens the video on YouTube.
// The lightbox shows the still extras (collages) full size.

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

  function openEpisode(n) {
    list = eps; rollOn = true;
    if (!dlg.open) dlg.showModal();
    play(Math.max(0, eps.findIndex((e) => e.n === n)));
  }
  function openClip(id, t) {
    list = [{ id, title: t || 'Extra' }]; rollOn = false;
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
    if (a.dataset.clip) openClip(a.dataset.clip, a.dataset.clipTitle);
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
  const stills = JSON.parse(lb.dataset.stills || '[]');
  const img = lb.querySelector('.lb-img'), t = lb.querySelector('.sr-title'), count = lb.querySelector('.sr-count');
  const prev = lb.querySelector('[data-step="-1"]'), next = lb.querySelector('[data-step="1"]');
  let at = 0;
  function show(i) {
    at = i;
    const s = stills[i];
    img.src = s.src; img.alt = s.alt || s.title;
    t.textContent = s.title;
    count.textContent = stills.length > 1 ? `${i + 1} of ${stills.length}` : '';
    prev.hidden = next.hidden = stills.length < 2;
    prev.disabled = i === 0; next.disabled = i === stills.length - 1;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-still]');
    if (!b) return;
    show(Number(b.dataset.still));
    lb.showModal();
  });
  lb.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]') || e.target === lb.querySelector('.lb-stage')) lb.close();
    const step = e.target.closest('[data-step]');
    if (step) { const i = at + Number(step.dataset.step); if (i >= 0 && i < stills.length) show(i); }
  });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' && at > 0) show(at - 1);
    if (e.key === 'ArrowRight' && at < stills.length - 1) show(at + 1);
  });
}
