'use client';

import { GripVerticalIcon } from 'lucide-react';
import {
  type ComponentPropsWithRef,
  createContext,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  use,
  useId,
  useRef,
  useState,
} from 'react';
import { type ChangeDetails, changeDetails } from './change';
import { landing, move, type Span, shifts } from './sortable-order';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';
import { cn } from './utils';

// A list the person puts in order (plan: markpad.md/d/xoi4b6ept6r0; owner,
// 19 Nov 2026). The first use is the column order in a data table's Columns
// menu. A short list in one direction: no drag between lists, no tree, no
// scroll while dragging.
//
// - Mouse and touch: one path, Pointer Events with the pointer captured by
//   the handle. The list still scrolls by touch outside the handle.
// - Keyboard: the handle is a toggle button. Space or Enter picks the item
//   up; then Up and Down move it, and the focus stays on the handle. Space,
//   Enter or leaving the handle puts it down; Escape puts it back where it
//   was. Plain arrow keys do nothing until then: a screen reader's arrows
//   (reading the page) must not move items, and its browse mode passes
//   Space and Enter on as a click (Modern Web Guidance audit). Escape also
//   ends a pointer drag.
// - Screen readers: the handle says what it moves and how; a live region
//   says where the item went ("Email moved to position 3 of 8").
// - Motion: while one item is dragged, the items it passes slide aside with
//   the sheet's easing; reduced motion turns it off. On the drop the new
//   order and the cleared offsets draw at once, so nothing jumps.

/** A drag in progress. */
type Drag = {
  value: string;
  pointerId: number;
  startY: number;
  spans: Span[];
  from: number;
  to: number;
  offset: number;
};

type SortableState = {
  order: readonly string[];
  drag: Drag | null;
  shifted: readonly number[];
  instructionsId: string;
  start: (value: string, event: PointerEvent<HTMLElement>) => void;
  follow: (event: PointerEvent<HTMLElement>) => void;
  drop: (event: PointerEvent<HTMLElement>) => void;
  cancel: () => void;
  step: (value: string, by: -1 | 1, event?: Event) => void;
  /** The item picked up with the keyboard, and where it was. */
  grabbed: { value: string; from: number } | null;
  grab: (value: string) => void;
  /** Puts the picked-up item down; `back` returns it to where it was. */
  release: (back: boolean, event?: Event) => void;
};

const SortableContext = createContext<SortableState | null>(null);
const ItemContext = createContext<{ value: string; label: string } | null>(
  null,
);

function useSortable() {
  const sortable = use(SortableContext);
  if (!sortable) throw new Error('A sortable part must be inside <Sortable>.');
  return sortable;
}

type SortableProps = Omit<
  ComponentPropsWithRef<'ul'>,
  'defaultValue' | 'onChange'
> & {
  /** The items' values, in their order. */
  value?: readonly string[];
  defaultValue?: readonly string[];
  /** The new order, after a drop or a key press that moved an item. */
  onValueChange?: (order: string[], eventDetails: ChangeDetails) => void;
  /** An item's name for the announcement; its `label` by default. */
  describe?: (value: string) => string;
};

