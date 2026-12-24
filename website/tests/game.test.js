import test from 'node:test';
import assert from 'node:assert/strict';
import { createGiftGame, GIFT_IDS, resolvePhotoSrc } from '../src/game.js';

test('each of the five boxes can be the single winning box', () => {
  for (let winningIndex = 0; winningIndex < GIFT_IDS.length; winningIndex++) {
    const game = createGiftGame(() => (winningIndex + 0.1) / GIFT_IDS.length);
    const order = GIFT_IDS.filter((_, index) => index !== winningIndex).concat(GIFT_IDS[winningIndex]);
    const results = order.map((id) => game.choose(id).status);
    assert.deepEqual(results, ['miss', 'miss', 'miss', 'miss', 'won']);
    assert.equal(game.openedCount, 5);
    assert.equal(game.won, true);
  }
});

test('repeated or invalid choices do not consume another box', () => {
  const game = createGiftGame(() => 0.99);
  assert.equal(game.choose('gift-1').status, 'miss');
  assert.equal(game.choose('gift-1').status, 'ignored');
  assert.equal(game.choose('not-a-gift').status, 'ignored');
  assert.equal(game.openedCount, 1);
  assert.equal(game.choose('gift-2').status, 'miss');
  assert.equal(game.openedCount, 2);
});

test('winning stops further boxes from opening', () => {
  const game = createGiftGame(() => 0);
  assert.equal(game.choose('gift-1').status, 'won');
  for (const id of GIFT_IDS) assert.equal(game.choose(id).status, 'ignored');
  assert.equal(game.openedCount, 1);
});

test('a winner is selected once and stays fixed through retries', () => {
  let randomCalls = 0;
  const game = createGiftGame(() => { randomCalls++; return 0.6; });
  assert.equal(game.choose('gift-1').status, 'miss');
  assert.equal(game.choose('gift-2').status, 'miss');
  assert.equal(game.choose('gift-3').status, 'miss');
  assert.equal(game.choose('gift-4').status, 'won');
  assert.equal(randomCalls, 1);
});

test('blank photos stay blank and supplied photo paths resolve under the site', () => {
  const base = 'https://example.com/christmas/';
  assert.equal(resolvePhotoSrc('', base), null);
  assert.equal(resolvePhotoSrc(undefined, base), null);
  assert.equal(resolvePhotoSrc('photos/photo-1.jpg', base), 'https://example.com/christmas/photos/photo-1.jpg');
  assert.equal(resolvePhotoSrc('javascript:alert(1)', base), null);
});
