# Combobox

A field that filters a list as you type: for a long list, where a select would need scrolling.

```ts
import {
  Combobox,
  ComboboxButton,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxChipsMore,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxStatus,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from '@omuk/ui/combobox';
```

Source: `src/combobox.tsx`. Page: https://ui.omuk.dev/docs/combobox

## Type to filter

The list shows the items that contain the typed text, with no regard to case or accents. ComboboxList draws each item with its function. showClear adds a button that empties the field.

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@omuk/ui/combobox';
import { Label } from '@omuk/ui/label';
import { useId, useState } from 'react';

const TIME_ZONES = [
  'Africa/Lagos',
  'America/New_York',
  'America/Sao_Paulo',
  'Asia/Dhaka',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Europe/Berlin',
  'Europe/London',
  'Europe/Zurich',
  'Pacific/Auckland',
];

export default function ComboboxBasic() {
  const id = useId();
  const [zone, setZone] = useState<string | null>('Europe/Berlin');
  return (
    <div className="flex w-full max-w-xs flex-col gap-1">
      <Label htmlFor={id}>Time zone</Label>
      <Combobox items={TIME_ZONES} value={zone} onValueChange={setZone}>
        <ComboboxInput
          id={id}
          className="w-full"
          placeholder="Search time zones"
          showClear
        />
        <ComboboxContent>
          <ComboboxEmpty>No time zone matches.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
```

## Several values

With multiple, the value is a list and each choice is a chip in the field. A pick keeps the list open; Backspace in an empty field removes the last chip.

```tsx
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@omuk/ui/combobox';
import { Label } from '@omuk/ui/label';
import { useId, useState } from 'react';

const ENVIRONMENTS = [
  'Development',
  'Preview',
  'Staging',
  'Production',
  'Load test',
];

export default function ComboboxMultiple() {
  const id = useId();
  const anchor = useComboboxAnchor();
  const [chosen, setChosen] = useState<string[]>(['Staging', 'Production']);
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <Label htmlFor={id}>Copy to</Label>
      <Combobox
        items={ENVIRONMENTS}
        multiple
        value={chosen}
        onValueChange={setChosen}
      >
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(values: string[]) =>
              values.map((value) => (
                <ComboboxChip key={value}>{value}</ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxChipsInput
            id={id}
            placeholder={chosen.length ? '' : 'Add an environment'}
          />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No environment matches.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
```

## A button with a search

ComboboxButton shows the value as a Select does, and a ComboboxInput inside the list is its search. Items can come in groups: each group gives its items to ComboboxCollection.

```tsx
import {
  Combobox,
  ComboboxButton,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxValue,
} from '@omuk/ui/combobox';
import { Label } from '@omuk/ui/label';
import { useId } from 'react';

type Region = { label: string; items: string[] };

const REGIONS: Region[] = [
  { label: 'Europe', items: ['Frankfurt', 'London', 'Paris', 'Stockholm'] },
  { label: 'Americas', items: ['Montreal', 'São Paulo', 'Virginia'] },
  { label: 'Asia Pacific', items: ['Mumbai', 'Singapore', 'Sydney', 'Tokyo'] },
];

export default function ComboboxAsButton() {
  const id = useId();
  return (
    <div className="flex w-full max-w-xs flex-col gap-1">
      <Label htmlFor={id}>Database region</Label>
      <Combobox<string> items={REGIONS} defaultValue="Frankfurt">
        <ComboboxButton id={id} className="w-full">
          <ComboboxValue placeholder="Choose a region" />
        </ComboboxButton>
        <ComboboxContent>
          <ComboboxInput aria-label="Search regions" placeholder="Search" />
          <ComboboxEmpty>No region matches.</ComboboxEmpty>
          <ComboboxList>
            {(group: Region) => (
              <ComboboxGroup key={group.label} items={group.items}>
                <ComboboxLabel>{group.label}</ComboboxLabel>
                <ComboboxCollection>
                  {(city: string) => (
                    <ComboboxItem key={city} value={city}>
                      {city}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
```

## Props

Combobox is the root and holds the state; the field, the list and the items are its parts.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | ComboboxInput and ComboboxButton. The height, the same as a button of that size: 24, 28, 32 or 36. |
| `items` | `Value[] \| { items: Value[] }[]` |  | Combobox. The items to filter, flat or in groups. ComboboxList and ComboboxCollection draw what is left. |
| `value` | `Value \| null (Value[] with multiple)` |  | Combobox. The chosen item, when the parent keeps it; with onValueChange. defaultValue when the combobox keeps its own. |
| `onValueChange` | `(value, details) => void` |  | Combobox. Called after a pick or a clear. details.cancel() keeps the old value. |
| `multiple` | `boolean` | `false` | Combobox. Takes several values, shown as chips (ComboboxChips). |
| `inputValue` | `string` |  | Combobox. The typed text, when the parent keeps it; with onInputValueChange. defaultInputValue otherwise. |
| `itemToStringLabel` | `(item: Value) => string` |  | Combobox. The text of an object item, for the field and the filter. Without it: item.label, then item.value. |
| `isItemEqualToValue` | `(item: Value, value: Value) => boolean` |  | Combobox. Matches an item to the value when they are different objects (an id compare). |
| `filter` | `((item, query) => boolean) \| null` |  | Combobox. Which items match the typed text. null shows every item, for a list the server filters. |
| `name` | `string` |  | Combobox. Sends the value with a form, in a hidden input (one for each value with multiple). itemToStringValue sets the text it sends. |
| `disabled` | `boolean` | `false` | Combobox. Turns the whole combobox off. readOnly shows the value and does not open. |
| `autoHighlight` | `boolean` | `false` | Combobox. Enter picks the first item when nothing is highlighted. |
| `openOnInputClick` | `boolean` | `true` | Combobox. A click in the field opens the list. |
| `showClear` | `boolean` | `false` | ComboboxInput. A clear button, shown while there is a value or text. It takes the chevron’s place. |
| `showTrigger` | `boolean` | `true` | ComboboxInput. The chevron that opens the list. Off by default for the search inside the list. |
| `value (item)` | `Value` |  | ComboboxItem. The item this row picks. disabled keeps it in the list and skips it. |
| `placeholder` | `ReactNode` |  | ComboboxValue. Shown while nothing is chosen. A function as children draws the value itself (the chips). |

## Keyboard

- `Arrow Down`: Opens the list on the chosen item, or the first; in the list, moves to the next item.
- `Arrow Up`: Opens the list on the last item; in the list, moves to the one before.
- `Enter`: Picks the highlighted item.
- `Escape`: Closes the list; the field shows the value again.
- `Tab`: Closes the list and moves on.
- `Backspace`: With multiple, in an empty field: removes the last chip.

## Notes

- The focus stays in the field the whole time. The highlighted item is aria-activedescendant, so a screen reader reads it as the arrows move.
- Close the list without a pick and the field goes back to the chosen item’s label: typed text is never a value.
- For a short list that needs no search, use Select.
