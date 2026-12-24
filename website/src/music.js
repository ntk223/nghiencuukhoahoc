// Start from a real user gesture, so mobile browsers can allow playback.
export function mountMusic({ button, src, onError }) {
  const track = new Audio();
  track.id = 'christmas-music';
  track.preload = 'none';
  track.src = src;
  track.loop = true;
  track.volume = 0.3;
  document.body.append(track);
  let wanted = true;
  let started = false;
  try { wanted = localStorage.getItem('noel-music') !== 'off'; } catch { /* Storage is optional. */ }

  function sync() {
    const playing = !track.paused && !track.error;
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', playing ? 'Tắt nhạc Giáng sinh' : 'Bật nhạc Giáng sinh');
    button.title = playing ? 'Tắt nhạc Giáng sinh' : 'Bật nhạc Giáng sinh';
  }

  async function play(manual = false) {
    if (!wanted || document.hidden) return;
    started = true;
    try {
      await track.play();
      // A user can switch music off while its first network request is pending.
      if (!wanted || document.hidden) track.pause();
    } catch {
      if (manual && wanted) onError('Chưa phát được nhạc. Chạm nút nhạc để thử lại nhé.');
    }
    sync();
  }

  button.addEventListener('click', () => {
    wanted = track.paused;
    try { localStorage.setItem('noel-music', wanted ? 'on' : 'off'); } catch { /* Storage is optional. */ }
    if (wanted) void play(true);
    else track.pause();
    sync();
  });
  track.addEventListener('playing', sync);
  track.addEventListener('pause', sync);
  track.addEventListener('error', sync);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) track.pause();
    else if (started && wanted) void play();
  });
  window.addEventListener('pagehide', () => track.pause());
  window.addEventListener('pageshow', () => { if (started && wanted) void play(); });
  sync();
  return { start: () => play() };
}
