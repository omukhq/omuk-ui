// The keys that every list here shares: the arrow keys, Home and End move
// through the items, and typing letters finds an item by its text. Menu,
// Select, Tabs, Radio group, Segmented, Combobox and Command use these, so
// the keys work the same in each. No React: each component keeps its own
// focus (real focus, or aria-activedescendant).

export type MoveOptions = {
  /** Which arrow keys move: Up and Down, Left and Right, or all four. */
  orientation?: 'vertical' | 'horizontal' | 'both';
  /** Past the last item, go to the first (and back). Else stay at the end. */
  loop?: boolean;
  /** Home and End go to the first and the last item. */
  homeEnd?: boolean;
};

/**
 * The index that `key` moves to in a list of `count` items, from the item
 * at `from` (-1 when none has focus). Null when the key does not move, so
 * the caller leaves the key to the browser. With no item yet, forward goes
 * to the first and back to the last.
 */
export function moveIndex(
  key: string,
  from: number,
  count: number,
  { orientation = 'vertical', loop = true, homeEnd = true }: MoveOptions = {},
): number | null {
  const last = count - 1;
  if (last < 0) return null;
  if (homeEnd && key === 'Home') return 0;
  if (homeEnd && key === 'End') return last;
  // The arrow's step: +1 forward, -1 back, 0 for any other key.
  const step =
    orientation === 'horizontal'
      ? 0
      : key === 'ArrowDown'
        ? 1
        : key === 'ArrowUp'
          ? -1
          : 0;
  const by =
    step ||
    (orientation === 'vertical'
      ? 0
      : key === 'ArrowRight'
        ? 1
        : key === 'ArrowLeft'
          ? -1
          : 0);
  if (!by) return null;
  if (from < 0) return by > 0 ? 0 : last;
  const next = from + by;
  if (loop) return (next + count) % count;
  return Math.min(Math.max(next, 0), last);
}

/** Typed letters join into one search while each comes within this time. */
export const TYPEAHEAD_RESET = 750;

/** What the user has typed so far: the text and the time of the last key. */
export type Typed = { text: string; at: number };

/** A key that types a character: one character, no Ctrl, Command or Alt. */
export function isPrintable(event: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}) {
  return (
    event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey
  );
}

/**
 * The next item whose text starts with what the user typed, from the item
 * at `from`. A repeated first letter steps on to the next match; more
 * letters narrow the search from the current item. Space is part of a
 * search only after a letter ("new f"); alone, it is left to the item.
 * `textOf` returns null for an item that cannot be found (a disabled one).
 */
export function typeahead<T>(
  items: readonly T[],
  textOf: (item: T) => string | null,
  typed: Typed,
  key: string,
  now: number,
  from: number,
): T | undefined {
  if (now - typed.at > TYPEAHEAD_RESET) typed.text = '';
  if (key === ' ' && typed.text === '') return undefined;
  typed.text += key.toLowerCase();
  typed.at = now;
  const start = typed.text.length === 1 ? from + 1 : Math.max(from, 0);
  const order = [...items.slice(start), ...items.slice(0, start)];
  return order.find((item) =>
    textOf(item)?.trim().toLowerCase().startsWith(typed.text),
  );
}
