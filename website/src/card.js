import { resolvePhotoSrc } from './game.js';

const escapeHtml = (text = '') => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function photoMarkup(photo, index) {
  const safeSource = resolvePhotoSrc(photo?.src, new URL(import.meta.env.BASE_URL, document.baseURI));
  return `<figure class="polaroid polaroid-${index % 2}">
    <div class="photo-window ${safeSource ? 'has-photo' : 'is-blank'}" data-photo-slot="${index + 1}">
      ${safeSource ? `<img src="${escapeHtml(safeSource)}" alt="${escapeHtml(photo.caption || `Ảnh ${index + 1}`)}" loading="lazy" />` : '<span class="blank-imprint" aria-hidden="true">♡</span><span class="sr-only">Khung ảnh đang để trống</span>'}
    </div>
    <figcaption>${escapeHtml(photo?.caption || '')}</figcaption>
  </figure>`;
}

export function createCard({ content, onClose, onComplete = () => {}, refreshIcons }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'card-dialog';
  dialog.setAttribute('aria-labelledby', 'card-dialog-title');
  const photos = Array.from({ length: 4 }, (_, i) => content.photos?.[i] || { src: '', caption: '' });
  const letter = content.letter || [];
  dialog.innerHTML = `
    <div class="card-stage">
      <header class="card-topline"><span id="card-dialog-title">MỘT CHIẾC THIỆP NOEL</span><button class="icon-button card-close" aria-label="Đóng thiệp"><i data-lucide="x"></i></button></header>
      <div class="book-wrap">
        <div class="book" id="christmas-book">
          <div class="book-page book-cover" data-density="hard"><div class="page-content cover-content">
            <span class="cover-tiny">A LITTLE CHRISTMAS MAGIC</span>
            <span class="cover-snowflake" aria-hidden="true">❆</span>
            <h2>Merry<br /><em>Christmas</em></h2>
            <span class="cover-to">Gửi ${escapeHtml(content.recipientName || 'bạn')}, Noel vui nha!</span>
            <span class="cover-open">Chạm để mở thiệp</span>
          </div></div>
          <div class="book-page"><div class="page-content letter-page">
            <span class="page-eyebrow">LỜI CHÚC ĐÃ ĐƯỢC GÓI KỸ</span>
            <h3>${escapeHtml(content.greeting)}</h3>
            ${letter.slice(0, 2).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}
            <span class="page-small-mark" aria-hidden="true">❦</span>
          </div></div>
          <div class="book-page"><div class="page-content memories-page">
            <span class="page-eyebrow">NHÂN VẬT CHÍNH CỦA THIỆP</span>
            <h3>Ảnh đẹp rồi,<br /><em>lên thiệp thôi.</em></h3>
            <div class="photo-pair">${photoMarkup(photos[0], 0)}${photoMarkup(photos[1], 1)}</div>
          </div></div>
          <div class="book-page"><div class="page-content memories-page">
            <span class="page-eyebrow">BỘ SƯU TẬP NOEL</span>
            <h3>Thêm hai tấm,<br /><em>cho đủ bộ.</em></h3>
            <div class="photo-pair">${photoMarkup(photos[2], 2)}${photoMarkup(photos[3], 3)}</div>
          </div></div>
          <div class="book-page"><div class="page-content closing-page">
            <span class="page-eyebrow">SẮP HẾT RỒI, YÊN TÂM</span>
            <h3>Chốt lại là:<br /><em>Noel vui nha!</em></h3>
            ${letter.slice(2).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}
            <p class="closing-quote">${escapeHtml(content.closing)}</p>
            <span class="signature-intro">Người gửi thiệp,</span><span class="signature">${escapeHtml(content.senderName)}</span>
          </div></div>
          <div class="book-page book-cover back-cover" data-density="hard"><div class="page-content cover-content">
            <span class="cover-snowflake" aria-hidden="true">❆</span><h3>Quà đã giao,<br /><em>Noel vui nha!</em></h3>
            <span class="cover-to">Ông già Noel xin phép tan ca.</span><span class="cover-tiny">HAVE A LOVELY CHRISTMAS</span>
          </div></div>
        </div>
      </div>
      <nav class="book-controls" aria-label="Điều khiển thiệp">
        <button class="round-button book-prev" aria-label="Trang trước"><i data-lucide="chevron-left"></i></button>
        <span class="page-counter" aria-live="polite">Bìa thiệp</span>
        <button class="round-button book-next" aria-label="Trang tiếp"><i data-lucide="chevron-right"></i></button>
      </nav>
    </div>`;
  document.body.append(dialog);
  refreshIcons();
  dialog.querySelectorAll('.photo-window img').forEach((image) => {
    image.addEventListener('error', () => {
      image.parentElement.classList.replace('has-photo', 'is-blank');
      image.parentElement.innerHTML = '<span class="blank-imprint" aria-hidden="true">♡</span><span class="sr-only">Khung ảnh đang để trống</span>';
    }, { once: true });
  });

  let pageFlip;
  let previousFocus;
  let mounted = false;
  let reachedLastPage = false;
  let completed = false;
  let autoOpenTimer;
  const previousButton = dialog.querySelector('.book-prev');
  const nextButton = dialog.querySelector('.book-next');
  const counter = dialog.querySelector('.page-counter');

  function layoutBook() {
    const mobile = innerWidth < 700;
    const availableHeight = Math.max(280, Math.min(560, innerHeight - (mobile ? 190 : 160)));
    const pageWidth = Math.floor(Math.min(mobile ? innerWidth - 46 : (innerWidth - 70) / 2, 380, availableHeight * 0.71));
    const pageHeight = Math.floor(pageWidth / 0.71);
    dialog.style.setProperty('--book-page-height', `${pageHeight}px`);
    dialog.style.setProperty('--book-page-width', `${pageWidth}px`);
    dialog.querySelector('#christmas-book').style.width = `${pageWidth * (mobile ? 1 : 2)}px`;
    pageFlip?.update();
  }

  function updateControls() {
    const current = pageFlip.getCurrentPageIndex();
    const total = pageFlip.getPageCount();
    const landscape = pageFlip.getOrientation() === 'landscape';
    const atEnd = current === total - 1;
    if (atEnd) reachedLastPage = true;
    const book = dialog.querySelector('#christmas-book');
    book.classList.toggle('is-landscape', landscape);
    book.dataset.spread = current === 0 ? 'front' : current === total - 1 ? 'back' : 'open';
    previousButton.disabled = current === 0;
    nextButton.disabled = false;
    const nextLabel = atEnd ? (completed ? 'Về cây thông' : 'Treo ảnh lên cây thông') : 'Trang tiếp';
    if (nextButton.getAttribute('aria-label') !== nextLabel) {
      nextButton.setAttribute('aria-label', nextLabel);
      nextButton.title = nextLabel;
      nextButton.innerHTML = `<i data-lucide="${atEnd ? 'tree-pine' : 'chevron-right'}"></i>`;
      refreshIcons();
    }
    counter.textContent = current === 0 ? 'Bìa thiệp' : current === total - 1 ? 'Giáng sinh vui vẻ' : `Trang ${current + 1} / ${total}`;
  }

  function mountBook() {
    if (mounted) { layoutBook(); updateControls(); return; }
    mounted = true;
    layoutBook();
    pageFlip = new window.St.PageFlip(dialog.querySelector('#christmas-book'), {
      width: 380,
      height: 535,
      size: 'stretch',
      minWidth: 200,
      maxWidth: 380,
      minHeight: 280,
      maxHeight: 560,
      autoSize: false,
      drawShadow: true,
      flippingTime: matchMedia('(prefers-reduced-motion: reduce)').matches ? 120 : 850,
      usePortrait: true,
      showCover: true,
      maxShadowOpacity: 0.22,
      mobileScrollSupport: false,
      swipeDistance: 22,
    });
    pageFlip.loadFromHTML(dialog.querySelectorAll('.book-page'));
    pageFlip.on('flip', updateControls);
    pageFlip.on('changeOrientation', updateControls);
    updateControls();
  }

  const close = () => {
    clearTimeout(autoOpenTimer);
    if (dialog.open) dialog.close();
  };
  const advance = () => {
    if (!pageFlip) return;
    if (pageFlip.getCurrentPageIndex() === pageFlip.getPageCount() - 1) close();
    else pageFlip.flipNext();
  };
  dialog.querySelector('.card-close').addEventListener('click', close);
  previousButton.addEventListener('click', () => pageFlip?.flipPrev());
  nextButton.addEventListener('click', advance);
  dialog.addEventListener('click', (event) => { if (event.target === dialog) close(); });
  dialog.addEventListener('close', () => {
    clearTimeout(autoOpenTimer);
    onClose();
    if (reachedLastPage && !completed) {
      completed = true;
      onComplete();
    }
    if (previousFocus && !previousFocus.disabled && previousFocus !== document.body) previousFocus.focus();
    else document.querySelector('.reopen-card')?.focus();
  });
  window.addEventListener('resize', () => { if (dialog.open && mounted) layoutBook(); });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); advance(); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); pageFlip?.flipPrev(); }
  });

  return {
    open() {
      previousFocus = document.activeElement;
      dialog.showModal();
      mountBook();
      dialog.querySelector('.card-close').focus();
    },
    close,
  };
}
