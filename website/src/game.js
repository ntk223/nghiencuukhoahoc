export const GIFT_IDS = ['gift-1', 'gift-2', 'gift-3', 'gift-4', 'gift-5'];

export function createGiftGame(random = Math.random) {
  const winnerIndex = Math.min(GIFT_IDS.length - 1, Math.max(0, Math.floor(random() * GIFT_IDS.length)));
  const winningGiftId = GIFT_IDS[winnerIndex];
  const opened = new Set();
  let won = false;

  return {
    choose(id) {
      if (!GIFT_IDS.includes(id) || opened.has(id) || won) return { status: 'ignored' };
      opened.add(id);
      const correct = id === winningGiftId;
      if (correct) won = true;
      return { status: correct ? 'won' : 'miss', openedCount: opened.size, remaining: GIFT_IDS.length - opened.size };
    },
    isOpened: (id) => opened.has(id),
    get won() { return won; },
    get openedCount() { return opened.size; },
  };
}

export function resolvePhotoSrc(src, baseUrl) {
  if (typeof src !== 'string' || !src.trim()) return null;
  try {
    const url = new URL(src.trim(), baseUrl);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
