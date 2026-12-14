# Popover

A small panel beside its button, in the browser’s top layer. It turns to the side with room.

```ts
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@omuk/ui/popover';
```

Source: `src/popover.tsx`. Page: https://ui.omuk.dev/docs/popover

## More about a setting

A title, a description and a ×. The title and the description name the panel for a screen reader. The panel pads nothing itself: its content does.

```tsx
import { Button } from '@omuk/ui/button';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@omuk/ui/popover';
import { InfoIcon } from 'lucide-react';

export default function PopoverDetails() {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="icon" aria-label="About tokens" />
        }
      >
        <InfoIcon strokeWidth={1.5} aria-hidden />
      </PopoverTrigger>
      <PopoverContent>
        <div className="flex flex-col gap-3 p-3">
          <PopoverHeader>
            <div className="flex items-start justify-between gap-2">
              <PopoverTitle>Access tokens</PopoverTitle>
              <PopoverClose className="-mt-1 -mr-1" />
            </div>
            <PopoverDescription>
              A token lets the CLI read one environment. It never shows again
              after you make it, so copy it at once.
            </PopoverDescription>
          </PopoverHeader>
        </div>
      </PopoverContent>
    </Popover>
  );
}
```

## A small form

The focus goes to the first field when it opens. With open and onOpenChange, the form closes the popover when it is sent.

```tsx
import { Button } from '@omuk/ui/button';
import { Input } from '@omuk/ui/input';
import { Label } from '@omuk/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '@omuk/ui/popover';
import { PencilIcon } from 'lucide-react';
import { type FormEvent, useState } from 'react';

export default function PopoverRename() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Staging');

  function rename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new FormData(event.currentTarget).get('name');
    if (typeof next === 'string' && next.trim()) setName(next.trim());
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="outline" />}>
        <PencilIcon data-icon="inline-start" strokeWidth={1.5} aria-hidden />
        {name}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72">
        <form onSubmit={rename} className="flex flex-col gap-3 p-3">
          <PopoverTitle>Rename the environment</PopoverTitle>
          <div className="flex flex-col gap-2">
            <Label htmlFor="environment-name">Name</Label>
            <Input id="environment-name" name="name" defaultValue={name} />
          </div>
          <Button type="submit" className="self-end">
            Rename
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
```

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | `boolean` |  | Popover: whether it is open, when the parent keeps it; with onOpenChange. |
| `defaultOpen` | `boolean` | `false` | Popover: open at first, when it keeps its own state. |
| `onOpenChange` | `(open: boolean, details) => void` |  | Popover: called when it opens or closes, and why (a click outside, Escape, Tab out). |
| `render` | `ReactElement` |  | PopoverTrigger: the button that opens it. |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'bottom'` | PopoverContent: the side it opens on. With no room there, it takes the other side. |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | PopoverContent: which edge of the trigger it lines up with. |
| `sideOffset` | `number` | `4` | PopoverContent: the gap to the trigger. |
| `initialFocus` | `boolean \| RefObject<HTMLElement>` | `true` | PopoverContent: where the focus goes when it opens: the first control, a given element, or nowhere (false). |
| `finalFocus` | `boolean \| RefObject \| (closeType) => …` | `true` | PopoverContent: where the focus goes when it closes; the trigger by default. |

## Keyboard

- `Enter` + `Space`: Opens or closes it from the trigger.
- `Tab`: Moves through the panel. Past the last control, it closes the popover.
- `Escape`: Closes it; focus goes back to the trigger.

## Notes

- It is not modal: a click outside closes it, and the page behind stays usable.
- On a phone-sized screen, it opens as a sheet at the bottom of the window, over a scrim, with the same content.
- For a list of actions, use the Dropdown menu; for a short name on hover, the Tooltip.
