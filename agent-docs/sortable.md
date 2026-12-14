# Sortable list

A short list that the person puts in order, by dragging a handle or with the arrow keys.

```ts
import { Sortable, SortableHandle, SortableItem } from '@omuk/ui/sortable';
```

Source: `src/sortable.tsx`. Page: https://ui.omuk.dev/docs/sortable

## With handles

Drag an item by its handle, or focus the handle, press Space, then press Up or Down. The items it passes slide aside; on the drop, onValueChange gets the new order.

```tsx
import { Sortable, SortableHandle, SortableItem } from '@omuk/ui/sortable';
import { useState } from 'react';

const COLUMNS: Record<string, string> = {
  name: 'Name',
  email: 'Email',
  plan: 'Plan',
  joined: 'Joined',
  lastSeen: 'Last seen',
};

export default function SortableColumns() {
  const [order, setOrder] = useState(Object.keys(COLUMNS));
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <p className="text-sm font-medium text-foreground">Column order</p>
      <Sortable value={order} onValueChange={setOrder} aria-label="Columns">
        {order.map((key) => (
          <SortableItem
            key={key}
            value={key}
            label={COLUMNS[key] ?? key}
            className="h-9 pr-3"
          >
            <SortableHandle />
            <span className="text-sm">{COLUMNS[key]}</span>
          </SortableItem>
        ))}
      </Sortable>
    </div>
  );
}
```

## Items with more in them

An item is a row: put anything beside the handle. Here the order is a list of records, rebuilt from the values that onValueChange gives back.

```tsx
import { Sortable, SortableHandle, SortableItem } from '@omuk/ui/sortable';
import { useState } from 'react';

const STEPS = [
  { id: 'lint', name: 'Lint', detail: 'Biome, about 4 seconds' },
  { id: 'test', name: 'Test', detail: 'Unit and API tests' },
  { id: 'build', name: 'Build', detail: 'The web app and the server' },
  { id: 'deploy', name: 'Deploy', detail: 'To the preview first' },
];

export default function SortableSteps() {
  const [steps, setSteps] = useState(STEPS);

  function reorder(order: string[]) {
    setSteps(order.flatMap((id) => STEPS.filter((step) => step.id === id)));
  }

  return (
    <Sortable
      value={steps.map((step) => step.id)}
      onValueChange={reorder}
      aria-label="Pipeline steps"
      className="w-full max-w-sm gap-1"
    >
      {steps.map((step, index) => (
        <SortableItem
          key={step.id}
          value={step.id}
          label={step.name}
          className="rounded-md p-2 inset-ring inset-ring-border"
        >
          <SortableHandle hint="Drag to change when it runs" />
          <span className="w-4 text-xs text-muted tabular-nums">
            {index + 1}
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="text-sm font-medium">{step.name}</span>
            <span className="truncate text-xs text-muted">{step.detail}</span>
          </div>
        </SortableItem>
      ))}
    </Sortable>
  );
}
```

## Props

Sortable is the list (a <ul>); SortableItem one item in it (an <li>); SortableHandle the button that moves it.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `readonly string[]` |  | Sortable: the items’ values, in their order, when the parent keeps it. defaultValue when the list keeps its own. |
| `onValueChange` | `(order: string[]) => void` |  | Sortable: called with the new order after a drop, or after a key moved an item. |
| `describe` | `(value: string) => string` |  | Sortable: an item’s name in the announcement. The item’s label by default. |
| `label` | `string` |  | SortableItem, required with its value: what the item is called. The handle is named “Move” and the label, and the announcement uses it too. |
| `hint` | `string` | `'Drag, or press Space, then Up or Down'` | SortableHandle: the tooltip on the handle. |

## Keyboard

With the focus on a handle.

- `Space or Enter`: Picks the item up. Pressed again, puts it down. Moving the focus away also puts it down.
- `Arrow Up`: With the item picked up: moves it up one place. The focus stays on its handle.
- `Arrow Down`: With the item picked up: moves it down one place.
- `Escape`: Puts a picked-up item back where it was, or ends a drag.

## Notes

- Render the items in the order of value: the list does not reorder its children by itself.
- A screen reader hears where the item went, such as “Email moved to position 3 of 5”. With reduced motion, nothing slides.
- The arrow keys move nothing until Space picks the item up, so a screen reader’s arrow keys only read the page.
- It is for a short list in one direction: no drag between lists, no tree, and no scroll while dragging. A touch outside a handle still scrolls the page.
