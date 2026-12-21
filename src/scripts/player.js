// The screening room: plays a series' episodes from YouTube inside the site.
// Nothing from YouTube loads until someone presses Play. Episodes roll straight
// on: when one ends, a slate card shows the next episode for 1.5 s, then it plays.
// Without JavaScript, the Play links simply open the episode on YouTube.

const dlg = document.getElementById('screening');
if (dlg) {
  const eps = JSON.parse(dlg.dataset.episodes || '[]');
  const key = `shp-watch:${dlg.dataset.slug}`;
  const pad = (n) => String(n).padStart(2, '0');
  const $ = (s) => dlg.querySelector(s);
  const title = $('.sr-title'), card = $('.sr-card'), note = $('.sr-note'), count = $('.sr-count');
  const prevBtn = $('[data-step="-1"]'), nextBtn = $('[data-step="1"]');
  const CARD_MS = 1500, BLOCKED_MS = 3500;

  let player = null, ready = null, at = 0, cardTimer = 0, blockedTimer = 0;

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

  function label(i) {
    const e = eps[i];
    title.textContent = `Ep. ${pad(e.n)}${e.title && e.title !== 'Untitled' ? `: ${e.title}` : ''}`;
    count.textContent = eps.length > 1 ? `${i + 1} of ${eps.length}` : '';
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === eps.length - 1;
    prevBtn.hidden = nextBtn.hidden = eps.length < 2;
  }

  function hideCard() { clearTimeout(cardTimer); card.hidden = true; }
  function showNote(text) { note.textContent = text; note.hidden = !text; }

  function play(i) {
    at = i;
    hideCard();
    showNote('');
    label(i);
    store.set(eps[i].n);
    clearTimeout(blockedTimer);
    if (player && player.loadVideoById) {
      player.loadVideoById(eps[i].id);
      // Safari can refuse to start a video by itself; then the visitor taps it
      blockedTimer = setTimeout(() => {
        const st = player.getPlayerState ? player.getPlayerState() : 1;
        if (st !== 1 && st !== 3) showNote(`Tap the video to play Ep. ${pad(eps[i].n)}.`);
      }, BLOCKED_MS);
      return;
    }
    loadApi().then(() => {
      player = new window.YT.Player('sr-player', {
        host: 'https://www.youtube-nocookie.com',
        videoId: eps[i].id,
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
    if (next < eps.length) {
      k.textContent = 'Up next';
      ep.textContent = `Ep. ${pad(eps[next].n)}`;
      t.textContent = eps[next].title !== 'Untitled' ? eps[next].title : '';
      back.hidden = true;
      card.classList.remove('end');
      cardTimer = setTimeout(() => play(next), CARD_MS);
    } else {
      k.textContent = "That's a wrap";
      ep.textContent = "That's all for now.";
      t.textContent = dlg.dataset.end || '';
      back.hidden = false;
      card.classList.add('end');
      store.set(0); // finished: next visit starts from the top
      back.focus();
    }
  }

  function open(n) {
    const i = Math.max(0, eps.findIndex((e) => e.n === n));
    if (!dlg.open) dlg.showModal();
    play(i);
  }

  function stop() {
    hideCard();
    clearTimeout(blockedTimer);
    showNote('');
    if (player && player.stopVideo) player.stopVideo();
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-play]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    open(Number(a.dataset.play));
  });
  dlg.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) dlg.close();
    const step = e.target.closest('[data-step]');
    if (step) {
      const i = at + Number(step.dataset.step);
      if (i >= 0 && i < eps.length) play(i);
    }
  });
  dlg.addEventListener('close', stop);
}
