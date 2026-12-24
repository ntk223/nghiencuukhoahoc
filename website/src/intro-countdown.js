export function mountIntroCountdown({ screen, seconds = 5, onComplete }) {
  const number = screen.querySelector('.countdown-number');
  const status = screen.querySelector('.countdown-status');
  const deadline = performance.now() + seconds * 1000;
  let timer;
  let finished = false;
  let previous;

  function tick() {
    if (finished) return;
    clearTimeout(timer);
    const milliseconds = Math.max(0, deadline - performance.now());
    const remaining = Math.ceil(milliseconds / 1000);
    if (remaining <= 0) {
      finished = true;
      document.removeEventListener('visibilitychange', onVisibility);
      screen.inert = true;
      screen.setAttribute('aria-hidden', 'true');
      screen.classList.add('is-leaving');
      onComplete();
      const fade = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220;
      setTimeout(() => { screen.hidden = true; }, fade);
      return;
    }
    if (remaining !== previous) {
      number.textContent = String(remaining);
      status.textContent = `Còn ${remaining} giây.`;
      previous = remaining;
    }
    // Use elapsed time so a throttled background tab doesn't add extra seconds.
    timer = setTimeout(tick, Math.max(20, milliseconds - (remaining - 1) * 1000));
  }

  function onVisibility() {
    if (!document.hidden) tick();
  }

  document.addEventListener('visibilitychange', onVisibility);
  tick();
}
