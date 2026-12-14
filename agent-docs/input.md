# Input

A text field, 32 tall, with one edge, one focus ring and a red edge when it is invalid.

```ts
import { Input } from '@omuk/ui/input';
```

Source: `src/input.tsx`. Page: https://ui.omuk.dev/docs/input

## With a label

A Label above, linked with htmlFor. The field is 32 tall: the same as a default button, so they line up in a row.

```tsx
import { Input } from '@omuk/ui/input';
import { Label } from '@omuk/ui/label';
import { useId } from 'react';

export default function InputWithLabel() {
  const id = useId();
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <Label htmlFor={id}>Project name</Label>
      <Input id={id} placeholder="Billing service" />
    </div>
  );
}
```

## Invalid

Set aria-invalid, not a class: the edge turns red, and a screen reader says the field is invalid. Link the message with aria-describedby.

```tsx
import { Input } from '@omuk/ui/input';
import { Label } from '@omuk/ui/label';
import { useId } from 'react';

export default function InputInvalid() {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <Label htmlFor={id}>Email</Label>
      <Input
        id={id}
        type="email"
        defaultValue="ada@example"
        aria-invalid="true"
        aria-describedby={errorId}
      />
      <p id={errorId} className="text-xs text-danger">
        Enter an email address with a domain, like ada@example.com.
      </p>
    </div>
  );
}
```

## States

Disabled is a state, not a fade: the hover fill, a thin edge and muted text.

```tsx
import { Input } from '@omuk/ui/input';

export default function InputStates() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Input aria-label="Empty" placeholder="Empty" />
      <Input aria-label="Filled" defaultValue="Filled" />
      <Input aria-label="Disabled" defaultValue="Disabled" disabled />
      <Input aria-label="Read only" defaultValue="Read only" readOnly />
    </div>
  );
}
```

## Props

Input takes every prop of an <input>, and adds none. Its look comes from the field recipe that every field shares.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | The height, the same as a button of that size: 24, 28, 32 or 36. |
| `aria-invalid` | `boolean \| 'true' \| 'false'` |  | Marks the value as wrong: the edge turns red. |
| `disabled` | `boolean` | `false` | Turns the field off, with the disabled look. |
| `className` | `string` |  | Classes added after the field’s own, for a width or a font (font-mono for a key). |

## Notes

- The text is 14 at every width. An iPhone zooms in on a field below 16 when it takes the focus; the site’s viewport keeps that in check.
- For an icon, a prefix or a button inside the field, use Input group.
- For a form, put the field in a Field: it lays out the label, the hint and the error, and links them.
