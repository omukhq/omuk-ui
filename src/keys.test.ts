import { expect, test } from 'bun:test';
import {
  isPrintable,
  moveIndex,
  TYPEAHEAD_RESET,
  type Typed,
  typeahead,
} from './keys';

test('Down and Up step through a list and wrap at the ends', () => {
  expect(moveIndex('ArrowDown', 0, 3)).toBe(1);
  expect(moveIndex('ArrowDown', 2, 3)).toBe(0);
  expect(moveIndex('ArrowUp', 0, 3)).toBe(2);
});

test('without loop, the arrows stay at the ends', () => {
  expect(moveIndex('ArrowDown', 2, 3, { loop: false })).toBe(2);
  expect(moveIndex('ArrowUp', 0, 3, { loop: false })).toBe(0);
});

test('with no item yet, forward goes to the first and back to the last', () => {
  expect(moveIndex('ArrowDown', -1, 3)).toBe(0);
  expect(moveIndex('ArrowUp', -1, 3)).toBe(2);
  expect(moveIndex('ArrowUp', -1, 3, { loop: false })).toBe(2);
});

test('Home and End go to the ends, unless turned off', () => {
  expect(moveIndex('Home', 1, 3)).toBe(0);
  expect(moveIndex('End', 1, 3)).toBe(2);
  expect(moveIndex('Home', 1, 3, { homeEnd: false })).toBeNull();
});

test('the orientation picks the arrow keys', () => {
  expect(moveIndex('ArrowRight', 0, 3)).toBeNull();
  expect(moveIndex('ArrowRight', 0, 3, { orientation: 'horizontal' })).toBe(1);
  expect(
    moveIndex('ArrowDown', 0, 3, { orientation: 'horizontal' }),
  ).toBeNull();
  expect(moveIndex('ArrowLeft', 0, 3, { orientation: 'both' })).toBe(2);
  expect(moveIndex('ArrowDown', 0, 3, { orientation: 'both' })).toBe(1);
});

test('other keys and an empty list do not move', () => {
  expect(moveIndex('a', 0, 3)).toBeNull();
  expect(moveIndex('ArrowDown', -1, 0)).toBeNull();
});

const FRUIT = ['Apple', 'Apricot', 'Banana', 'blueberry', 'Cherry'];
const text = (item: string) => item;

function fresh(): Typed {
  return { text: '', at: -Infinity };
}

test('a letter finds the next item that starts with it', () => {
  expect(typeahead(FRUIT, text, fresh(), 'b', 0, 0)).toBe('Banana');
});

test('the same letter again steps on to the next match', () => {
  const typed = fresh();
  expect(typeahead(FRUIT, text, typed, 'a', 0, -1)).toBe('Apple');
  // A new search after the pause, from Apple.
  expect(typeahead(FRUIT, text, typed, 'a', TYPEAHEAD_RESET + 1, 0)).toBe(
    'Apricot',
  );
});

test('more letters narrow the search from the current item', () => {
  const typed = fresh();
  expect(typeahead(FRUIT, text, typed, 'b', 0, -1)).toBe('Banana');
  expect(typeahead(FRUIT, text, typed, 'l', 100, 2)).toBe('blueberry');
});

test('the search wraps past the end', () => {
  expect(typeahead(FRUIT, text, fresh(), 'a', 0, 4)).toBe('Apple');
});

test('space alone is not a search; after a letter it is', () => {
  const typed = fresh();
  expect(typeahead(['New file', 'New folder'], text, typed, ' ', 0, 0)).toBe(
    undefined,
  );
  expect(typed.text).toBe('');
  typeahead(['New file', 'New folder'], text, typed, 'n', 0, -1);
  typeahead(['New file', 'New folder'], text, typed, 'e', 10, 0);
  typeahead(['New file', 'New folder'], text, typed, 'w', 20, 0);
  typeahead(['New file', 'New folder'], text, typed, ' ', 30, 0);
  expect(typeahead(['New file', 'New folder'], text, typed, 'f', 40, 0)).toBe(
    'New file',
  );
  expect(typeahead(['New file', 'New folder'], text, typed, 'o', 50, 0)).toBe(
    'New folder',
  );
});

test('an item whose text is null is never found', () => {
  const skip = (item: string) => (item === 'Banana' ? null : item);
  expect(typeahead(FRUIT, skip, fresh(), 'b', 0, -1)).toBe('blueberry');
});

test('isPrintable: one character with no Ctrl, Command or Alt', () => {
  const plain = { ctrlKey: false, metaKey: false, altKey: false };
  expect(isPrintable({ key: 'a', ...plain })).toBe(true);
  expect(isPrintable({ key: ' ', ...plain })).toBe(true);
  expect(isPrintable({ key: 'Enter', ...plain })).toBe(false);
  expect(isPrintable({ key: 'a', ...plain, metaKey: true })).toBe(false);
});
