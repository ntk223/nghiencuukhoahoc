const waitForLibrary = async () => {
  const deadline = performance.now() + 10000;
  while (!window.ScratchCard) {
    if (performance.now() > deadline) throw new Error('Không tải được thư viện lau tuyết.');
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
};

export async function mountFrost({ container, imageUrl, onProgress, onComplete }) {
  await waitForLibrary();
  let scratch;
  let released = false;
  let previousPercent = 0;
  let lastSample = 0;

  function paintSnowCover() {
    const image = scratch.scratchImage;
    const { width, height } = scratch.canvas;
    const ratio = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const sourceWidth = width / ratio;
    const sourceHeight = height / ratio;
    scratch.ctx.save();
    scratch.ctx.globalCompositeOperation = 'source-over';
    scratch.ctx.filter = 'none';
    scratch.ctx.clearRect(0, 0, width, height);
    // Crop like CSS cover instead of stretching the polygonal snow on phones.
    scratch.ctx.drawImage(image,
      (image.naturalWidth - sourceWidth) / 2, (image.naturalHeight - sourceHeight) / 2,
      sourceWidth, sourceHeight, 0, 0, width, height);
    scratch.ctx.restore();
  }

  function finish() {
    if (released) return;
    released = true;
    onProgress(100);
    onComplete();
  }

  async function build() {
    if (released) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const scale = Math.min(1, 1100 / Math.max(width, height));
    container.replaceChildren();
    scratch = new window.ScratchCard(container, {
      scratchType: window.SCRATCH_TYPE.LINE,
      containerWidth: Math.round(width * scale),
      containerHeight: Math.round(height * scale),
      imageForwardSrc: imageUrl,
      imageBackgroundSrc: '',
      htmlBackground: '<span class="sr-only">Làm sạch lớp tuyết để mở quà.</span>',
      clearZoneRadius: (width < 600 ? 66 : 95) * scale,
      percentToFinish: 45,
      enabledPercentUpdate: true,
      callback: finish,
    });

    // The upstream engine expects unscaled mousemove events. Extend it for
    // down/touch events and a smaller backing canvas on high-resolution screens.
    scratch.mousePosition = (event) => {
      const point = event.touches?.[0] || event.changedTouches?.[0] || event;
      const rect = scratch.canvas.getBoundingClientRect();
      return [
        ((point.clientX - rect.left) / rect.width) * scratch.canvas.width - scratch.config.clearZoneRadius,
        ((point.clientY - rect.top) / rect.height) * scratch.canvas.height - scratch.config.clearZoneRadius,
      ];
    };

    // Sample at a bounded rate instead of reading every pixel on every move.
    scratch.updatePercent = () => {
      const now = performance.now();
      if (now - lastSample < 130) return previousPercent;
      lastSample = now;
      const pixels = scratch.ctx.getImageData(0, 0, scratch.canvas.width, scratch.canvas.height).data;
      let clear = 0;
      let sampled = 0;
      for (let i = 3; i < pixels.length; i += 64) {
        sampled++;
        if (pixels[i] < 32) clear++;
      }
      previousPercent = Math.max(previousPercent, (clear / sampled) * 100);
      onProgress(Math.min(99, Math.round((previousPercent / 45) * 100)));
      if (previousPercent > 45) finish();
      return previousPercent;
    };

    await scratch.init();
    paintSnowCover();
    if (previousPercent > 0) {
      // A resize restarts the image so the wipe geometry remains aligned.
      previousPercent = 0;
      onProgress(0);
    }
    container.classList.add('frost-loaded');
  }

  let resizeTimer;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (released || !scratch) return;
      const snapshot = document.createElement('canvas');
      snapshot.width = scratch.canvas.width;
      snapshot.height = scratch.canvas.height;
      snapshot.getContext('2d').drawImage(scratch.canvas, 0, 0);
      const scale = Math.min(1, 1100 / Math.max(innerWidth, innerHeight));
      scratch.canvas.width = Math.round(innerWidth * scale);
      scratch.canvas.height = Math.round(innerHeight * scale);
      if (previousPercent > 0) scratch.ctx.drawImage(snapshot, 0, 0, scratch.canvas.width, scratch.canvas.height);
      else paintSnowCover();
      scratch.config.clearZoneRadius = (innerWidth < 600 ? 66 : 95) * scale;
    }, 180);
  };
  window.addEventListener('resize', onResize);
  await build();

  return {
    reveal: finish,
    destroy() {
      released = true;
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      container.replaceChildren();
    },
  };
}
