# Segmented control

One choice out of a few, side by side: a view, a period, a theme.

```ts
import { Segmented, SegmentedItem } from '@omuk/ui/segmented';
```

Source: `src/segmented.tsx`. Page: https://ui.omuk.dev/docs/segmented

## A view

The chosen segment is raised; the others sit on the track. Keep the value in the parent with value and onValueChange.

```tsx
import { Segmented, SegmentedItem } from '@omuk/ui/segmented';
import { CalendarIcon, KanbanIcon, ListIcon } from 'lucide-react';
import { useState } from 'react';

export default function SegmentedView() {
  const [view, setView] = useState('list');
  return (
    <div className="flex flex-col items-center gap-3">
      <Segmented aria-label="View" value={view} onValueChange={setView}>
        <SegmentedItem value="list">
          <ListIcon strokeWidth={1.5} aria-hidden />
          List
        </SegmentedItem>
        <SegmentedItem value="board">
          <KanbanIcon strokeWidth={1.5} aria-hidden />
          Board
        </SegmentedItem>
        <SegmentedItem value="calendar">
          <CalendarIcon strokeWidth={1.5} aria-hidden />
          Calendar
        </SegmentedItem>
      </Segmented>
      <p className="text-sm text-muted">Showing the tasks as a {view}.</p>
    </div>
  );
}
```

## Its own value

With defaultValue, the control keeps its value itself. A disabled segment is muted and the arrow keys pass it.

```tsx
import { Segmented, SegmentedItem } from '@omuk/ui/segmented';

export default function SegmentedPeriod() {
  return (
    <Segmented aria-label="Period" defaultValue="week">
      <SegmentedItem value="day">Day</SegmentedItem>
      <SegmentedItem value="week">Week</SegmentedItem>
      <SegmentedItem value="month">Month</SegmentedItem>
      <SegmentedItem value="year" disabled>
        Year
      </SegmentedItem>
    </Segmented>
  );
}
```

## Props

Segmented is the track; SegmentedItem is one segment in it. Each also takes the props of its element.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `string \| null` |  | Segmented: the chosen segment’s value, when the parent keeps it. |
| `defaultValue` | `string \| null` | `null` | Segmented: the first value, when the control keeps its own. |
| `onValueChange` | `(value: string) => void` |  | Segmented: called with the new value. Not called when the chosen segment is pressed again. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Segmented: the height, the Button’s: 28, 32 or 36. |
| `aria-label` | `string` |  | Segmented: names the control (it is a radio group), such as “View” or “Period”. |

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `string` |  | SegmentedItem: the value this segment stands for. |
| `disabled` | `boolean` | `false` | SegmentedItem: turns the segment off. It shows muted, never faded. |

## Keyboard

- `Tab`: Moves the focus to the chosen segment, and out again.
- `Arrow Right` + `Arrow Down`: Moves to the next segment and picks it; from the last, goes to the first.
- `Arrow Left` + `Arrow Up`: Moves to the previous segment and picks it; from the first, goes to the last.

## Notes

- To a screen reader, it is a radio group: one Tab stop, and each segment says whether it is chosen.
- Use it for a setting with two to five choices: a view, a period, a theme. For more, use Select.
- To switch between panels of content, use Tabs: they link each tab to its panel.
