import '@fontsource/be-vietnam-pro/latin-400.css';
import '@fontsource/be-vietnam-pro/vietnamese-400.css';
import '@fontsource/be-vietnam-pro/latin-500.css';
import '@fontsource/be-vietnam-pro/vietnamese-500.css';
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/vietnamese-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/vietnamese-500.css';
import '@fontsource/cormorant-garamond/latin-400-italic.css';
import '@fontsource/cormorant-garamond/vietnamese-400-italic.css';
import { createIcons, Snowflake, RotateCcw, Hand, X, ChevronLeft, ChevronRight, Heart, Gift, Volume2, VolumeX, ArrowRight, TreePine, FileText } from 'lucide';
import { createChristmasScene } from './outdoor-scene.js';
import { mountFrost } from './frost.js';
import { createCard } from './card.js';
import { createGiftGame, GIFT_IDS } from './game.js';
import { mountMusic } from './music.js';
import { createTreePhotoOrnaments } from './tree-photos.js';
import { mountIntroCountdown } from './intro-countdown.js';
import './card.css';
import './scene-theme.css';

const base = import.meta.env.BASE_URL;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const icons = { Snowflake, RotateCcw, Hand, X, ChevronLeft, ChevronRight, Heart, Gift, Volume2, VolumeX, ArrowRight, TreePine, FileText };
const refreshIcons = () => createIcons({ icons, attrs: { 'stroke-width': 1.4 } });
const app = document.querySelector('#app');

app.innerHTML = `
  <main class="experience is-frozen is-counting" id="experience">
    <h1 class="sr-only experience-title">Đợi một chút nhé</h1>
    <section class="countdown-screen" aria-labelledby="countdown-title">
      <div class="countdown-content">
        <span class="countdown-file" aria-hidden="true"><i data-lucide="file-text"></i></span>
        <h2 id="countdown-title">Không có tài liệu gì đâu =))))</h2>
        <span class="countdown-number" aria-hidden="true">5</span>
        <span class="countdown-status sr-only" role="status" aria-live="polite">Còn 5 giây.</span>
      </div>
    </section>
    <header class="scene-toolbar" inert>
      <span class="scene-label"><i data-lucide="snowflake"></i>Một góc Giáng sinh</span>
      <div class="scene-tools">
        <button class="scene-tool music-toggle" aria-label="Bật nhạc Giáng sinh" aria-pressed="false" title="Bật nhạc Giáng sinh"><i data-lucide="volume-2" class="music-on-icon"></i><i data-lucide="volume-x" class="music-off-icon"></i><span>Nhạc Noel</span></button>
        <button class="scene-tool snow-toggle" aria-label="Tắt tuyết rơi" aria-pressed="true" title="Tắt tuyết rơi"><i data-lucide="snowflake"></i><span>Tuyết rơi</span></button>
        <button class="scene-tool replay-button" aria-label="Trải nghiệm lại từ đầu" title="Trải nghiệm lại"><i data-lucide="rotate-ccw"></i><span>Lại từ đầu</span></button>
      </div>
    </header>

    <div class="world" id="world" role="group" aria-hidden="true" aria-label="Làng Noel nhìn chéo từ trên xuống, hai nhà gỗ phía sau và sân cây thông, tàu nhỏ, năm hộp quà ở giữa">
      <div class="gift-targets" inert>${GIFT_IDS.map((id, i) => `<button class="gift-target" data-gift="${id}" aria-label="Mở hộp quà số ${i + 1}" disabled><span class="gift-number">${String(i + 1).padStart(2, '0')}</span></button>`).join('')}</div>
      <div class="world-fallback" hidden><img src="${base}images/kenney-scene.png" alt="Khung cảnh Noel với cây thông và những hộp quà" /><p>Chọn một món quà bên dưới nhé.</p></div>
    </div>

    <section class="scene-caption" aria-label="Tìm món quà Giáng sinh" inert>
      <span class="caption-icon"><i data-lucide="gift"></i></span>
      <div class="caption-copy"><p class="invitation">Phương Linh mở quà đê!!!!</p><p class="intro" hidden></p></div>
      <button class="primary-button reopen-card" hidden><i data-lucide="heart"></i>Đọc lại thiệp</button>
      <div class="gift-progress" aria-label="Số hộp quà đã mở">${GIFT_IDS.map(() => '<span></span>').join('')}</div>
    </section>
    <p class="gift-message" role="status" aria-live="polite"></p>
    <p class="gift-announcement sr-only" role="status" aria-live="polite"></p>

    <section class="frost-screen" aria-labelledby="frost-title" aria-hidden="true" inert>
      <div class="frost-surface" id="frost-surface"></div>
      <h2 id="frost-title" class="sr-only">Lau tuyết để mở quà Giáng sinh</h2>
      <div class="frost-topline" aria-hidden="true"><i data-lucide="snowflake"></i></div>
      <div class="frost-copy">
        <div class="wipe-gesture" aria-hidden="true"><i data-lucide="chevron-left" class="wipe-direction"></i><span class="wipe-trail"></span><i data-lucide="hand" class="wipe-hand"></i><i data-lucide="chevron-right" class="wipe-direction"></i></div>
        <span class="frost-status sr-only" role="status">Đang chuẩn bị một chút phép màu…</span>
      </div>
      <div class="frost-bottom"><button class="skip-frost" aria-label="Mở điều bất ngờ" title="Mở điều bất ngờ" disabled><i data-lucide="arrow-right" aria-hidden="true"></i></button></div>
      <div class="wipe-progress-track"><div></div></div>
    </section>
  </main>`;
