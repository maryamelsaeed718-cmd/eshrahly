/* نموذج تجريبي — مدرسة فاطمة الزهراء الإعدادية بنات
   نفس فكرة التطبيق الأصلي: علامة مطبوعة ← مقطع.
   هنا العلامة كود الدرس، والمقطع درس تكنولوجيا التعليم. */

const ICONS = {
  monitor: '<path d="M3 4h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v9h16V6H4zm5 12h6v2h3v2H6v-2h3v-2z"/>',
  window: '<path d="M3 4h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 4v10h16V8H4zm1-2.2h1.6v1.4H5V5.8zm2.6 0h1.6v1.4H7.6V5.8z"/>',
  globe: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 9h-3a15 15 0 0 0-1.2-5.4A8 8 0 0 1 18.9 11zM12 4.2c.9 1.2 1.9 3.5 2 6.8h-4c.1-3.3 1.1-5.6 2-6.8zM5.1 11a8 8 0 0 1 4.2-5.4A15 15 0 0 0 8.1 11h-3zm0 2h3c.1 2.1.6 4 1.2 5.4A8 8 0 0 1 5.1 13zM12 19.8c-.9-1.2-1.9-3.5-2-6.8h4c-.1 3.3-1.1 5.6-2 6.8zm3.7-1.4c.6-1.4 1.1-3.3 1.2-5.4h3a8 8 0 0 1-4.2 5.4z"/>',
  shield: '<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3zm0 2.2 6 2.3v4.5c0 3.9-2.5 7.4-6 8.8-3.5-1.4-6-4.9-6-8.8V6.5l6-2.3zm-1 3.6v3H8v2h3v3h2v-3h3v-2h-3v-3h-2z"/>'
};

const state = { lessons: [], camStream: null, rafId: null, stop: false };
const $ = (id) => document.getElementById(id);

function fillChrome() {
  const a = window.APP;
  document.title = a.headline;
  $('appName').textContent = a.name;
  $('schoolName').textContent = a.school;
  $('headline').textContent = a.headline;
  $('headlineEn').textContent = a.headlineEn;
  $('subject').textContent = a.subject;
  $('scanBtnText').textContent = a.scanBtn;
  $('qrBtn').textContent = a.qrBtn;
  $('hint').textContent = a.hint;
  $('playerNote').textContent = a.lessonNote;
}

function openLesson(lesson) {
  $('playerTitle').textContent = lesson.name;
  const v = $('video');
  v.src = 'assets/lesson_' + lesson.id + '.mp4';
  $('player').hidden = false;
  v.play().catch(() => {});
}

function closeLesson() {
  const v = $('video');
  v.pause();
  v.removeAttribute('src');
  v.load();
  $('player').hidden = true;
}

function renderPoster() {
  const box = $('poster');
  box.innerHTML = '';
  state.lessons.forEach((l) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'place';
    b.innerHTML =
      '<span class="ic"><svg viewBox="0 0 24 24">' + (ICONS[l.icon] || ICONS.monitor) + '</svg></span>' +
      '<span class="tx"><span class="nm"></span><span class="sb"></span></span>' +
      '<span class="go">‹</span>';
    b.querySelector('.nm').textContent = l.name;
    b.querySelector('.sb').textContent = l.sub || '';
    b.addEventListener('click', () => openLesson(l));
    box.appendChild(b);
  });
}

function renderQrSheet() {
  const grid = $('qrGrid');
  grid.innerHTML = '';
  state.lessons.forEach((l) => {
    const fig = document.createElement('figure');
    const img = document.createElement('img');
    img.src = 'qr/qr_' + l.id + '.png';
    img.alt = 'كود ' + l.name;
    const cap = document.createElement('figcaption');
    cap.textContent = l.name;
    fig.appendChild(img);
    fig.appendChild(cap);
    grid.appendChild(fig);
  });
}

async function startScan() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    $('hint').textContent = 'المتصفح ده مش بيسيب الصفحة تفتح الكاميرا. استخدم كاميرا الموبايل على الكود المطبوع.';
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } }, audio: false
    });
    state.camStream = stream;
    const cam = $('cam');
    cam.srcObject = stream;
    await cam.play();
    $('scanner').hidden = false;
    $('scanMsg').textContent = 'بيدور على كود…';
    state.stop = false;
    tick();
  } catch (err) {
    $('hint').textContent = 'الكاميرا مش متاحة هنا (' + (err && err.name ? err.name : 'خطأ') +
      '). الصفحة لازم تكون على https ومفتوحة مباشرة مش جوه إطار.';
  }
}

function tick() {
  if (state.stop) return;
  const cam = $('cam');
  if (cam.readyState === cam.HAVE_ENOUGH_DATA) {
    const c = document.createElement('canvas');
    c.width = cam.videoWidth;
    c.height = cam.videoHeight;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(cam, 0, 0, c.width, c.height);
    const img = ctx.getImageData(0, 0, c.width, c.height);
    const code = window.jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
    if (code && code.data) {
      const id = parseLessonId(code.data);
      const lesson = state.lessons.find((l) => l.id === id);
      if (lesson) {
        $('scanMsg').textContent = 'تم: ' + lesson.name;
        stopScan();
        openLesson(lesson);
        return;
      }
      $('scanMsg').textContent = 'كود مش معروف: ' + code.data.slice(0, 40);
    }
  }
  state.rafId = requestAnimationFrame(tick);
}

function parseLessonId(text) {
  const m = /[?&]lesson=([^&#]+)/.exec(text);
  if (m) return decodeURIComponent(m[1]);
  const m2 = /^lesson:([a-z0-9_-]+)$/i.exec(text.trim());
  return m2 ? m2[1] : '';
}

function stopScan() {
  state.stop = true;
  if (state.rafId) cancelAnimationFrame(state.rafId);
  state.rafId = null;
  if (state.camStream) {
    state.camStream.getTracks().forEach((t) => t.stop());
    state.camStream = null;
  }
  $('cam').srcObject = null;
  $('scanner').hidden = true;
}

async function boot() {
  fillChrome();
  const res = await fetch('lessons.json', { cache: 'no-store' });
  state.lessons = await res.json();
  renderPoster();
  renderQrSheet();

  $('scanBtn').addEventListener('click', startScan);
  $('closeScanner').addEventListener('click', stopScan);
  $('closePlayer').addEventListener('click', closeLesson);
  $('qrBtn').addEventListener('click', () => { $('qrSheet').hidden = false; });
  $('closeQr').addEventListener('click', () => { $('qrSheet').hidden = true; });

  const id = new URLSearchParams(location.search).get('lesson');
  if (id) {
    const lesson = state.lessons.find((l) => l.id === id);
    if (lesson) openLesson(lesson);
  }
}

boot();
