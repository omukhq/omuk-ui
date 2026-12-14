# Textarea

A text field for several lines. It grows with its text, down and never sideways.

```ts
import { Textarea } from '@omuk/ui/textarea';
```

Source: `src/textarea.tsx`. Page: https://ui.omuk.dev/docs/textarea

## With a label

It starts 64 tall, about two lines, and grows with its text, down and never sideways. Add a line to see it grow.

```tsx
import { Label } from '@omuk/ui/label';
import { Textarea } from '@omuk/ui/textarea';
import { useId } from 'react';

export default function TextareaBasic() {
  const id = useId();
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <Label htmlFor={id}>Release notes</Label>
      <Textarea
        id={id}
        placeholder="What changed in this release"
        defaultValue={
          'Rotated the Stripe key.\nMoved the mail settings to staging.'
        }
      />
    </div>
  );
}
```

## Invalid

Set aria-invalid, as on an input: the edge turns red. Link the hint with aria-describedby, so a screen reader reads the count too.

```tsx
import { Label } from '@omuk/ui/label';
import { Textarea } from '@omuk/ui/textarea';
import { useId, useState } from 'react';

const LIMIT = 80;

export default function TextareaInvalid() {
  const id = useId();
  const [text, setText] = useState(
    'The production database moved to a new host, so every app that reads it needs the new address.',
  );
  const tooLong = text.length > LIMIT;
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <Label htmlFor={id}>Summary</Label>
      <Textarea
        id={id}
        value={text}
        onChange={(event) => setText(event.target.value)}
        aria-invalid={tooLong}
        aria-describedby={`${id}-hint`}
      />
      <p
        id={`${id}-hint`}
        className={tooLong ? 'text-xs text-danger' : 'text-xs text-muted'}
      >
        {text.length} of {LIMIT} characters.
        {tooLong && ' Make it shorter.'}
      </p>
    </div>
  );
}
```

## States

A long line with no space in it, such as a key, wraps at any character and keeps the field in its container. Disabled has the hover fill and muted text.

```tsx
import { Textarea } from '@omuk/ui/textarea';

export default function TextareaStates() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Textarea aria-label="Empty" placeholder="Empty" />
      <Textarea
        aria-label="A long key"
        className="font-mono"
        defaultValue="example_key_7Gm2vK9pLwR4tY8uE3oI6aS1dF0gH5jK7lZ2xC4vB9nMqQb"
      />
      <Textarea aria-label="Disabled" defaultValue="Disabled" disabled />
      <Textarea aria-label="Read only" defaultValue="Read only" readOnly />
    </div>
  );
}
```

## Props

Textarea takes every prop of a <textarea>, and adds none.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `aria-invalid` | `boolean \| 'true' \| 'false'` |  | Marks the value as wrong: the edge turns red. |
| `disabled` | `boolean` | `false` | Turns the field off, with the disabled look. |
| `className` | `string` |  | Classes added after the field’s own: a taller start (min-h-32), a cap on the growth (max-h-64), or font-mono. |

## Notes

- The field grows with field-sizing: content. A browser without it keeps the start height and scrolls.
- Set a max-h class when the text can be long, so the field stops growing and scrolls inside.
- For a count or a button inside the field’s edge, use an InputGroupTextarea in a stacked Input group.