refreshIcons();

const experience = document.querySelector('.experience');
const frostScreen = document.querySelector('.frost-screen');
const giftTargets = document.querySelector('.gift-targets');
const giftButtons = [...document.querySelectorAll('.gift-target')];
const message = document.querySelector('.gift-message');
const giftAnnouncement = document.querySelector('.gift-announcement');
const status = document.querySelector('.frost-status');
const skip = document.querySelector('.skip-frost');
const reopen = document.querySelector('.reopen-card');
const world = document.querySelector('.world');
const originalTitle = document.title;
document.title = 'Đợi xíu…';
mountIntroCountdown({
  screen: document.querySelector('.countdown-screen'),
  seconds: 5,
  onComplete: () => {
    experience.classList.remove('is-counting');
    frostScreen.inert = false;
    frostScreen.removeAttribute('aria-hidden');
    world.removeAttribute('aria-hidden');
    document.querySelector('.experience-title').textContent = 'Một góc Giáng sinh dành riêng cho bạn';
    document.title = originalTitle;
  },
});
const game = createGiftGame();
let scene;
let frost;
let card;
let fallbackPhotos;
let photosPrepared = false;
let unlocked = false;
let busy = false;
let toastTimer;
let snowEnabled = true;

function notify(text, duration = 4500) {
  clearTimeout(toastTimer);
  message.textContent = text;
  message.classList.add('is-visible');
  toastTimer = setTimeout(() => message.classList.remove('is-visible'), duration);
}

const music = mountMusic({
  button: document.querySelector('.music-toggle'),
  src: `${base}audio/christmas-village.mp3`,
  onError: notify,
});
frostScreen.addEventListener('pointerdown', () => { void music.start(); }, { once: true });

function releaseSnow() {
  if (unlocked || experience.classList.contains('is-counting')) return;
  void music.start();
  unlocked = true;
  skip.disabled = true;
  frostScreen.classList.add('is-leaving');
  document.querySelector('.scene-caption').inert = false;
  document.querySelector('.scene-toolbar').inert = false;
  giftTargets.inert = false;
  experience.classList.remove('is-frozen');
  scene?.unlock();
  giftButtons.forEach((button) => { button.disabled = false; });
  const duration = reducedMotion ? 0.15 : 1.1;
  const clearFrost = () => { frostScreen.hidden = true; frost?.destroy(); };
  // Background tabs can throttle animation frames. Always finish the state
  // transition even if the animation ticker is paused by the browser.
  setTimeout(clearFrost, duration * 1000 + 100);
}

async function openGift(id) {
  if (!unlocked || busy) return;
  const choice = game.choose(id);
  if (choice.status === 'ignored') return;
  clearTimeout(toastTimer);
  message.classList.remove('is-visible');
  busy = true;
  giftButtons.forEach((button) => { button.disabled = true; });
  const selected = giftButtons.find((button) => button.dataset.gift === id);
  selected.classList.add('is-opened');
  selected.setAttribute('aria-label', `${selected.getAttribute('aria-label')} — đã mở`);
  document.querySelectorAll('.gift-progress span').forEach((dot, index) => { dot.classList.toggle('is-filled', index < game.openedCount); });
  if (choice.status === 'won') {
    selected.classList.add('is-winner');
    giftAnnouncement.textContent = 'Tìm thấy rồi! Đang mở thiệp dành cho bạn.';
  }
  try {
    await Promise.race([
      scene?.openGift(id, choice.status === 'won'),
      new Promise((resolve) => setTimeout(resolve, 1200)),
    ]);
  } catch (error) { console.warn('Gift transition:', error); }
  if (choice.status === 'won') {
    document.querySelector('.invitation').hidden = true;
    reopen.hidden = false;
    document.querySelector('.intro').textContent = 'Một chiếc thiệp nhỏ, chúc Phương Linh Noel vui vẻ.';
    document.querySelector('.intro').hidden = false;
    document.querySelector('.scene-caption').classList.add('has-won');
    await new Promise((resolve) => setTimeout(resolve, reducedMotion ? 0 : 650));
    showCard();
  } else {
    giftButtons.forEach((button) => { button.disabled = game.isOpened(button.dataset.gift); });
    notify('Hộp này trống rồi, Phương Linh chọn hộp khác đê!!!!', 5500);
  }
  busy = false;
}

