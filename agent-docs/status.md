# Status

A word and a dot in one colour: live, check this, failed.

```ts
import { Status } from '@omuk/ui/status';
```

Source: `src/status.tsx`. Page: https://ui.omuk.dev/docs/status

## Four tones

Success for live, done or connected. Warning for something to check. Danger for a failure. Muted, the default, for a state that needs nothing.

```tsx
import { Status } from '@omuk/ui/status';

export default function StatusTones() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Status tone="success">Live</Status>
      <Status tone="warning">Check this</Status>
      <Status tone="danger">Failed</Status>
      <Status>Paused</Status>
    </div>
  );
}
```

## In a list

At the end of a row, the status says the state in one or two words. The row’s second line says why.

```tsx
import { Status } from '@omuk/ui/status';

const ENVIRONMENTS = [
  {
    name: 'Production',
    note: 'Synced 2 min. ago',
    tone: 'success',
    state: 'Live',
  },
  {
    name: 'Staging',
    note: '3 secrets differ',
    tone: 'warning',
    state: 'Out of date',
  },
  {
    name: 'Preview',
    note: 'The last push did not reach it',
    tone: 'danger',
    state: 'Failed',
  },
  { name: 'Local', note: 'No token yet', tone: 'muted', state: 'Not set up' },
] as const;

export default function StatusList() {
  return (
    <ul className="flex w-full max-w-md flex-col divide-y">
      {ENVIRONMENTS.map((environment) => (
        <li
          key={environment.name}
          className="flex items-center justify-between gap-4 py-3"
        >
          <div className="flex min-w-0 flex-col">
            <span className="text-sm font-medium text-foreground">
              {environment.name}
            </span>
            <span className="truncate text-xs text-muted">
              {environment.note}
            </span>
          </div>
          <Status tone={environment.tone}>{environment.state}</Status>
        </li>
      ))}
    </ul>
  );
}
```

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `tone` | `'success' \| 'warning' \| 'danger' \| 'muted'` | `'muted'` | The colour of the dot and of the word. |
| `children` | `ReactNode` |  | The word or the short phrase after the dot. |

## Notes

- The word carries the meaning; the colour only helps. Never show the dot alone.
- The dot is hidden from a screen reader, which reads only the word.
- For a label that is not a state (a count, a type), use a Badge.
