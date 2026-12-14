# Dialog

A window over the page, built on the browser’s own <dialog>. Focus stays inside until it closes.

```ts
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from '@omuk/ui/dialog';
```

Source: `src/dialog.tsx`. Page: https://ui.omuk.dev/docs/dialog

## With a trigger

The trigger opens it, DialogClose or Escape closes it, and focus goes back to the trigger. render draws the trigger and the close as Buttons.

```tsx
import { Button } from '@omuk/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@omuk/ui/dialog';

export default function DialogBasic() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        What’s new
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>What’s new in 1.0</DialogTitle>
          <DialogDescription>
            Fields keep their container’s width, and toasts pause while the
            pointer is over them.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button />}>Got it</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

## Open from state

With open and onOpenChange, the parent decides. For a dialog opened from code and answered with a value, Prompt is shorter.

```tsx
import { Button } from '@omuk/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@omuk/ui/dialog';
import { useState } from 'react';

export default function DialogControlled() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open from state
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Kept by the parent</DialogTitle>
            <DialogDescription>
              open and onOpenChange put the parent in charge: a route, a
              keyboard shortcut or a timer can open it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
```

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | `boolean` |  | Whether it is open, when the parent keeps it. |
| `defaultOpen` | `boolean` | `false` | Open at first, when the dialog keeps its own state. |
| `onOpenChange` | `(open: boolean, details) => void` |  | Called when it opens or closes, and why. |
| `disablePointerDismissal` | `boolean` | `false` | A click on the backdrop does not close it. |
| `showCloseButton` | `boolean` | `true` | DialogContent: the × in the corner. |

## Keyboard

- `Escape`: Closes the dialog.
- `Tab`: Moves through the dialog’s controls, and stays inside it.

## Notes

- It is the browser’s own <dialog>, opened with showModal(): it sits in the top layer, so no z-index is needed.
- The title names the dialog for a screen reader; the description is read after it.
- Use Prompt for a question or a form opened from a handler, and Alert dialog for a delete.
