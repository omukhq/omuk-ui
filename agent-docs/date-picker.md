# Date picker

One field for a day, a day and a time, a range or a time. The parts are typed in the language’s order; a calendar opens from the field.

```ts
import { DatePicker } from '@omuk/ui/date-picker';
```

Source: `src/date-picker.tsx`. Page: https://ui.omuk.dev/docs/date-picker

## A day

The value is ISO text, such as 2026-12-04. Type the parts in the language’s order, step them with the arrow keys, or open the calendar from the button in the field.

```tsx
import { DatePicker } from '@omuk/ui/date-picker';
import { useState } from 'react';

export default function DatePickerDay() {
  const [due, setDue] = useState<string | null>('2026-12-04');
  return (
    <div className="flex w-full max-w-xs flex-col gap-1">
      <span aria-hidden className="text-sm font-medium text-foreground">
        Due date
      </span>
      <DatePicker aria-label="Due date" value={due} onChange={setDue} />
      <p className="font-mono text-xs text-muted">{due ?? 'No date'}</p>
    </div>
  );
}
```

## A day and a time

With granularity set to minute, the field adds the hour and the minute, and the value becomes 2026-12-01T09:30. The calendar stays open after a pick, so the time can follow.

```tsx
import { DatePicker } from '@omuk/ui/date-picker';
import { useState } from 'react';

export default function DatePickerDayAndTime() {
  const [sendAt, setSendAt] = useState<string | null>('2026-12-01T09:30');
  return (
    <div className="flex w-full max-w-xs flex-col gap-1">
      <span aria-hidden className="text-sm font-medium text-foreground">
        Send the report at
      </span>
      <DatePicker
        aria-label="Send the report at"
        granularity="minute"
        value={sendAt}
        onChange={setSendAt}
      />
      <p className="font-mono text-xs text-muted">{sendAt ?? 'Not set'}</p>
    </div>
  );
}
```

## A range with presets

In range mode, the value is a start and an end. Presets sit beside the calendar and pick a whole range at once; maxValue stops the range at today.

```tsx
import {
  DatePicker,
  type DatePreset,
  type DateRange,
  useToday,
} from '@omuk/ui/date-picker';
import { useState } from 'react';

/** A day as ISO text ("2026-11-18"), in the browser's time zone. */
function isoDay(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** The range from `count` days before `today` up to it. */
function lastDays(count: number, today = isoDay(new Date())): DateRange {
  const start = new Date(`${today}T12:00`);
  start.setDate(start.getDate() - (count - 1));
  return { start: isoDay(start), end: today };
}

const PRESETS: DatePreset[] = [
  { label: 'Today', range: lastDays(1) },
  { label: 'Last 7 days', range: lastDays(7) },
  { label: 'Last 30 days', range: lastDays(30) },
  { label: 'Last 90 days', range: lastDays(90) },
];

export default function DatePickerRange() {
  // useToday is null in pre-rendered HTML, until it hydrates.
  const today = useToday();
  const [picked, setPicked] = useState<DateRange | null>();
  // Until a pick: the last 7 days.
  const range =
    picked !== undefined ? picked : today ? lastDays(7, today) : null;
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <span aria-hidden className="text-sm font-medium text-foreground">
        Activity between
      </span>
      <DatePicker
        mode="range"
        aria-label="Activity between"
        value={range}
        onChange={setPicked}
        presets={PRESETS}
        visibleMonths={2}
        maxValue={today ?? undefined}
      />
      <p className="font-mono text-xs text-muted">
        {range ? `${range.start} to ${range.end}` : 'No range'}
      </p>
    </div>
  );
}
```

## A time

In time mode, there is no calendar, and the value is 14:30. The hours are 12 or 24 by the language, or as hourCycle says. showClear adds a clear button while there is a value.

