# Input group

A field with parts inside it: an icon, a prefix, a button that shows a password or clears the text.

```ts
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from '@omuk/ui/input-group';
```

Source: `src/input-group.tsx`. Page: https://ui.omuk.dev/docs/input-group

## An icon and a clear button

The group is the field’s box; the input inside it has none. An addon at the start holds the icon. The clear button shows only while there is text. Type a few letters.

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@omuk/ui/input-group';
import { SearchIcon, XIcon } from 'lucide-react';
import { useState } from 'react';

export default function InputGroupSearch() {
  const [query, setQuery] = useState('');
  return (
    <InputGroup className="max-w-sm">
      <InputGroupAddon>
        <SearchIcon strokeWidth={1.5} aria-hidden />
      </InputGroupAddon>
      <InputGroupInput
        enterKeyHint="search"
        aria-label="Search secrets"
        placeholder="Search secrets"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {query && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon"
            aria-label="Clear the search"
            onClick={() => setQuery('')}
          >
            <XIcon strokeWidth={1.5} />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
```

## A prefix

InputGroupText is muted text in an addon: a scheme, a domain, a unit. A press on the addon puts the focus in the field.

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@omuk/ui/input-group';
import { Label } from '@omuk/ui/label';
import { useId } from 'react';

export default function InputGroupPrefix() {
  const id = useId();
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <Label htmlFor={id}>Webhook address</Label>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText className="font-mono">https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          id={id}
          className="font-mono"
          placeholder="hooks.example.com/deploy"
        />
      </InputGroup>
    </div>
  );
}
```

## Show the password

An icon button in an addon at the end. A press keeps the focus and the caret in the text. aria-pressed tells a screen reader whether the password shows.

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@omuk/ui/input-group';
import { Label } from '@omuk/ui/label';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { useId, useState } from 'react';

export default function InputGroupPassword() {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <Label htmlFor={id}>Password</Label>
      <InputGroup>
        <InputGroupInput
          id={id}
          type={shown ? 'text' : 'password'}
          autoComplete="current-password"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon"
            aria-label="Show the password"
            aria-pressed={shown}
            onClick={() => setShown(!shown)}
          >
            {shown ? (
              <EyeOffIcon strokeWidth={1.5} />
            ) : (
              <EyeIcon strokeWidth={1.5} />
            )}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
```

## Several lines

With stacked, the group grows in height: for an InputGroupTextarea, or an addon above or below the text.

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from '@omuk/ui/input-group';
import { Label } from '@omuk/ui/label';
import { useId, useState } from 'react';

const LIMIT = 200;

export default function InputGroupStacked() {
  const id = useId();
  const [note, setNote] = useState('');
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <Label htmlFor={id}>Note for the team</Label>
      <InputGroup stacked>
        <InputGroupTextarea
          id={id}
          maxLength={LIMIT}
          placeholder="Why this secret changed"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <InputGroupAddon align="block-end">
          <InputGroupText className="ml-auto tabular-nums">
            {note.length} of {LIMIT}
          </InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
```

## Props

Each part also takes the props of its element. InputGroupInput and InputGroupTextarea take every prop of an <input> and a <textarea>.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | InputGroup. The height, the same as a button of that size: 24, 28, 32 or 36. |
| `stacked` | `boolean` | `false` | InputGroup. Lets the group grow in height, for a textarea or an addon above or below. |
| `disabled` | `boolean` | `false` | InputGroup. The disabled look: the hover fill, the border edge, muted text. Disable the input too. |
| `align` | `'inline-start' \| 'inline-end' \| 'block-start' \| 'block-end'` | `'inline-start'` | InputGroupAddon. Where the addon sits: before or after the text, or above or below it (with stacked). |
| `size (button)` | `'md' \| 'xs' \| 'icon' \| 'icon-xs'` | `'md'` | InputGroupButton. A text button keeps its own size; icon and icon-xs are both a 24 square. |
| `variant` | `Button variant` | `'ghost'` | InputGroupButton. Any Button variant. Ghost has no fill until hover. |

## Notes

- Give an icon button an aria-label that says what it does: “Clear the search”, not “X”.
- Only the focused part shows the ring: the field while its text has the focus, the button when the keyboard reaches it.
- InputGroup’s disabled prop sets only the look. Set disabled on the input and the buttons as well.
