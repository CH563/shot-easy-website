import test from 'node:test';
import assert from 'node:assert/strict';
import { toolInsets } from '../src/components/navigation/toolViewport.ts';

test('no anchored content leaves normal document scrolling intact', () => {
    assert.equal(toolInsets(0, 0), 0);
});

test('reserve the larger of the body inset and the anchor with its handle, once', () => {
    assert.equal(toolInsets(144, 119), 159);
    assert.equal(toolInsets(149, 124), 164);
    assert.equal(toolInsets(0, 95), 135);
    assert.equal(toolInsets(170, 95), 184);
    assert.equal(toolInsets(72.5, 0), 87);
});
