const cover = document.getElementById('cover');
const memories = document.getElementById('memories');
const openButton = document.getElementById('openButton');
const music = document.getElementById('bgMusic');
const musicButton = document.getElementById('musicButton');
const musicLabel = document.getElementById('musicLabel');
let opened = false;

openButton.addEventListener('click', async () => {
  if (opened) return;
  opened = true;
  memories.setAttribute('aria-hidden', 'false');
  memories.classList.add('visible');
  cover.classList.add('opened');
  document.body.classList.add('story-open');
  try {
    await music.play();
    musicLabel.textContent = 'Pause music';
  } catch (_) {
    musicLabel.textContent = 'Play music';
  }
  window.setTimeout(() => {
    cover.style.display = 'none';
    document.getElementById('top').scrollIntoView({behavior: 'smooth', block: 'start'});
    revealObserver.observeAll?.();
  }, 1250);
});

musicButton.addEventListener('click', async () => {
  if (music.paused) {
    try { await music.play(); musicLabel.textContent = 'Pause music'; }
    catch (_) { musicLabel.textContent = 'Tap to play'; }
  } else {
    music.pause();
    musicLabel.textContent = 'Play music';
  }
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, {threshold: 0.35, rootMargin: '0px 0px -60px 0px'});

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// Pause background music while a video is playing, then resume it if it was playing before.
document.querySelectorAll('video').forEach(video => {
  let resumeMusic = false;
  video.addEventListener('play', () => {
    resumeMusic = !music.paused;
    music.pause();
    musicLabel.textContent = 'Play music';
  });
  video.addEventListener('pause', () => {
    if (resumeMusic) music.play().then(() => musicLabel.textContent = 'Pause music').catch(() => {});
    resumeMusic = false;
  });
  video.addEventListener('ended', () => {
    if (resumeMusic) music.play().then(() => musicLabel.textContent = 'Pause music').catch(() => {});
    resumeMusic = false;
  });
});
