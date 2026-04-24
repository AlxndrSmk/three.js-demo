(function () {
  const video = document.getElementById('scrollVideo');
  const section = document.getElementById('scrollScrub');
  const loader = document.getElementById('pageLoader');
  const progressBar = document.getElementById('scrollProgressBar');
  const progressRoot = document.getElementById('scrollProgress');

  if (!video || !section || !loader) return;

  let duration = 0;
  let targetTime = 0;
  let raf = 0;
  let tickRunning = false;

  const SMOOTH_RATE = 1.9;
  const SNAP = 0.003;
  let lastT = 0;

  function getProgress() {
    const maxScroll = Math.max(section.offsetHeight - window.innerHeight, 1);
    const y = window.scrollY - section.offsetTop;
    let p = y / maxScroll;
    return Math.min(Math.max(p, 0), 1);
  }

  function updateScrollProgress() {
    const p = getProgress();
    if (progressBar) {
      progressBar.style.width = p * 100 + '%';
    }
    if (progressRoot) {
      progressRoot.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    }
  }

  function syncTargetFromScroll() {
    if (!duration || !Number.isFinite(video.duration)) return;
    targetTime = getProgress() * duration;
  }

  function applySmoothSeek(now) {
    if (!duration) return;
    const rawDt = lastT ? (now - lastT) / 1000 : 1 / 60;
    const dt = Math.min(Math.max(rawDt, 0), 0.1);
    lastT = now;

    const alpha = 1 - Math.exp(-SMOOTH_RATE * dt);
    const t = video.currentTime;
    const d = targetTime - t;
    if (Math.abs(d) < SNAP) {
      if (t !== targetTime) {
        video.currentTime = targetTime;
      }
    } else {
      video.currentTime = t + d * alpha;
    }
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!duration) {
      lastT = 0;
      return;
    }
    applySmoothSeek(typeof now === 'number' ? now : performance.now());
  }

  function startTick() {
    if (tickRunning) return;
    tickRunning = true;
    raf = requestAnimationFrame(tick);
  }

  function onScroll() {
    updateScrollProgress();
    if (duration) {
      syncTargetFromScroll();
    }
  }

  function onResize() {
    updateScrollProgress();
    if (duration) {
      syncTargetFromScroll();
    }
  }

  function hideLoader() {
    loader.classList.add('is-hidden');
    loader.setAttribute('aria-busy', 'false');
  }

  function onMeta() {
    duration = video.duration;
  }

  function onError() {
    hideLoader();
    const label = document.querySelector('.page-loader__text');
    if (label) label.textContent = 'Ошибка загрузки видео';
  }

  function onReady() {
    duration = video.duration;
    if (duration) {
      targetTime = getProgress() * duration;
      video.currentTime = targetTime;
    }
    hideLoader();
    startTick();
    updateScrollProgress();
    syncTargetFromScroll();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  updateScrollProgress();

  video.addEventListener('error', onError, { once: true });
  if (video.readyState >= 1) {
    onMeta();
  } else {
    video.addEventListener('loadedmetadata', onMeta, { once: true });
  }

  if (video.readyState >= 3) {
    onReady();
  } else {
    video.addEventListener('canplay', onReady, { once: true });
  }
})();