function showCard() {
  scene?.dim(true);
  message.classList.remove('is-visible');
  card.open();
}

giftButtons.forEach((button) => {
  button.addEventListener('click', () => openGift(button.dataset.gift));
  button.addEventListener('pointerenter', () => scene?.hoverGift(button.dataset.gift, true));
  button.addEventListener('pointerleave', () => scene?.hoverGift(button.dataset.gift, false));
  button.addEventListener('focus', () => scene?.hoverGift(button.dataset.gift, true));
  button.addEventListener('blur', () => scene?.hoverGift(button.dataset.gift, false));
});
skip.addEventListener('click', releaseSnow);
document.querySelector('.replay-button').addEventListener('click', () => location.reload());
document.querySelector('.snow-toggle').addEventListener('click', (event) => {
  snowEnabled = !snowEnabled;
  scene?.setSnowEnabled(snowEnabled);
  const button = event.currentTarget;
  button.setAttribute('aria-pressed', String(snowEnabled));
  button.setAttribute('aria-label', snowEnabled ? 'Tắt tuyết rơi' : 'Bật tuyết rơi');
  button.title = snowEnabled ? 'Tắt tuyết rơi' : 'Bật tuyết rơi';
});
reopen.addEventListener('click', showCard);

async function start() {
  let content;
  try {
    const response = await fetch(`${base}content.json`);
    if (!response.ok) throw new Error(`Content ${response.status}`);
    content = await response.json();
  } catch {
    content = { recipientName: 'Phương Linh', greeting: 'Noel vui vẻ nha!', senderName: 'Một người bạn mới', letter: ['Chúc Linh một mùa Giáng sinh thật vui và những ngày cuối năm dễ chịu.'], closing: 'Mong chiếc thiệp nhỏ này mang đến cho Linh một nụ cười.', photos: [] };
  }
  const deadline = performance.now() + 10000;
  while (!window.St?.PageFlip) {
    if (performance.now() > deadline) throw new Error('Thư viện thiệp chưa sẵn sàng. Bạn hãy tải lại trang nhé.');
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  card = createCard({
    content,
    onClose: () => { scene?.dim(false); },
    onOpen: async () => {
      if (photosPrepared) return;
      photosPrepared = true;
      const count = await (scene ? scene.revealPhotos(content.photos || [], { animate: false }) : fallbackPhotos?.reveal(content.photos || [], { animate: false }));
      if (count) {
        document.querySelector('.intro').textContent = 'Chạm vào ảnh trên cây để xem lại nha!';
        giftAnnouncement.textContent = `Đã treo ${count} ảnh lên cây thông. Chạm vào từng ảnh để xem lớn.`;
      }
    },
    refreshIcons,
  });
  try {
    scene = await createChristmasScene({
      container: world,
      onLoading: (percent) => { status.textContent = `Đang chuẩn bị thiệp… ${percent}%`; },
      onGiftPositions: (positions) => {
        positions.forEach(({ id, x, y }) => {
          const button = giftButtons.find((item) => item.dataset.gift === id);
          button.style.left = `${x}px`;
          button.style.top = `${y}px`;
        });
      },
    });
  } catch (error) {
    console.warn('Using the accessible scene fallback:', error);
    world.classList.add('has-fallback');
    world.querySelector('.world-fallback').hidden = false;
    world.querySelector('canvas')?.remove();
    fallbackPhotos = createTreePhotoOrnaments({ container: world });
  }
  skip.disabled = false;
  status.textContent = 'Dùng chuột hoặc ngón tay để lau tuyết';
  try {
    frost = await mountFrost({
      container: document.querySelector('#frost-surface'),
      imageUrl: `${base}images/snow-lowpoly.png`,
      onProgress: (percent) => {
        if (percent > 0) {
          frostScreen.classList.add('is-wiping');
          experience.classList.add('is-revealing');
        }
        document.querySelector('.wipe-progress-track > div').style.width = `${percent}%`;
        status.textContent = percent > 0 ? `Một chút nữa thôi… ${percent}%` : 'Dùng chuột hoặc ngón tay để lau tuyết';
      },
      onComplete: releaseSnow,
    });
  } catch (error) {
    console.warn('Frost canvas unavailable:', error);
    status.textContent = 'Chạm “Mở điều bất ngờ” để nhận món quà nhé.';
  }
}

start().catch((error) => {
  console.error(error);
  status.textContent = error.message;
  skip.textContent = 'Thử tải lại';
  skip.setAttribute('aria-label', 'Thử tải lại');
  skip.title = error.message;
  skip.disabled = false;
  skip.replaceWith(skip.cloneNode(true));
  document.querySelector('.skip-frost').addEventListener('click', () => location.reload());
});
