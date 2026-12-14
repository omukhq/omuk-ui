# Select

One value from a list. It opens over its trigger, finds an option as you type, and works from the keyboard alone.

```ts
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@omuk/ui/select';
```

Source: `src/select.tsx`. Page: https://ui.omuk.dev/docs/select

## A value from a list

Give the options to items too: the trigger then shows the chosen option’s label, and typing finds an option by it.

```tsx
import { Label } from '@omuk/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@omuk/ui/select';
import { useId, useState } from 'react';

const REGIONS = [
  { value: 'eu', label: 'Europe (Frankfurt)' },
  { value: 'us', label: 'United States (Virginia)' },
  { value: 'ap', label: 'Asia Pacific (Singapore)' },
];

export default function SelectRegion() {
  const id = useId();
  const [region, setRegion] = useState<string | null>('eu');
  return (
    <div className="flex w-full max-w-xs flex-col gap-1">
      <Label htmlFor={id}>Region</Label>
      <Select items={REGIONS} value={region} onValueChange={setRegion}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Choose a region" />
        </SelectTrigger>
        <SelectContent>
          {REGIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
```

## Groups

items takes groups as well, each with its own items. A label names each group; a separator splits them.

```tsx
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@omuk/ui/select';

const ZONES = [
  {
    label: 'Europe',
    items: [
      { value: 'Europe/London', label: 'London' },
      { value: 'Europe/Berlin', label: 'Berlin' },
    ],
  },
  {
    label: 'Asia',
    items: [
      { value: 'Asia/Dhaka', label: 'Dhaka' },
      { value: 'Asia/Singapore', label: 'Singapore' },
    ],
  },
];

export default function SelectGroups() {
  return (
    <Select items={ZONES} defaultValue="Asia/Dhaka">
      <SelectTrigger aria-label="Time zone" className="w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {ZONES.map((zone, index) => (
          <SelectGroup key={zone.label}>
            {index > 0 && <SelectSeparator />}
            <SelectLabel>{zone.label}</SelectLabel>
            {zone.items.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}
```

## Props

Select is the root; the trigger, the list and the options are its parts.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | SelectTrigger. The height, the same as a button of that size: 24, 28, 32 or 36. |
| `value` | `Value \| null` |  | The chosen value, when the parent keeps it. |
| `defaultValue` | `Value \| null` |  | The first value, when the select keeps its own. |
| `onValueChange` | `(value: Value, details) => void` |  | Called with the new value after a pick. |
| `items` | `{ value, label }[] \| { items }[] \| Record<string, ReactNode>` |  | The options with their labels, flat or in groups: for the trigger’s text and for type-to-find. |
| `name` | `string` |  | Sends the value with a form, in a hidden input. |
| `disabled` | `boolean` | `false` | Turns the select off. required and readOnly work as on a native field. |
| `open` | `boolean` |  | Whether the list is open, when the parent keeps it; with onOpenChange. defaultOpen when the select keeps it. |

## Keyboard

- `Space`: Opens the list from the trigger.
- `Enter`: Opens the list; in the list, picks the highlighted option.
- `Arrow Down` + `Arrow Up`: Moves through the options.
- `Home` + `End`: Goes to the first or the last option.
- `A–Z`: Finds the next option that starts with the letters typed.
- `Escape`: Closes the list; focus goes back to the trigger.

## Notes

- The list opens over its trigger, with the chosen option where the trigger was. When there is no room, it opens below instead.
- It opens on a click, not on a press, and takes one value: no multiple.
- For a long list that people search, use Combobox.
