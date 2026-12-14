# Calendar

A month grid to pick a day or a range, with the keyboard or the pointer.

```ts
import { Calendar } from '@omuk/ui/calendar';
```

Source: `src/calendar.tsx`. Page: https://ui.omuk.dev/docs/calendar

## A day

The value is ISO text, such as 2026-11-23. minValue stops the past; isDateUnavailable crosses out the days that cannot be chosen, here the weekends.

```tsx
import { Calendar, useToday } from '@omuk/ui/calendar';
import { useState } from 'react';

/** Saturdays and Sundays: the office is closed. */
function isWeekend(day: string) {
  const weekday = new Date(`${day}T12:00`).getDay();
  return weekday === 0 || weekday === 6;
}

export default function CalendarDay() {
  const [day, setDay] = useState<string | null>(null);
  // From today on. useToday is null in pre-rendered HTML, until it hydrates.
  const today = useToday();
  return (
    <div className="flex flex-col items-center gap-2">
      <Calendar
        aria-label="Delivery day"
        value={day}
        onChange={setDay}
        minValue={today ?? undefined}
        isDateUnavailable={isWeekend}
      />
      <p className="text-sm text-muted">
        {day ? `Delivery on ${day}.` : 'Choose a weekday for the delivery.'}
      </p>
    </div>
  );
}
```

## A range

In range mode, the first click sets one end and the second the other; the days between fill as the pointer moves. The value is { start, end }, always in order.

```tsx
import { Calendar, type DateRange } from '@omuk/ui/calendar';
import { useState } from 'react';

export default function CalendarRange() {
  const [trip, setTrip] = useState<DateRange | null>({
    start: '2026-12-21',
    end: '2026-12-28',
  });
  return (
    <div className="flex flex-col items-center gap-2">
      <Calendar
        mode="range"
        aria-label="Time off"
        value={trip}
        onChange={setTrip}
        visibleMonths={2}
        className="flex-wrap justify-center"
      />
      <p className="text-sm text-muted">
        {trip ? `Away from ${trip.start} to ${trip.end}.` : 'No days chosen.'}
      </p>
    </div>
  );
}
```

## Props

For a calendar that opens from a field, use Date picker: it passes these on.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `mode` | `'single' \| 'range'` | `'single'` | One day, or a first and a last day. |
| `value` | `string \| DateRange \| null` |  | The chosen day ("2026-11-23") or range ({ start, end }), when the parent keeps it. |
| `defaultValue` | `string \| DateRange \| null` |  | The first value, when the calendar keeps its own. |
| `onChange` | `(value) => void` |  | Called with the chosen day, or with the range once both ends are chosen. |
| `minValue` | `string` |  | The first day that can be chosen; maxValue is the last. The arrows stop at them. |
| `isDateUnavailable` | `(day: string) => boolean` |  | True for a day that cannot be chosen, such as a holiday. It shows crossed out. |
| `visibleMonths` | `number` | `1` | Months side by side. |
| `pageBehavior` | `'visible' \| 'single'` | `'visible'` | Whether Previous and Next move all the visible months or one. |
| `firstDayOfWeek` | `number` |  | 0 (Sunday) to 6 (Saturday). The language’s by default. |
| `locale` | `string` |  | The language of the month and day names. The browser’s by default. |
| `timeZone` | `string` |  | Where “today” is. The browser’s by default. |
| `isDisabled` | `boolean` | `false` | Turns the calendar off. isReadOnly shows the value and allows no change. |
| `autoFocus` | `boolean` | `false` | Puts the focus on the chosen day, or today, when the calendar appears. |

## Keyboard

The month grid is one Tab stop: the focused day.

- `Arrow Left` + `Arrow Right`: Moves a day back or on.
- `Arrow Up` + `Arrow Down`: Moves a week back or on.
- `Page Up` + `Page Down`: Moves a month back or on.
- `Shift` + `Page Up`: Moves a year back; with Page Down, a year on.
- `Home` + `End`: Goes to the first or the last day of the week.
- `Enter` + `Space`: Chooses the focused day.
- `Escape`: In a range with one end chosen, lets that end go.

## Notes

- Today has a light grey fill, and the chosen days the primary fill. The focus ring shows for the keyboard only.
- A screen reader hears each day in full, with “Today” and “selected” when they apply, and the new month when it turns.
- Gregorian only. The months and the weekdays come from Intl, in the language’s order.
