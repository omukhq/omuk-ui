# Skeleton

The shape of the content while it loads, so the page does not move when it comes.

```ts
import { Skeleton } from '@omuk/ui/skeleton';
```

Source: `src/skeleton.tsx`. Page: https://ui.omuk.dev/docs/skeleton

## A card while it loads

Press Reload. Each bar has the size of the text it stands for: h-5 for a line of small text, h-4 for extra small. The card keeps its size, so nothing below it moves when the content comes.

```tsx
import { Button } from '@omuk/ui/button';
import { Skeleton } from '@omuk/ui/skeleton';
import { useState } from 'react';

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function SkeletonCard() {
  const [loading, setLoading] = useState(false);

  async function reload() {
    setLoading(true);
    await wait(2000);
    setLoading(false);
  }

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-4">
      <div
        aria-busy={loading}
        className="flex w-full items-center gap-3 rounded-xl p-4 inset-ring inset-ring-border"
      >
        {loading ? (
          <>
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="mt-1 h-4 w-48" />
            </div>
          </>
        ) : (
          <>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-selected text-sm font-medium text-foreground">
              AR
            </div>
            <div className="flex flex-1 flex-col">
              <span className="text-sm font-medium text-foreground">
                Amina Rahman
              </span>
              <span className="mt-1 text-xs text-muted">
                Signed in 4 min. ago on a Mac
              </span>
            </div>
          </>
        )}
      </div>
      <Button variant="outline" disabled={loading} onClick={reload}>
        Reload
      </Button>
    </div>
  );
}
```

## Rows while they load

A row keeps its final height, and the bars change width from row to row. Show about as many rows as the page will hold.

```tsx
import { Skeleton } from '@omuk/ui/skeleton';
import { cn } from '@omuk/ui/utils';

// One width for each row's name, so the list does not look like a grid.
const NAME_WIDTHS = ['w-40', 'w-28', 'w-36'];

export default function SkeletonList() {
  return (
    <ul
      aria-busy
      aria-label="Loading the secrets"
      className="flex w-full max-w-md flex-col divide-y"
    >
      {NAME_WIDTHS.map((width) => (
        <li
          key={width}
          className="flex h-12 items-center justify-between gap-4"
        >
          <Skeleton className={cn('h-5', width)} />
          <Skeleton className="h-4 w-16" />
        </li>
      ))}
    </ul>
  );
}
```

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `className` | `string` |  | The bar’s size and shape: a height and a width, rounded-full for a circle. |

## Notes

- A bar takes its place at once but shows only after 300 ms, so a fast load never flashes it.
- It does not shimmer: a still bar is calmer, and it does not draw the eye.
- A skeleton says nothing to a screen reader. Put aria-busy on the area that loads, and a label that names the work.
