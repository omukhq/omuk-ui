# Drawer

A panel from an edge of the window. A swipe closes it on a phone.

```ts
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
} from '@omuk/ui/drawer';
```

Source: `src/drawer.tsx`. Page: https://ui.omuk.dev/docs/drawer

## A form in a drawer

The header and the footer stay in place, and the fields between them scroll. Save closes the drawer from state; DrawerClose closes it with no change.

```tsx
import { Button } from '@omuk/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@omuk/ui/drawer';
import { Input } from '@omuk/ui/input';
import { Label } from '@omuk/ui/label';
import { type FormEvent, useState } from 'react';

export default function DrawerEdit() {
  const [open, setOpen] = useState(false);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOpen(false);
  }

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger render={<Button variant="outline" />}>
        Edit the project
      </DrawerTrigger>
      <DrawerContent>
        <form onSubmit={save} className="flex h-full flex-col">
          <DrawerHeader>
            <DrawerTitle>Edit the project</DrawerTitle>
            <DrawerDescription>
              The name shows in the sidebar and in the CLI.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 scrollbar-subtle">
            <div className="flex flex-col gap-2">
              <Label htmlFor="project-name">Name</Label>
              <Input id="project-name" defaultValue="Website" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="project-slug">Short name</Label>
              <Input id="project-slug" defaultValue="website" />
            </div>
          </div>
          <DrawerFooter>
            <Button type="submit">Save</Button>
            <DrawerClose render={<Button variant="outline" />}>
              Cancel
            </DrawerClose>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
```

## Four edges

direction picks the edge. A side drawer is three quarters of the width, up to a limit; a top or a bottom one is the full width, up to four fifths of the height.

```tsx
import { Button } from '@omuk/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@omuk/ui/drawer';

const DIRECTIONS = [
  { direction: 'left', label: 'From the left' },
  { direction: 'right', label: 'From the right' },
  { direction: 'top', label: 'From the top' },
  { direction: 'bottom', label: 'From the bottom' },
] as const;

export default function DrawerDirections() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {DIRECTIONS.map(({ direction, label }) => (
        <Drawer key={direction} direction={direction}>
          <DrawerTrigger render={<Button variant="outline" />}>
            {label}
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{label}</DrawerTitle>
              <DrawerDescription>
                Escape, a click on the backdrop or Close puts it away.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose render={<Button variant="outline" />}>
                Close
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}
```

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `direction` | `'left' \| 'right' \| 'top' \| 'bottom'` | `'right'` | Drawer: the edge it slides in from. |
| `open` | `boolean` |  | Drawer: whether it is open, when the parent keeps it; with onOpenChange. |
| `defaultOpen` | `boolean` | `false` | Drawer: open at first, when it keeps its own state. |
| `onOpenChange` | `(open: boolean, details) => void` |  | Drawer: called when it opens or closes, and why. A swipe gives the reason "swipe". |
| `disablePointerDismissal` | `boolean` | `false` | Drawer: a click on the backdrop does not close it. |
| `render` | `ReactElement` |  | DrawerTrigger and DrawerClose: the element to draw, usually a Button. |
| `initialFocus` | `unknown` |  | DrawerContent: when set, the drawer does not move the focus to its panel, and the browser focuses the first field. |

## Keyboard

- `Escape`: Closes the drawer; focus goes back to the trigger.
- `Tab`: Moves through the drawer’s controls, and stays inside it.

## Notes

- When it opens, the focus goes to the panel, not to the first field, so a phone does not open its keyboard at once.
- On a touch screen, a swipe toward the edge closes a left or a right drawer. A top or a bottom drawer leaves the drag to its content.
- To open a drawer from a handler, with no open state, use Prompt with type: "drawer".
