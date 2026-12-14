'use client';

import type { ComponentProps, MouseEvent } from 'react';
import { type RenderProps, useRender } from './render';
import { Spinner } from './spinner';
import { cn } from './utils';

// DESIGN.md, section 3, List row: the sidebar's docs, the outline's
// headings, history versions, the folder picker. 32 tall; the pointer's row
// takes the hover fill; the current row takes the selected tint, flat (no
// shadow, no bar), at 500, and says so with `aria-current` (decisions, R31).
// Hovered, the current row darkens a little more: the hover tint drawn over
// the selected one. Icons are muted, the current row's in the text colour.
// The row sits on a page-coloured sidebar, where 4% and 8% read apart.
// A child row's content steps in
// by `4` per level (an empty `before:` box; its `-mr-2` cancels the gap),
// and its fill stays the row's full width. A <button> unless `render`
// draws a link.

/** The current row: the selected tint, and the hover tint over it on hover. */
const CURRENT_ROW =
  'aria-[current]:bg-selected aria-[current]:font-medium aria-[current]:hover:bg-selected aria-[current]:hover:bg-linear-to-r aria-[current]:hover:from-hover aria-[current]:hover:to-hover [&[aria-current]_svg]:text-foreground';

/**
 * A selected option in a list of many (useSelection's optionProps): the
 * same tint as the current row, at the normal weight.
 */
const SELECTED_ROW =
  'aria-selected:bg-selected aria-selected:hover:bg-selected aria-selected:hover:bg-linear-to-r aria-selected:hover:from-hover aria-selected:hover:to-hover';

/** The step in for each level of the tree, from the top level down. */
const LEVELS = [
  '',
  'before:w-4',
  'before:w-8',
  'before:w-12',
  'before:w-16',
].map((width) => width && `${width} before:-mr-2 before:shrink-0`);

type ListRowProps = RenderProps<'button'> & {
  /**
   * Where you are: the open doc, the current heading. `true` says "the
   * current one" (aria-current="true"); name the kind when there is one:
   * 'page' for a link to the open page, 'location' for the heading in view.
   */
  current?: boolean | 'page' | 'location' | 'step' | 'date' | 'time';
  /** How deep in the tree the row is (0 at the top). */
  level?: number;
  /**
   * When true, the row's leading icon turns into a spinner in the same
   * place, and a click does nothing. The label stays in view and the row
   * keeps its size (a loading state must not change the size). Sets
   * `data-loading` and `aria-busy`. For a row whose click waits and which
   * stays on screen (it opens a view in the same list, say).
   */
  isLoading?: boolean;
  /** What a screen reader hears while loading, e.g. "Opening Trash". */
  loadingLabel?: string;
};

/**
 * Where the leading icon is at each level, for the spinner over it: the
 * padding (`px-3`) and the level's step in (`4` each).
 */
const ICON_AT = ['left-3', 'left-7', 'left-11', 'left-15', 'left-19'];

function ListRow({
  className,
  current = false,
  level = 0,
  isLoading = false,
  loadingLabel = 'Loading',
  render,
  children,
  onClick,
  ...props
}: ListRowProps) {
  const depth = Math.min(level, LEVELS.length - 1);
  return useRender(
    'button',
    {
      type: render ? undefined : 'button',
      'aria-current': current === true ? 'true' : current || undefined,
      'aria-busy': isLoading || undefined,
      'data-slot': 'list-row',
      'data-loading': isLoading || undefined,
      // Blocked, not disabled: the row keeps the focus while it waits.
      onClick: isLoading
        ? (event: MouseEvent<HTMLElement>) => event.preventDefault()
        : onClick,
      className: cn(
        "flex h-8 w-full min-w-0 items-center gap-2 rounded-md px-3 text-left text-sm text-foreground outline-none transition-colors select-none hover:bg-hover focus-visible:focus-ring disabled:text-muted [&_svg]:shrink-0 [&_svg]:text-muted [&_svg:not([class*='size-'])]:size-4",
        CURRENT_ROW,
        SELECTED_ROW,
        LEVELS[depth],
        // The icon keeps its place, hidden; the spinner sits over it.
        isLoading && 'relative [&>svg:first-of-type]:invisible',
        className,
      ),
      ...props,
      children: isLoading ? (
        <>
          {children}
          <Spinner
            role="img"
            aria-label={loadingLabel}
            className={cn('absolute inset-y-0 my-auto', ICON_AT[depth])}
          />
        </>
      ) : (
        children
      ),
    },
    render,
  );
}

/** Small muted text at the end of a row: a time, a count. */
function ListRowMeta({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="list-row-meta"
      className={cn('ml-auto shrink-0 text-xs text-muted', className)}
      {...props}
    />
  );
}

export { ListRow, ListRowMeta };
