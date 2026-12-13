import test from 'node:test';
import assert from 'node:assert/strict';
import { floatingInsets, toolInsets } from '../src/components/navigation/toolViewport.ts';

test('no anchored content leaves normal document scrolling intact', () => {
    assert.equal(toolInsets(0, 0), 0);
});

test('reserve floating bars at either edge and release them offscreen', () => {
    assert.deepEqual(floatingInsets(16, 50, 844), { top: 66, bottom: 0 });
    assert.deepEqual(floatingInsets(856, 50, 922), { top: 0, bottom: 66 });
    assert.deepEqual(floatingInsets(-65, 50, 844), { top: 0, bottom: 0 });
    assert.deepEqual(floatingInsets(844, 50, 844), { top: 0, bottom: 0 });
});

test('reserve the larger of the body inset and the anchor with its handle, once', () => {
    assert.equal(toolInsets(144, 119), 159);
    assert.equal(toolInsets(149, 124), 164);
    assert.equal(toolInsets(0, 95), 135);
    assert.equal(toolInsets(170, 95), 184);
    assert.equal(toolInsets(72.5, 0), 87);
});