```tsx
import { DatePicker } from '@omuk/ui/date-picker';
import { useState } from 'react';

export default function DatePickerTime() {
  const [opensAt, setOpensAt] = useState<string | null>('08:00');
  return (
    <div className="flex w-full max-w-xs flex-col gap-1">
      <span aria-hidden className="text-sm font-medium text-foreground">
        Opens at
      </span>
      <DatePicker
        mode="time"
        aria-label="Opens at"
        value={opensAt}
        onChange={setOpensAt}
        showClear
      />
      <p className="font-mono text-xs text-muted">{opensAt ?? 'Not set'}</p>
    </div>
  );
}
```

## Props

One component in three modes. The type of the value follows mode; the calendar options do not apply to a time.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `mode` | `'date' \| 'range' \| 'time'` | `'date'` | A day (or a day and a time), a first and a last day, or a time. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | The height, the same as a button of that size: 24, 28, 32 or 36. |
| `granularity` | `'day' \| 'minute'` | `'day'` | Date mode: minute adds the time to the day. |
| `value` | `string \| DateRange \| null` |  | The value, when the parent keeps it: "2026-11-18", "2026-11-18T14:30", { start, end } or "14:30". defaultValue when the picker keeps its own. |
| `onChange` | `(value) => void` |  | Called with the new value, or null when the field is cleared or not whole. A range typed backwards gives null and marks the field invalid. |
| `presets` | `{ label, range }[]` |  | Range mode: shortcuts beside the calendar, such as “Last 7 days”. |
| `minValue` | `string` |  | The first day that can be chosen. maxValue is the last. isDateUnavailable turns off single days. |
| `visibleMonths` | `number` | `1` | Months side by side in the calendar. pageBehavior says whether Next moves all of them or one. |
| `shouldCloseOnSelect` | `boolean` |  | Closes the calendar on a pick. By default it closes, except for a day and a time. |
| `placeholder` | `string` |  | Shown in place of the empty parts until the field is used, for a filter (“Updated”). prefix puts text before the value (“Updated:”). |
| `showClear` | `boolean` | `false` | A clear button in the field while there is a value. |
| `validate` | `(value) => string \| null` |  | An error message for the value, shown under the field, or null when it is fine. |
| `name` | `string` |  | Sends the ISO text with a form, in a hidden input. startName and endName in range mode. |
| `locale` | `string` |  | The language: the parts’ order, the names, 12 or 24 hours, the first day of the week. The browser’s by default. |
| `timeZone` | `string` |  | Where “today” is. The browser’s by default. The value never holds a time zone. |
| `hourCycle` | `12 \| 24` |  | Overrides the language’s 12 or 24 hours. |
| `firstDayOfWeek` | `number` |  | 0 (Sunday) to 6 (Saturday). The language’s by default. |
| `align` | `'start' \| 'end'` | `'start'` | Which edge of the field the calendar lines up with. Use end for a field near the right edge. |
| `isDisabled` | `boolean` | `false` | Turns the field off. isReadOnly, isRequired and isInvalid work the same way. |
| `aria-label` | `string` |  | Names the field. “Date”, “Date and time”, “Dates” or “Time” by default. |

## Keyboard

In the field. The calendar’s keys are on the Calendar page.

- `0–9`: Types the part; the focus moves on when the part is whole.
- `Arrow Up` + `Arrow Down`: Steps the part up or down.
- `Page Up` + `Page Down`: Steps the part by a bigger amount.
- `Home` + `End`: Sets the part to its lowest or highest value.
- `Arrow Left` + `Arrow Right`: Moves to the part before or after.
- `Backspace`: Takes the last digit off; in an empty part, moves back.
- `Escape`: Closes the calendar; the focus goes back to the field.

## Notes

- Gregorian dates only, and no seconds. The value has no time zone: “14:30” is the time the person typed.
- The field keeps its size while the calendar opens: the placeholder stays until someone types in a part.
- For a filter in a toolbar, pass placeholder, prefix and showClear, and a className of w-fit so the field fits its value.
