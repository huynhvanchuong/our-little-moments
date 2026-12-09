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
    musicLabel.textContent = 'Tắt';
  } catch (_) {
    musicLabel.textContent = 'Bật';
  }
  window.setTimeout(() => {
    cover.style.display = 'none';
    document.getElementById('top').scrollIntoView({behavior: 'smooth', block: 'start'});
    revealObserver.observeAll?.();
  }, 1250);
});

musicButton.addEventListener('click', async () => {
  if (music.paused) {
    try { await music.play(); musicLabel.textContent = 'Tắt'; }
    catch (_) { musicLabel.textContent = 'Tap to play'; }
  } else {
    music.pause();
    musicLabel.textContent = 'Bật';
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
    musicLabel.textContent = 'Bật';
  });
  video.addEventListener('pause', () => {
    if (resumeMusic) music.play().then(() => musicLabel.textContent = 'Tắt').catch(() => {});
    resumeMusic = false;
  });
  video.addEventListener('ended', () => {
    if (resumeMusic) music.play().then(() => musicLabel.textContent = 'Tắt').catch(() => {});
    resumeMusic = false;
  });
});

/*////////////////////////////////////////////edit 09/12/2026 add clock//////////////////////////////////////////////////////////////////////////////////*/
// === ĐỒNG HỒ ĐẾM THỜI GIAN THỰC & CẬP NHẬT MỐC BẮT ĐẦU ===
(function initLoveCounter() {
  // Mốc thời gian mặc định (Năm-Tháng-NgàyTGiờ:Phút). Bạn có thể sửa lại ở đây nếu muốn
  const DEFAULT_START = '2026-09-02T00:00';
  const STORAGE_KEY = 'our_little_moments_start_date';

  let startDateStr = localStorage.getItem(STORAGE_KEY) || DEFAULT_START;

  const timeline = document.querySelector('.timeline');
  if (!timeline) return;

  const box = document.createElement('section');
  box.className = 'love-counter-box reveal in-view';
  box.innerHTML = `
    <div class="love-counter-title">
      <span>Chúng mình đã bên nhau</span>
      <button type="button" class="edit-date-btn" id="toggleEditDate">✎ Đổi mốc ngày</button>
    </div>
    <div class="love-counter-grid">
      <div class="counter-unit"><span class="counter-num" id="cntYears">0</span><span class="counter-label">Năm</span></div>
      <div class="counter-unit"><span class="counter-num" id="cntMonths">0</span><span class="counter-label">Tháng</span></div>
      <div class="counter-unit"><span class="counter-num" id="cntDays">0</span><span class="counter-label">Ngày</span></div>
      <div class="counter-unit"><span class="counter-num" id="cntHours">00</span><span class="counter-label">Giờ</span></div>
      <div class="counter-unit"><span class="counter-num" id="cntMinutes">00</span><span class="counter-label">Phút</span></div>
      <div class="counter-unit"><span class="counter-num" id="cntSeconds">00</span><span class="counter-label">Giây</span></div>
    </div>
    <div class="love-total-days" id="loveTotalDays"></div>
    <div class="date-editor-panel" id="dateEditorPanel">
      <input type="datetime-local" id="startDateInput">
      <button type="button" id="saveStartDate">Lưu mốc mới</button>
    </div>
  `;

  // Chèn đồng hồ ngay phía trên dòng thời gian kỷ niệm
  timeline.parentNode.insertBefore(box, timeline);

  const inputEl = document.getElementById('startDateInput');
  const panelEl = document.getElementById('dateEditorPanel');
  inputEl.value = startDateStr;

  document.getElementById('toggleEditDate').addEventListener('click', () => {
    panelEl.classList.toggle('active');
  });

  document.getElementById('saveStartDate').addEventListener('click', () => {
    if (!inputEl.value) return;
    startDateStr = inputEl.value;
    localStorage.setItem(STORAGE_KEY, startDateStr);
    panelEl.classList.remove('active');
    updateClock();
  });

  function updateClock() {
    const start = new Date(startDateStr);
    const now = new Date();

    if (isNaN(start.getTime())) return;

    // Nếu mốc thời gian nằm ở tương lai (đếm ngược) hoặc quá khứ (đếm tiến)
    const isFuture = now < start;
    const from = isFuture ? now : start;
    const to = isFuture ? start : now;

    let years = to.getFullYear() - from.getFullYear();
    let months = to.getMonth() - from.getMonth();
    let days = to.getDate() - from.getDate();
    let hours = to.getHours() - from.getHours();
    let minutes = to.getMinutes() - from.getMinutes();
    let seconds = to.getSeconds() - from.getSeconds();

    if (seconds < 0) { seconds += 60; minutes--; }
    if (minutes < 0) { minutes += 60; hours--; }
    if (hours < 0) { hours += 24; days--; }
    if (days < 0) {
      const prevMonthDays = new Date(to.getFullYear(), to.getMonth(), 0).getDate();
      days += prevMonthDays;
      months--;
    }
    if (months < 0) { months += 12; years--; }

    const totalDays = Math.floor(Math.abs(now - start) / (1000 * 60 * 60 * 24));

    document.getElementById('cntYears').textContent = years;
    document.getElementById('cntMonths').textContent = months;
    document.getElementById('cntDays').textContent = days;
    document.getElementById('cntHours').textContent = String(hours).padStart(2, '0');
    document.getElementById('cntMinutes').textContent = String(minutes).padStart(2, '0');
    document.getElementById('cntSeconds').textContent = String(seconds).padStart(2, '0');

    const titleSpan = box.querySelector('.love-counter-title span');
    const totalEl = document.getElementById('loveTotalDays');
    if (isFuture) {
      titleSpan.textContent = 'Đếm ngược tới ngày đặc biệt';
      totalEl.textContent = `Còn ${totalDays} ngày nữa (mốc: ${start.toLocaleDateString('vi-VN')})`;
    } else {
      titleSpan.textContent = 'Chúng mình đã bên nhau';
      totalEl.textContent = `Tổng cộng ${totalDays} ngày kể từ ${start.toLocaleDateString('vi-VN')}`;
    }
  }

  updateClock();
  setInterval(updateClock, 1000);
})();

