# Loading bar

A thin bar at the window’s top while a click waits: a link to a page, a menu item, a key.

```ts
import { barProgress, isBusy, LoadingBar, useLoadingBar, whileBusy } from '@omuk/ui/loading-bar';
```

Source: `src/loading-bar.tsx`. Page: https://ui.omuk.dev/docs/loading-bar

## A wait with no place of its own

Press a button and watch the window's top. The bar starts at a tenth, creeps toward nine tenths, then fills and fades when the wait ends. A wait under 150 ms shows nothing.

```tsx
import { Button } from '@omuk/ui/button';
import { LoadingBar, whileBusy } from '@omuk/ui/loading-bar';

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function LoadingBarMenuItem() {
  return (
    <>
      {/* One bar in each layout: it draws at the window's top. */}
      <LoadingBar />
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={() => {
            void whileBusy(wait(2500));
          }}
        >
          Wait 2.5 s
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            void whileBusy(wait(100));
          }}
        >
          Wait 0.1 s (no bar)
        </Button>
      </div>
    </>
  );
}
```

## On every link

The app's Link starts the bar on a plain click. The bar ends when the router says the new page shows. A click with a key held (a new tab) starts nothing.

```tsx
import { whileBusy } from '@omuk/ui/loading-bar';

// In Next.js: a promise the next page's commit resolves.
// In TanStack Router: router.load().
declare function pageShown(): Promise<void>;

function isPlainClick(event: React.MouseEvent<HTMLAnchorElement>) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

export function Link({ onClick, ...props }: RouterLinkProps) {
  return (
    <RouterLink
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (isPlainClick(event) && props.target !== '_blank') {
          void whileBusy(pageShown());
        }
      }}
    />
  );
}
```

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` | `'Loading'` | What a screen reader hears. |
| `className` | `string` |  | Classes added to the bar (a z-index, say). |

## Notes

- whileBusy(promise) gives the promise’s result back, and ends the bar also when the promise fails.
- Several waits at once share one bar: it ends with the last one.
- Use it for a click whose trigger goes away: a link, a menu item, a key. A button that stays on screen shows its own spinner (Button isLoading).
- It is a <progress> with a value: a screen reader hears it. Fixed at the top, it moves nothing on the page.
