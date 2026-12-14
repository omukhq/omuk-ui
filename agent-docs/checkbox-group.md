# Checkbox group

Several checkboxes with one value, the list of the checked ones, and a box that checks them all.

```ts
import { CheckboxGroup, CheckboxGroupContext, parentState } from '@omuk/ui/checkbox-group';
```

Source: `src/checkbox-group.tsx`. Page: https://ui.omuk.dev/docs/checkbox-group

## Several choices

Each Checkbox in the group has a value; the group's value is the list of the checked ones. Name the group with aria-labelledby or aria-label.

```tsx
import { Checkbox } from '@omuk/ui/checkbox';
import { CheckboxGroup } from '@omuk/ui/checkbox-group';
import { Label } from '@omuk/ui/label';
import { useId, useState } from 'react';

const EVENTS = [
  { value: 'comments', label: 'Comments' },
  { value: 'mentions', label: 'Mentions' },
  { value: 'deploys', label: 'Deploys' },
];

export default function CheckboxGroupBasic() {
  const id = useId();
  const [events, setEvents] = useState(['mentions']);
  return (
    <div className="flex flex-col gap-3">
      <p id={`${id}-label`} className="text-sm font-medium text-foreground">
        Email me about
      </p>
      <CheckboxGroup
        aria-labelledby={`${id}-label`}
        value={events}
        onValueChange={setEvents}
      >
        {EVENTS.map((event) => (
          <div key={event.value} className="flex items-center gap-2">
            <Checkbox id={`${id}-${event.value}`} value={event.value} />
            <Label htmlFor={`${id}-${event.value}`} className="font-normal">
              {event.label}
            </Label>
          </div>
        ))}
      </CheckboxGroup>
      <p className="text-sm text-muted">Value: {JSON.stringify(events)}</p>
    </div>
  );
}
```

## Check them all

Give the group allValues and add a Checkbox with parent. It is checked when every value is, shows a dash when only some are, and a click checks them all, or clears them.

```tsx
import { Checkbox } from '@omuk/ui/checkbox';
import { CheckboxGroup } from '@omuk/ui/checkbox-group';
import { Label } from '@omuk/ui/label';
import { useId } from 'react';

const ENVIRONMENTS = [
  { value: 'development', label: 'Development' },
  { value: 'preview', label: 'Preview' },
  { value: 'production', label: 'Production' },
];

export default function CheckboxGroupParent() {
  const id = useId();
  return (
    <CheckboxGroup
      aria-labelledby={`${id}-all`}
      defaultValue={['preview']}
      allValues={ENVIRONMENTS.map((environment) => environment.value)}
    >
      <div className="flex items-center gap-2">
        <Checkbox id={`${id}-all`} parent />
        <Label htmlFor={`${id}-all`}>All environments</Label>
      </div>
      <div className="flex flex-col gap-3 pl-6">
        {ENVIRONMENTS.map((environment) => (
          <div key={environment.value} className="flex items-center gap-2">
            <Checkbox
              id={`${id}-${environment.value}`}
              value={environment.value}
            />
            <Label
              htmlFor={`${id}-${environment.value}`}
              className="font-normal"
            >
              {environment.label}
            </Label>
          </div>
        ))}
      </div>
    </CheckboxGroup>
  );
}
```

## Props

CheckboxGroup takes every prop of a <div> as well. A Checkbox in it takes value and parent.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `string[]` |  | CheckboxGroup. The checked values, when the parent keeps them; with onValueChange. |
| `defaultValue` | `string[]` | `[]` | CheckboxGroup. The checked values at first, when the group keeps them. |
| `onValueChange` | `(value: string[]) => void` |  | CheckboxGroup. Runs with the new list on each change. |
| `allValues` | `string[]` | `[]` | CheckboxGroup. Every value a parent checkbox checks and clears. |
| `disabled` | `boolean` | `false` | CheckboxGroup. Turns every box in the group off. |
| `name` | `string` |  | CheckboxGroup. The form field’s name: each checked box sends its value under it. |
| `value` | `string` |  | Checkbox. The value this box stands for; the group checks it when the value is in its list. |
| `parent` | `boolean` | `false` | Checkbox. The box that checks or clears every value in allValues. It sends nothing in a form. |

## Keyboard

- `Tab`: Moves to the next box in the group.
- `Space`: Checks or clears the box.

## Notes

- It has role="group", so a screen reader names the boxes together. A parent box reads as mixed while only some are checked.
- Each box is a plain Checkbox: its label, its disabled state and its look work as on the Checkbox page.
- Use a radio group when only one choice can be on.
