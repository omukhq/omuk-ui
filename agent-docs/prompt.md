# Prompt

Alerts, dialogs and drawers opened from code. `open` gives the answer as a promise, and an alert stays open while its action runs.

```ts
import { preloadPrompts, PromptProvider } from '@omuk/ui/prompt';
```

Source: `src/prompt.tsx`. Page: https://ui.omuk.dev/docs/prompt

## Set up

Put one PromptProvider in the app. Then any handler opens a prompt with usePrompt, or with prompt outside a component. No open state in the caller.

```tsx
import { PromptProvider } from '@omuk/ui/prompt';

// Once, near the root of the app, inside the providers that the prompts'
// content needs (a router, a query client). The alert, dialog and drawer
// code loads when the first prompt opens.
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <PromptProvider />
    </>
  );
}
```

## An alert

open gives true for the action, false for Cancel, Escape or a click outside.

```tsx
import { Button } from '@omuk/ui/button';
import { usePrompt } from '@omuk/ui/prompt';
import { useState } from 'react';

export default function PromptAlert() {
  const prompt = usePrompt();
  const [answer, setAnswer] = useState('');

  async function discard() {
    const yes = await prompt.open({
      type: 'alert',
      title: 'Discard the draft?',
      description: 'The changes since the last save are lost.',
      actionLabel: 'Discard',
    });
    setAnswer(yes ? 'Discarded.' : 'Kept.');
  }

  return (
    <div className="flex items-center gap-4">
      <Button variant="outline" onClick={discard}>
        Discard the draft
      </Button>
      <p className="text-sm text-muted" aria-live="polite">
        {answer}
      </p>
    </div>
  );
}
```

## An action that runs in the alert

With onAction, the alert stays open while the work runs: its button keeps its size and shows a spinner. If the work throws, the message shows in the alert, and the person can try again. Press Delete twice: the first try fails.

```tsx
import { Button } from '@omuk/ui/button';
import { usePrompt } from '@omuk/ui/prompt';

/** Fails the first time, so the example shows the error in the alert. */
let tries = 0;
async function deleteProject() {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  tries += 1;
  if (tries % 2 === 1) {
    throw new Error('The server did not answer. Try again.');
  }
}

export default function PromptAction() {
  const prompt = usePrompt();

  function confirmDelete() {
    void prompt.open({
      type: 'alert',
      title: 'Delete the project?',
      description: 'Its environments and secrets go too. It cannot be undone.',
      actionLabel: 'Delete',
      loadingLabel: 'Deleting',
      destructive: true,
      onAction: deleteProject,
    });
  }

  return (
    <Button variant="destructive" onClick={confirmDelete}>
      Delete the project
    </Button>
  );
}
```

## A form in a dialog

type: 'modal' takes any content. close(value) closes it, and open gives that value; Escape gives null.

```tsx
import { Button } from '@omuk/ui/button';
import { Input } from '@omuk/ui/input';
import { Label } from '@omuk/ui/label';
import { usePrompt } from '@omuk/ui/prompt';
import { useId, useState } from 'react';

function RenameForm({
  current,
  onDone,
}: {
  current: string;
  onDone: (name?: string) => void;
}) {
  const id = useId();
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const name = new FormData(event.currentTarget).get('name');
        onDone(typeof name === 'string' ? name.trim() : undefined);
      }}
    >
      <div className="flex flex-col gap-1">
        <Label htmlFor={id}>Name</Label>
        <Input id={id} name="name" defaultValue={current} autoFocus required />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => onDone()}>
          Cancel
        </Button>
        <Button type="submit">Rename</Button>
      </div>
    </form>
  );
}

export default function PromptModal() {
  const prompt = usePrompt();
  const [name, setName] = useState('Billing');

  async function rename() {
    const next = await prompt.open<string>({
      type: 'modal',
      title: 'Rename the project',
      content: (close) => <RenameForm current={name} onDone={close} />,
    });
    if (next) setName(next);
  }

  return (
    <div className="flex items-center gap-4">
      <p className="font-medium text-foreground">{name}</p>
      <Button variant="outline" onClick={rename}>
        Rename
      </Button>
    </div>
  );
}
```

## A drawer

type: 'drawer' slides in from an edge: right by default, or left, top, bottom.

```tsx
import { Button } from '@omuk/ui/button';
import { usePrompt } from '@omuk/ui/prompt';

const EVENTS = [
  'Secret DATABASE_URL changed',
  'Token “CI” made',
  'Signed in with a passkey',
];

export default function PromptDrawer() {
  const prompt = usePrompt();

  function openActivity() {
    void prompt.open({
      type: 'drawer',
      direction: 'right',
      title: 'Activity',
      description: 'The last three changes.',
      content: (close) => (
        <div className="flex flex-col gap-4">
          <ul className="flex flex-col divide-y">
            {EVENTS.map((event) => (
              <li key={event} className="py-3 text-sm text-foreground">
                {event}
              </li>
            ))}
          </ul>
          <Button variant="outline" onClick={() => close()}>
            Close
          </Button>
        </div>
      ),
    });
  }

  return (
    <Button variant="outline" onClick={openActivity}>
      Show the activity
    </Button>
  );
}
```

## Options

| Prop | Type | Default | What it does |
|---|---|---|---|
| `type` | `'alert' \| 'modal' \| 'drawer'` |  | A question with two answers, or a dialog or a drawer with any content. |
| `title` | `ReactNode` |  | The heading; the dialog’s name for a screen reader. |
| `description` | `ReactNode` |  | One or two sentences under the title. |
| `actionLabel` | `ReactNode` |  | Alert only: the action button’s label. |
| `cancelLabel` | `ReactNode` | `'Cancel'` | Alert only: the other button’s label. |
| `destructive` | `boolean` | `false` | Alert only: the action is the filled danger button, for the last step of a delete. |
| `onAction` | `() => Promise<unknown>` |  | Alert only: runs in the alert. It resolves: the alert closes with true. It throws: the alert stays open with the message. |
| `loadingLabel` | `string` | `'Working'` | Alert only: what a screen reader hears while onAction runs. |
| `content` | `(close: (result?) => void) => ReactNode` |  | Modal and drawer: the body. close(result) closes it and gives the result. |
| `direction` | `'left' \| 'right' \| 'top' \| 'bottom'` | `'right'` | Drawer only: the edge it comes from. |

## Keyboard

- `Escape`: Closes the top prompt: false for an alert, null for a modal or a drawer.
- `Tab`: Moves through the prompt’s controls, and stays inside it.

## Notes

- An alert’s focus starts on the safe answer, Cancel.
- Prompts stack: a prompt can open another, and Escape closes the top one only.
- prompt.closeAll() closes every open prompt, after a sign-out say.
