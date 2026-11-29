import { expect, test } from 'bun:test';
import {
  check,
  click,
  extend,
  type SelectionState,
  selectAll,
  toggle,
} from './selection-state';

const ITEMS = ['a', 'b', 'c', 'd', 'e'];
const NONE: SelectionState = { value: [], anchor: null, focus: null };
const PLAIN = { range: false, toggle: false };

test('a click selects only that item and sets the anchor', () => {
  const state = { value: ['a', 'c'], anchor: 'a', focus: 'a' };
  expect(click(ITEMS, state, 'd', PLAIN)).toEqual({
    value: ['d'],
    anchor: 'd',
    focus: 'd',
  });
});

test('Shift + click selects from the anchor, in either direction', () => {
  const start = click(ITEMS, NONE, 'b', PLAIN);
  expect(
    click(ITEMS, start, 'd', { range: true, toggle: false }).value,
  ).toEqual(['b', 'c', 'd']);
  const back = click(ITEMS, click(ITEMS, NONE, 'd', PLAIN), 'b', {
    range: true,
    toggle: false,
  });
  expect(back.value).toEqual(['b', 'c', 'd']);
  expect(back.anchor).toBe('d');
});

test('Shift + click with no anchor selects only that item', () => {
  expect(click(ITEMS, NONE, 'c', { range: true, toggle: false }).value).toEqual(
    ['c'],
  );
});

test('Ctrl/Cmd + click adds or removes one item, in the items’ order', () => {
  const one = click(ITEMS, NONE, 'd', PLAIN);
  const two = click(ITEMS, one, 'a', { range: false, toggle: true });
  expect(two.value).toEqual(['a', 'd']);
  expect(click(ITEMS, two, 'd', { range: false, toggle: true }).value).toEqual([
    'a',
  ]);
});

test('Ctrl/Cmd + Shift + click adds a range to what is selected', () => {
  const state = { value: ['a'], anchor: 'c', focus: 'c' };
  expect(click(ITEMS, state, 'e', { range: true, toggle: true }).value).toEqual(
    ['a', 'c', 'd', 'e'],
  );
});

test('toggle flips one item and moves the anchor to it', () => {
  expect(toggle(ITEMS, { value: ['b'], anchor: 'b', focus: 'b' }, 'b')).toEqual(
    { value: [], anchor: 'b', focus: 'b' },
  );
});

test('a checkbox with Shift gives the whole range its state', () => {
  const first = check(ITEMS, NONE, 'b', true, false);
  const range = check(ITEMS, first, 'e', true, true);
  expect(range.value).toEqual(['b', 'c', 'd', 'e']);
  // Unchecking with Shift clears the range from the same anchor.
  expect(check(ITEMS, range, 'c', false, true).value).toEqual(['d', 'e']);
});

test('Shift + arrow grows and shrinks the range from the anchor', () => {
  const start = click(ITEMS, NONE, 'b', PLAIN);
  const grown = extend(ITEMS, extend(ITEMS, start, 'c'), 'd');
  expect(grown.value).toEqual(['b', 'c', 'd']);
  expect(extend(ITEMS, grown, 'c').value).toEqual(['b', 'c']);
  // Past the anchor, the range turns around.
  expect(extend(ITEMS, extend(ITEMS, grown, 'b'), 'a').value).toEqual([
    'a',
    'b',
  ]);
});

test('Shift + arrow keeps items selected outside the range', () => {
  const state = { value: ['e'], anchor: 'a', focus: 'a' };
  expect(extend(ITEMS, state, 'b').value).toEqual(['a', 'b', 'e']);
});

test('selectAll selects every item', () => {
  expect(selectAll(ITEMS, NONE).value).toEqual(ITEMS);
});

test('ids that are not items are dropped', () => {
  const state = { value: ['gone', 'b'], anchor: 'b', focus: 'b' };
  expect(toggle(ITEMS, state, 'a').value).toEqual(['a', 'b']);
});
