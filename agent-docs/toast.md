# Toast

A short message at the bottom of the window. Up to three in a stack; an error stays until it is closed.

```ts
import { toast, Toaster } from '@omuk/ui/sonner';
```

Source: `src/sonner.tsx`. Page: https://ui.omuk.dev/docs/toast

## Set up

One Toaster near the root of the app. toast has the same calls as the sonner package, so code written for sonner works as it is.

```tsx
import { Toaster } from '@omuk/ui/sonner';

// Once, near the root of the app. Then `toast(…)` from anywhere.
export function AppToaster() {
  return <Toaster />;
}
```

## Position

Six places, from 640 wide up: the top or the bottom, at the left, the centre or the right. At the top the stack grows down. On a phone the toasts are always centred.

```tsx
import { Button } from '@omuk/ui/button';
import { toast } from '@omuk/ui/sonner';
import {
  POSITIONS,
  setToastPosition,
  useToastPosition,
} from './position-store';

// <Toaster position="top-left" /> and the others. Each button moves this
// page's toasts there and shows one.

export default function ToastPosition() {
  const current = useToastPosition();
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-2">
        {POSITIONS.map((place) => (
          <Button
            key={place}
            variant="outline"
            aria-pressed={place === current}
            className="aria-pressed:bg-selected"
            onClick={() => {
              setToastPosition(place);
              toast(`Toasts sit at the ${place.replace('-', ' ')}`);
            }}
          >
            {place}
          </Button>
        ))}
      </div>
      <code className="font-mono text-xs text-muted">
        {`<Toaster position="${current}" />`}
      </code>
    </div>
  );
}
```

## Kinds

An icon only where it helps: done, working, failed. An error stays until it is closed; the others leave after four seconds.

```tsx
import { Button } from '@omuk/ui/button';
import { toast } from '@omuk/ui/sonner';

export default function ToastKinds() {
  return (
    <>
      <Button variant="outline" onClick={() => toast('Draft saved')}>
        Plain
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.success('Invite sent', {
            description: 'Ada can join until Friday.',
          })
        }
      >
        Success
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.error('The file did not upload', {
            description: 'It is over 10 MB. Choose a smaller file.',
          })
        }
      >
        Error
      </Button>
    </>
  );
}
```

## An action, and work in progress

One action button, such as Undo. toast.promise shows a spinner while the work runs, then turns into the success or the error.

```tsx
import { Button } from '@omuk/ui/button';
import { toast } from '@omuk/ui/sonner';

export default function ToastAction() {
  function archive() {
    toast('Project archived', {
      action: {
        label: 'Undo',
        onClick: () => toast('Project restored'),
      },
    });
  }

  function deploy() {
    toast.promise(new Promise((resolve) => setTimeout(resolve, 1800)), {
      loading: 'Deploying',
      success: 'Deployed to production',
      error: 'The deploy failed',
    });
  }

  return (
    <>
      <Button variant="outline" onClick={archive}>
        With an action
      </Button>
      <Button variant="outline" onClick={deploy}>
        Work in progress
      </Button>
    </>
  );
}
```

## Options

The second argument of toast(), toast.success() and the others.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `description` | `ReactNode` |  | A line under the title, in the muted colour. |
| `action` | `{ label: ReactNode; onClick: () => void }` |  | One button in the toast. A click runs it and closes the toast. |
| `duration` | `number` | `4000` | Milliseconds it stays. An error stays until closed. |
| `id` | `string \| number` |  | Updates the toast with this id instead of adding one: a loading toast that turns into a success. |

## Notes

- Up to three in a stack, the newest at the bottom. Pointing at the stack opens it and stops the timers.
- Bottom right on a computer unless position says otherwise, centred on a phone, at most 384 wide and two lines.
- The toasts are read by a screen reader through a live region; the action and the close button are real buttons.
