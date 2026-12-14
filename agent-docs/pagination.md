# Pagination

Previous, next and the pages around the current one, as links.

```ts
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@omuk/ui/pagination';
```

Source: `src/pagination.tsx`. Page: https://ui.omuk.dev/docs/pagination

## Pages

Previous, the first page, the current page and its neighbours, the last page, and next. The current page has the outline and says so to a screen reader; a gap shows as an ellipsis.

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@omuk/ui/pagination';
import { type MouseEvent, useState } from 'react';

const LAST_PAGE = 12;

/** The first page, the current one and its neighbours, and the last. */
function pagesAround(current: number, last: number) {
  const pages = [1, current - 1, current, current + 1, last].filter(
    (page) => page >= 1 && page <= last,
  );
  return [...new Set(pages)];
}

export default function PaginationPages() {
  const [current, setCurrent] = useState(5);

  function go(page: number) {
    return (event: MouseEvent) => {
      event.preventDefault();
      if (page >= 1 && page <= LAST_PAGE) setCurrent(page);
    };
  }

  const pages = pagesAround(current, LAST_PAGE);
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={`?page=${current - 1}`}
            disabled={current === 1}
            onClick={go(current - 1)}
          />
        </PaginationItem>
        {pages.map((page, index) => (
          <PaginationItem key={page} className="flex gap-1">
            {index > 0 && page - (pages[index - 1] ?? 0) > 1 && (
              <PaginationEllipsis />
            )}
            <PaginationLink
              href={`?page=${page}`}
              isActive={page === current}
              onClick={go(page)}
            >
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href={`?page=${current + 1}`}
            disabled={current === LAST_PAGE}
            onClick={go(current + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
```

## Previous and next with a range

Under a table, say which rows show on the left and put the arrows on the right. The arrows turn off at the ends.

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@omuk/ui/pagination';
import { type MouseEvent, useState } from 'react';

const TOTAL = 134;
const PAGE_SIZE = 20;
const LAST_PAGE = Math.ceil(TOTAL / PAGE_SIZE);

export default function PaginationRange() {
  const [page, setPage] = useState(2);

  function go(next: number) {
    return (event: MouseEvent) => {
      event.preventDefault();
      if (next >= 1 && next <= LAST_PAGE) setPage(next);
    };
  }

  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, TOTAL);
  return (
    <div className="flex w-full items-center justify-between gap-4">
      <p className="text-sm text-muted tabular-nums">
        {first}–{last} of {TOTAL} projects
      </p>
      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href={`?page=${page - 1}`}
              disabled={page === 1}
              onClick={go(page - 1)}
            />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext
              href={`?page=${page + 1}`}
              disabled={page === LAST_PAGE}
              onClick={go(page + 1)}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
```

## Props

Pagination is the <nav>; PaginationContent the list; PaginationItem one entry in it. The links are anchors: give each one an href, or a router link through its props.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `isActive` | `boolean` | `false` | PaginationLink: the current page. It gets the outline, semibold text and aria-current="page". |
| `disabled` | `boolean` | `false` | PaginationLink, PaginationPrevious, PaginationNext: muted and out of the Tab order, for an arrow at the end. |
| `size` | `'icon' \| 'icon-sm' \| 'sm' \| …` | `'icon'` | PaginationLink: the button size. Each page is a square by default. |
| `text` | `string` | `'Previous' \| 'Next'` | PaginationPrevious, PaginationNext: the hidden text beside the arrow. |
| `href` | `string` |  | PaginationLink, PaginationPrevious, PaginationNext: where the link goes. All the props of an <a> pass through. |

## Keyboard

- `Tab`: Moves through the links that are on.
- `Enter` + `Space`: Goes to the page.

## Notes

- The links are real links: keep the page in the URL, so a reload or a shared link shows the same page.
- The arrows at the ends go muted, never faded, and leave the Tab order.
- An onClick goes on the link itself, so it still runs on a disabled arrow: check the page in the handler, as the examples do.
