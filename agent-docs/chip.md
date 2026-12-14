# Chip

A small removable token: a filter that is on, an email in a list of invites.

```ts
import { Chip } from '@omuk/ui/chip';
```

Source: `src/chip.tsx`. Page: https://ui.omuk.dev/docs/chip

## Removable

With onRemove, the chip draws a remove button at its end. Give each one a removeLabel that names what it removes.

```tsx
import { Chip } from '@omuk/ui/chip';
import { useState } from 'react';

const INVITES = [
  'ada@example.com',
  'grace@example.com',
  'linus@example.com',
  'margaret@example.com',
];

export default function ChipInvites() {
  const [emails, setEmails] = useState(INVITES);

  function remove(email: string) {
    setEmails(emails.filter((each) => each !== email));
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <p className="text-sm font-medium text-foreground">
        Invites to send ({emails.length})
      </p>
      <div className="flex flex-wrap gap-1">
        {emails.map((email) => (
          <Chip
            key={email}
            onRemove={() => remove(email)}
            removeLabel={`Remove ${email}`}
          >
            {email}
          </Chip>
        ))}
      </div>
      {emails.length === 0 && (
        <p className="text-sm text-muted">No one to invite yet.</p>
      )}
    </div>
  );
}
```

## Fixed

Without onRemove, a chip is a plain token: a tag on a record that the person cannot change here.

```tsx
import { Chip } from '@omuk/ui/chip';

export default function ChipTags() {
  return (
    <div className="flex flex-wrap gap-1">
      <Chip>Billing</Chip>
      <Chip>Mobile app</Chip>
      <Chip>Needs review</Chip>
    </div>
  );
}
```

## Props

And every prop of a <span>.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `onRemove` | `() => void` |  | Draws the remove button, and is called when it is pressed. The caller takes the chip away. |
| `removeLabel` | `string` | `'Remove'` | What a screen reader hears for the remove button, such as “Remove ada@example.com”. |

## Keyboard

- `Tab`: Moves to the next remove button.
- `Enter` + `Space`: Presses the remove button.

## Notes

- A chip is 24 tall, with a small radius: it fits inside a field, and the field grows in height as the chips wrap.
- When a chip goes, move the focus to the next chip or to the field, so it is not lost.
- For a short label that is not a token, such as a status or a plan, use Badge.
