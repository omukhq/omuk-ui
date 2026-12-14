# Spinner

Work in progress, in a known place: a button, a save state, a block.

```ts
import { Spinner } from '@omuk/ui/spinner';
```

Source: `src/spinner.tsx`. Page: https://ui.omuk.dev/docs/spinner

## Beside a word

On its own it is muted and 16 square. A size class makes it bigger, a text colour changes its colour. Its aria-label is what a screen reader hears.

```tsx
import { Spinner } from '@omuk/ui/spinner';

export default function SpinnerInline() {
  return (
    <div className="flex flex-col items-start gap-4">
      <p className="flex items-center gap-2 text-sm text-muted">
        <Spinner aria-label="Saving changes" />
        <span aria-hidden>Saving changes</span>
      </p>
      <div className="flex items-center gap-4">
        <Spinner className="size-4" />
        <Spinner className="size-5" />
        <Spinner className="size-6 text-foreground" />
      </div>
    </div>
  );
}
```

## In a button

Do not put a Spinner in a button by hand: give the Button isLoading. The label stays in the layout, hidden, and the spinner sits over it, so the button keeps its size.

```tsx
import { Button } from '@omuk/ui/button';
import { useState } from 'react';

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function SpinnerButton() {
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await wait(1500);
    setSaving(false);
  }

  return (
    <Button isLoading={saving} loadingLabel="Saving" onClick={save}>
      Save changes
    </Button>
  );
}
```

## In a block

The block keeps the height of what will come, and the spinner sits in its middle. When the shape of the content is known, a Skeleton is better.

```tsx
import { Spinner } from '@omuk/ui/spinner';

export default function SpinnerBlock() {
  return (
    <section className="flex w-full max-w-sm flex-col gap-3 rounded-xl p-4 inset-ring inset-ring-border">
      <h3 className="text-sm font-semibold text-foreground">Activity</h3>
      <div className="flex h-32 items-center justify-center">
        <Spinner className="size-6" aria-label="Loading the activity" />
      </div>
    </section>
  );
}
```

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `aria-label` | `string` | `'Loading'` | What a screen reader hears. Name the work. |
| `className` | `string` | `'size-4 text-muted'` | The size and the colour: it draws in the current text colour. |

## Notes

- It is an SVG with role="status", so a screen reader says its label when it shows.
- It moves with SVG animation and needs no CSS keyframes.
- A spinner is never the accent colour: accent means picked or a link.
