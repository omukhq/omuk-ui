'use client';

import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useRef,
  useState,
} from 'react';
import { type ChangeDetails, changeDetails } from './change';
import { moveIndex } from './keys';
import {
  check,
  click,
  extend,
  type SelectionState,
  selectAll,
  toggle,
} from './selection-state';

// Many items selected at once, as in a file manager: click, Shift + click
// for a range, Ctrl/Cmd + click for one more, Shift + an arrow key to grow
// the range, Ctrl/Cmd + A for all. One hook gives the props for two
// patterns; the app keeps its own markup:
//
//  - A table: a Checkbox in each row (checkboxProps) and one in the head
//    (allProps). A table row cannot be "selected" for a screen reader; its
//    checkbox says it. The row (rowProps) takes the presses and the look.
//  - A list: a listbox (listProps) of options (optionProps), for ListRow.
//
// The arrow keys move between the items' checkboxes or options, one Tab
// stop for the whole set. statusProps is a live region for "3 selected".

type UseSelectionProps = {
  /** Every item's id, in the order shown. */
  items: readonly string[];
  /** The selected ids, when the parent keeps them. */
  value?: readonly string[];
  /** The selected ids at first, when the hook keeps them. */
  defaultValue?: readonly string[];
  onValueChange?: (value: string[], eventDetails: ChangeDetails) => void;
};

/** A press inside a control of its own (a link, a button) is not a pick. */
function onControl(event: MouseEvent<HTMLElement>) {
  const target = event.target as HTMLElement;
  const control = target.closest(
    'a, button, input, select, textarea, label, [role=checkbox], [contenteditable]',
  );
  return control !== null && control !== event.currentTarget;
}

export function useSelection({
  items,
  value: controlled,
  defaultValue = [],
  onValueChange,
}: UseSelectionProps) {
  const [own, setOwn] = useState<readonly string[]>(defaultValue);
  const value = (controlled ?? own).filter((id) => items.includes(id));
  const [marks, setMarks] = useState<Omit<SelectionState, 'value'>>({
    anchor: null,
    focus: null,
  });
  const nodes = useRef(new Map<string, HTMLElement>());
  const state: SelectionState = { value, ...marks };
  const selected = new Set(value);
  // The one item in the Tab order: the last one used, else the first
  // selected, else the first.
  const stop =
    (marks.focus !== null && items.includes(marks.focus) && marks.focus) ||
    value[0] ||
    items[0];

  function commit(next: SelectionState, reason: string, event?: Event) {
    setMarks({ anchor: next.anchor, focus: next.focus });
    const same =
      next.value.length === value.length &&
      next.value.every((id, at) => id === value[at]);
    if (same) return;
    const details = changeDetails(reason, event);
    onValueChange?.([...next.value], details);
    if (!details.isCanceled) setOwn(next.value);
  }

  /**
   * The item with focus becomes the Tab stop. From the latest marks: a key
   * that moves the focus has just set new ones in the same event.
   */
  function focused(id: string) {
    setMarks((now) => (now.focus === id ? now : { ...now, focus: id }));
  }

  function register(id: string) {
    return function ref(node: HTMLElement | null) {
      if (node) nodes.current.set(id, node);
      else nodes.current.delete(id);
    };
  }

  /** The arrow keys, Home, End and Ctrl/Cmd + A on an item. */
  function keys(id: string, event: KeyboardEvent<HTMLElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      commit(selectAll(items, state), 'select-all', event.nativeEvent);
      return;
    }
    const at = moveIndex(event.key, items.indexOf(id), items.length, {
      loop: false,
    });
    const to = at === null ? undefined : items[at];
    if (to === undefined) return;
    event.preventDefault();
    if (event.shiftKey) {
      // The range runs from the item the key came from, unless the last
      // range ended there: then it goes on from that range's anchor.
      const from =
        marks.focus === id ? state : { value, anchor: id, focus: id };
      commit(extend(items, from, to), 'arrow-key', event.nativeEvent);
    } else {
      setMarks({ anchor: to, focus: to });
    }
    nodes.current.get(to)?.focus();
  }

  return {
    /** The selected ids, in the items' order. */
    value,
    count: value.length,
    isSelected(id: string) {
      return selected.has(id);
    },
    selectAll(event?: Event) {
      commit(selectAll(items, state), 'select-all', event);
    },
    clear(event?: Event) {
      commit({ value: [], anchor: null, focus: null }, 'clear', event);
    },

    /** On a table row: the presses, and the selected look. */
    rowProps(id: string) {
      return {
        'data-selected': selected.has(id) ? '' : undefined,
        onPointerDown(event: PointerEvent<HTMLElement>) {
          // Shift + click would select the text between the rows too.
          if (event.shiftKey) event.preventDefault();
        },
        onClick(event: MouseEvent<HTMLElement>) {
          if (onControl(event)) return;
          const next = click(items, state, id, {
            range: event.shiftKey,
            toggle: event.ctrlKey || event.metaKey,
          });
          commit(next, 'row-press', event.nativeEvent);
        },
      };
    },

    /** On the Checkbox in a row. */
    checkboxProps(id: string) {
      return {
        checked: selected.has(id),
        tabIndex: id === stop ? 0 : -1,
        ref: register(id),
        onCheckedChange(on: boolean, details: ChangeDetails) {
          const event = details.event as globalThis.MouseEvent | undefined;
          const next = check(items, state, id, on, event?.shiftKey ?? false);
          commit(next, 'checkbox', details.event);
        },
        onKeyDown(event: KeyboardEvent<HTMLElement>) {
          keys(id, event);
        },
        onFocus() {
          focused(id);
        },
      };
    },

    /** On the Checkbox in the head: all, none, or a dash for some. */
    allProps() {
      const all = items.length > 0 && value.length === items.length;
      return {
        checked: all,
        indeterminate: value.length > 0 && !all,
        'aria-label': 'Select all',
        onCheckedChange(on: boolean, details: ChangeDetails) {
          const next = on
            ? selectAll(items, state)
            : { value: [], anchor: null, focus: null };
          commit(next, 'select-all', details.event);
        },
      };
    },

    /** On the list around the options: a listbox of many, and its name. */
    listProps(label: string) {
      return {
        role: 'listbox' as const,
        'aria-multiselectable': true,
        'aria-label': label,
      };
    },

    /** On each option, for example a ListRow. */
    optionProps(id: string) {
      return {
        role: 'option' as const,
        'aria-selected': selected.has(id),
        'data-selected': selected.has(id) ? '' : undefined,
        tabIndex: id === stop ? 0 : -1,
        ref: register(id),
        onPointerDown(event: PointerEvent<HTMLElement>) {
          if (event.shiftKey) event.preventDefault();
        },
        onClick(event: MouseEvent<HTMLElement>) {
          // Space and Enter on the option: a click with no presses
          // (`detail` 0). Space adds or removes it, as in a listbox.
          const next =
            event.detail === 0
              ? toggle(items, state, id)
              : click(items, state, id, {
                  range: event.shiftKey,
                  toggle: event.ctrlKey || event.metaKey,
                });
          commit(next, 'item-press', event.nativeEvent);
        },
        onKeyDown(event: KeyboardEvent<HTMLElement>) {
          keys(id, event);
        },
        onFocus() {
          focused(id);
        },
      };
    },

    /** On the element that says how many are selected: a live region. */
    statusProps() {
      return {
        role: 'status' as const,
        'aria-live': 'polite' as const,
        'aria-atomic': true,
      };
    },
  } as const;
}
