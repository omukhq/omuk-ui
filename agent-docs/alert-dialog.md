# Alert dialog

A question that stops the work until it is answered: a delete, a discard. Focus starts on the safe answer.

```ts
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@omuk/ui/alert-dialog';
```

Source: `src/alert-dialog.tsx`. Page: https://ui.omuk.dev/docs/alert-dialog

## A delete

The safe answer comes first and takes the focus. The action is a Button: while the work runs, it shows a spinner and keeps its size, and the parent closes the dialog when the work is done.

```tsx
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@omuk/ui/alert-dialog';
import { Button } from '@omuk/ui/button';
import { useState } from 'react';

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function AlertDialogDelete() {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function deleteProject() {
    setDeleting(true);
    await wait(1200);
    setDeleting(false);
    setOpen(false);
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        // Escape does not close it while the delete runs.
        if (!deleting) setOpen(next);
      }}
    >
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        Delete project
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete “Website”?</AlertDialogTitle>
          <AlertDialogDescription>
            Its 3 environments and 42 secrets are deleted too. You cannot undo
            this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="danger-confirm"
            isLoading={deleting}
            loadingLabel="Deleting"
            onClick={deleteProject}
          >
            Delete project
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
```

## Small, with an icon

size: 'sm' is a narrow dialog whose two buttons share the width. AlertDialogMedia holds an icon above the title.

```tsx
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@omuk/ui/alert-dialog';
import { Button } from '@omuk/ui/button';
import { FileXIcon } from 'lucide-react';
import { useState } from 'react';

export default function AlertDialogDiscard() {
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="outline" />}>
        Discard the draft
      </AlertDialogTrigger>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia>
            <FileXIcon strokeWidth={1.5} aria-hidden />
          </AlertDialogMedia>
          <AlertDialogTitle>Discard the draft?</AlertDialogTitle>
          <AlertDialogDescription>
            The changes since your last save are lost.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep editing</AlertDialogCancel>
          <AlertDialogAction onClick={() => setOpen(false)}>
            Discard
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
```

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | `boolean` |  | AlertDialog: whether it is open, when the parent keeps it; with onOpenChange. |
| `defaultOpen` | `boolean` | `false` | AlertDialog: open at first, when it keeps its own state. |
| `onOpenChange` | `(open: boolean, details) => void` |  | AlertDialog: called when it opens or closes, and why. |
| `render` | `ReactElement` |  | AlertDialogTrigger: the element that opens it, usually a Button. |
| `size` | `'sm' \| 'md'` | `'md'` | AlertDialogContent: sm is narrow, and its footer puts the two buttons side by side. |
| `variant` | `Button variant` | `'outline'` | AlertDialogCancel: the look of the button that closes it. AlertDialogAction takes any Button prop, with the default variant. |
| `isLoading` | `boolean` | `false` | AlertDialogAction: a spinner over the hidden label, at the same size; with loadingLabel for a screen reader. |

## Keyboard

- `Escape`: Closes the dialog, as Cancel does.
- `Tab`: Moves between the answers, and stays inside the dialog.
- `Enter` + `Space`: Presses the focused answer.

## Notes

- A click on the backdrop does not close an alert dialog: the person must answer.
- AlertDialogAction does not close the dialog by itself. Close it from its onClick when the work is done, or use AlertDialogCancel for an answer that only closes.
- In an app, open a confirmation with Prompt: type: "alert" with onAction keeps the dialog open while the work runs and shows a failure in it.