function Sortable({
  value: controlled,
  defaultValue = [],
  onValueChange,
  describe,
  className,
  children,
  ...props
}: SortableProps) {
  const [own, setOwn] = useState<readonly string[]>(defaultValue);
  const order = controlled ?? own;
  const [drag, setDrag] = useState<Drag | null>(null);
  const [grabbed, setGrabbed] = useState<SortableState['grabbed']>(null);
  const [announcement, setAnnouncement] = useState('');
  const list = useRef<HTMLUListElement>(null);
  const labels = useRef(new Map<string, string>());
  const instructionsId = useId();
  // Stops listening for Escape when a pointer drag ends.
  const stopEscape = useRef<(() => void) | null>(null);

  function endDrag() {
    stopEscape.current?.();
    stopEscape.current = null;
    setDrag(null);
  }

  function nameOf(value: string) {
    return describe?.(value) ?? labels.current.get(value) ?? value;
  }

  function commit(
    from: number,
    to: number,
    reason: string,
    event: Event | undefined,
    verb = 'moved to',
  ) {
    if (from === to) return;
    const next = move(order, from, to);
    const name = nameOf(order[from] ?? '');
    const change = changeDetails(reason, event);
    onValueChange?.(next, change);
    if (change.isCanceled) return;
    setOwn(next);
    setAnnouncement(`${name} ${verb} position ${to + 1} of ${next.length}`);
  }

  const state: SortableState = {
    order,
    drag,
    shifted: drag ? shifts(drag.spans, drag.from, drag.to) : [],
    instructionsId,
    start(value, event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const from = order.indexOf(value);
      const items = list.current?.querySelectorAll<HTMLElement>(
        ':scope > [data-slot=sortable-item]',
      );
      if (from < 0 || !items) return;
      event.preventDefault();
      const handle = event.currentTarget;
      const pointerId = event.pointerId;
      handle.setPointerCapture(pointerId);
      // Escape puts the item back. The handle does not take the focus on a
      // pointer press, so the key is heard on the document, first, and
      // goes no further (a dialog around the list stays open).
      function onEscape(key: globalThis.KeyboardEvent) {
        if (key.key !== 'Escape') return;
        key.preventDefault();
        key.stopPropagation();
        if (handle.hasPointerCapture(pointerId)) {
          handle.releasePointerCapture(pointerId);
        }
        endDrag();
      }
      stopEscape.current?.();
      document.addEventListener('keydown', onEscape, true);
      stopEscape.current = () =>
        document.removeEventListener('keydown', onEscape, true);
      const spans = [...items].map((item) => {
        const rect = item.getBoundingClientRect();
        return { top: rect.top, height: rect.height };
      });
      setDrag({
        value,
        pointerId: event.pointerId,
        startY: event.clientY,
        spans,
        from,
        to: from,
        offset: 0,
      });
    },
    follow(event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const offset = event.clientY - drag.startY;
      setDrag({ ...drag, offset, to: landing(drag.spans, drag.from, offset) });
    },
    drop(event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      // In one render: the new order, and no offsets or animation.
      endDrag();
      commit(drag.from, drag.to, 'drag', event.nativeEvent);
    },
    cancel() {
      endDrag();
    },
    step(value, by, event) {
      const from = order.indexOf(value);
      const to = from + by;
      if (from < 0 || to < 0 || to >= order.length) return;
      commit(from, to, 'arrow-key', event);
    },
    grabbed,
    grab(value) {
      const from = order.indexOf(value);
      if (from < 0) return;
      setGrabbed({ value, from });
      setAnnouncement(
        `${nameOf(value)} picked up, position ${from + 1} of ${order.length}. Press Up or Down to move, Space to drop, Escape to cancel.`,
      );
    },
    release(back, event) {
      if (!grabbed) return;
      setGrabbed(null);
      const at = order.indexOf(grabbed.value);
      if (back && at !== grabbed.from) {
        commit(at, grabbed.from, 'escape-key', event, 'returned to');
        return;
      }
      setAnnouncement(
        `${nameOf(grabbed.value)} dropped, position ${at + 1} of ${order.length}`,
      );
    },
  };

  return (
    <SortableContext value={state}>
      <LabelsContext value={labels.current}>
        <ul
          ref={list}
          data-slot="sortable"
          data-dragging={drag ? '' : undefined}
          className={cn('flex flex-col', className)}
          {...props}
        >
          {children}
        </ul>
      </LabelsContext>
      <span id={instructionsId} hidden>
        Drag to move, or press Space, then Up or Down.
      </span>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </SortableContext>
  );
}

/** Each item's label, for the announcement, by value. */
const LabelsContext = createContext<Map<string, string> | null>(null);

type SortableItemProps = ComponentPropsWithRef<'li'> & {
  value: string;
  /** What the item is called: the handle's name and the announcement. */
  label: string;
};

