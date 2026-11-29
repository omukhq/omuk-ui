// Selection as in a file manager, with no React: useSelection
// (selection.tsx) keeps the state and calls these on presses and keys.
//
//   click                 selects only that item
//   Shift + click         selects from the anchor to that item
//   Ctrl/Cmd + click      adds or removes one item
//   Shift + arrow         grows or shrinks the range from the anchor
//   Ctrl/Cmd + A          selects all
//
// `anchor` is where a range starts (the last item clicked on its own);
// `focus` is where it ends. The value always keeps the items' order.

export type SelectionState = {
  value: readonly string[];
  anchor: string | null;
  focus: string | null;
};

/** The items from `a` to `b`, both included, in the items' order. */
function between(items: readonly string[], a: string, b: string) {
  const from = items.indexOf(a);
  const to = items.indexOf(b);
  if (from < 0 || to < 0) return [b];
  return items.slice(Math.min(from, to), Math.max(from, to) + 1);
}

/** `ids` in the items' order, with no item twice and none that is gone. */
function ordered(items: readonly string[], ids: Iterable<string>) {
  const set = new Set(ids);
  return items.filter((item) => set.has(item));
}

/** A press on an item (a row, an option), with its modifier keys. */
export function click(
  items: readonly string[],
  state: SelectionState,
  id: string,
  keys: { range: boolean; toggle: boolean },
): SelectionState {
  if (keys.range && state.anchor !== null) {
    const range = between(items, state.anchor, id);
    const value = keys.toggle ? [...state.value, ...range] : range;
    return { value: ordered(items, value), anchor: state.anchor, focus: id };
  }
  if (keys.toggle) return toggle(items, state, id);
  return { value: [id], anchor: id, focus: id };
}

/** Adds or removes one item: Ctrl/Cmd + click, or Space in a list. */
export function toggle(
  items: readonly string[],
  state: SelectionState,
  id: string,
): SelectionState {
  const value = state.value.includes(id)
    ? state.value.filter((each) => each !== id)
    : [...state.value, id];
  return { value: ordered(items, value), anchor: id, focus: id };
}

/**
 * A row's checkbox turned on or off. With Shift, every item from the anchor
 * to this one takes the same state (as in a mail app).
 */
export function check(
  items: readonly string[],
  state: SelectionState,
  id: string,
  on: boolean,
  range: boolean,
): SelectionState {
  const ids =
    range && state.anchor !== null ? between(items, state.anchor, id) : [id];
  const value = on
    ? [...state.value, ...ids]
    : state.value.filter((each) => !ids.includes(each));
  return {
    value: ordered(items, value),
    anchor: range ? state.anchor : id,
    focus: id,
  };
}

/**
 * Shift + an arrow key: the range from the anchor now ends at `to`. The
 * items of the old range leave the selection, the new range joins it, and
 * any other selected item stays.
 */
export function extend(
  items: readonly string[],
  state: SelectionState,
  to: string,
): SelectionState {
  const anchor = state.anchor ?? state.focus ?? to;
  const old = state.focus === null ? [] : between(items, anchor, state.focus);
  const kept = state.value.filter((each) => !old.includes(each));
  return {
    value: ordered(items, [...kept, ...between(items, anchor, to)]),
    anchor,
    focus: to,
  };
}

/** Ctrl/Cmd + A: every item. */
export function selectAll(
  items: readonly string[],
  state: SelectionState,
): SelectionState {
  return { ...state, value: [...items] };
}
