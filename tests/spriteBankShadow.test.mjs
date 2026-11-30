import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAltitudeShadowStyle,
  computeBankTransform25D
} from '../src/vfx/spriteBankShadow.js';

test('computeAltitudeShadowStyle pulls shadow tight and crisp on Flight Deck and offsets softer at Angels 20', () => {
  const onDeck = computeAltitudeShadowStyle({ visualPlane: 0, deckWeight: 1, isSuper: false });
  const hardDeck = computeAltitudeShadowStyle({ visualPlane: 0, deckWeight: 0, isSuper: false });
  const angels20 = computeAltitudeShadowStyle({ visualPlane: 1, deckWeight: 0, isSuper: false });
  const superSt = computeAltitudeShadowStyle({ visualPlane: 1, deckWeight: 0, isSuper: true });

  assert.ok(onDeck.offsetX < hardDeck.offsetX && hardDeck.offsetX < angels20.offsetX, 'shadow offset grows cleanly with altitude');
  assert.ok(onDeck.alpha > hardDeck.alpha && hardDeck.alpha > angels20.alpha, 'shadow becomes crisper closer to deck/ocean');
  assert.ok(onDeck.shadowScale > angels20.shadowScale, 'shadow stays near 1:1 on deck and shrinks slightly at Angels 20');
  assert.ok(superSt.offsetY > angels20.offsetY, 'Mach 2 Super State casts farthest shadow');
});

test('computeBankTransform25D foreshortens wingspan symmetrically and flips raised sunlit wing side cleanly', () => {
  const level = computeBankTransform25D(0);
  const bankLeft = computeBankTransform25D(-0.9);
  const bankRight = computeBankTransform25D(0.9);

  assert.equal(level.scaleX, 1);
  assert.equal(level.skewY, 0);
  assert.equal(level.shiftX, 0);
  assert.equal(level.highlightAlpha, 0);
  assert.equal(level.specularAlpha, 0);

  assert.ok(bankRight.scaleX < 0.62 && bankRight.scaleX >= 0.42, `maxed 2.5D cosine foreshortening (got ${bankRight.scaleX})`);
  assert.equal(bankLeft.scaleX, bankRight.scaleX, 'left and right bank foreshorten symmetrically');
  assert.equal(bankLeft.skewY, -bankRight.skewY, 'perspective skew mirrors symmetrically');
  assert.equal(bankLeft.shiftX, -bankRight.shiftX, '3D roll shift mirrors symmetrically');
  assert.equal(bankRight.raisedSide, -1, 'right bank lifts port (-X) wing into sunlight');
  assert.equal(bankLeft.raisedSide, 1, 'left bank lifts starboard (+X) wing into sunlight');
  assert.ok(bankRight.specularAlpha > 0.35, 'strong moving specular highlight ridge during hard bank');
  assert.ok(bankRight.shadowAlpha > bankRight.highlightAlpha, 'dipped wing shadow reads deeper than sunlit rim');
});