function SortableItem({
  value,
  label,
  className,
  style,
  children,
  ...props
}: SortableItemProps) {
  const sortable = useSortable();
  const labels = use(LabelsContext);
  labels?.set(value, label);
  const index = sortable.order.indexOf(value);
  const dragged = sortable.drag?.value === value;
  const moving = sortable.drag !== null;
  const y = dragged
    ? (sortable.drag?.offset ?? 0)
    : (sortable.shifted[index] ?? 0);
  return (
    <ItemContext value={{ value, label }}>
      <li
        data-slot="sortable-item"
        data-dragged={dragged ? '' : undefined}
        className={cn(
          'relative flex items-center gap-2',
          // The others slide aside; the dragged one follows the pointer.
          moving &&
            !dragged &&
            'transition-transform duration-200 ease-sheet motion-reduce:transition-none',
          dragged && 'z-10 rounded-md bg-raised shadow-md',
          className,
        )}
        style={y ? { ...style, translate: `0 ${y}px` } : style}
        {...props}
      >
        {children}
      </li>
    </ItemContext>
  );
}

type SortableHandleProps = Omit<ComponentPropsWithRef<'button'>, 'children'> & {
  /** The tooltip; says how to move by default. */
  hint?: string;
};

function SortableHandle({
  className,
  hint = 'Drag, or press Space, then Up or Down',
  ...props
}: SortableHandleProps) {
  const sortable = useSortable();
  const item = use(ItemContext);
  if (!item)
    throw new Error('A sortable handle must be inside <SortableItem>.');
  const value = item.value;
  const dragged = sortable.drag?.value === value;
  const grabbed = sortable.grabbed?.value === value;

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Escape' && sortable.drag) {
      event.preventDefault();
      sortable.cancel();
      return;
    }
    if (event.key === 'Escape' && grabbed) {
      // Only the pick-up ends: a dialog around the list stays open.
      event.preventDefault();
      event.stopPropagation();
      sortable.release(true, event.nativeEvent);
      return;
    }
    if (!grabbed) return;
    const by = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
    if (!by) return;
    event.preventDefault();
    const handle = event.currentTarget;
    sortable.step(value, by, event.nativeEvent);
    // React moves the item's node to its new place; keep the focus on it.
    requestAnimationFrame(() => handle.focus());
  }

  return (
    <Tooltip>
      <TooltipTrigger
        type="button"
        data-slot="sortable-handle"
        aria-label={`Move ${item.label}`}
        aria-describedby={sortable.instructionsId}
        aria-pressed={grabbed}
        data-grabbed={grabbed ? '' : undefined}
        className={cn(
          'grid size-7 shrink-0 touch-none place-items-center rounded-md text-muted outline-none hover:bg-hover hover:text-foreground focus-visible:focus-ring data-grabbed:bg-hover data-grabbed:text-foreground [&>svg]:size-4',
          dragged ? 'cursor-grabbing' : 'cursor-grab',
          className,
        )}
        // Space and Enter (a click with no pointer: `detail` 0) pick the
        // item up or put it down. A pointer's click is the end of a drag.
        onClick={(event: MouseEvent<HTMLElement>) => {
          if (event.detail !== 0) return;
          if (grabbed) sortable.release(false);
          else sortable.grab(value);
        }}
        onBlur={(event: FocusEvent<HTMLElement>) => {
          // React moves the node on a step and the focus comes straight
          // back (requestAnimationFrame): only a real move away drops it.
          const handle = event.currentTarget;
          requestAnimationFrame(() => {
            if (grabbed && document.activeElement !== handle) {
              sortable.release(false);
            }
          });
        }}
        onPointerDown={(event: PointerEvent<HTMLElement>) =>
          sortable.start(value, event)
        }
        onPointerMove={sortable.follow}
        onPointerUp={sortable.drop}
        onPointerCancel={sortable.cancel}
        onKeyDown={onKeyDown}
        {...props}
      >
        <GripVerticalIcon strokeWidth={1.5} aria-hidden />
      </TooltipTrigger>
      <TooltipContent>{hint}</TooltipContent>
    </Tooltip>
  );
}

export { Sortable, SortableHandle, SortableItem };
