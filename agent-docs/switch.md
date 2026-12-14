# Switch

A setting that takes effect at once: on or off, with no Save button.

```ts
import { Switch } from '@omuk/ui/switch';
```

Source: `src/switch.tsx`. Page: https://ui.omuk.dev/docs/switch

## With a label

A switch acts at once: save the change in onCheckedChange, with no Save button. Off, it looks like an empty checkbox; on, the knob grows, slides and shows a tick.

```tsx
import { Label } from '@omuk/ui/label';
import { Switch } from '@omuk/ui/switch';
import { useId, useState } from 'react';

export default function SwitchBasic() {
  const id = useId();
  const [locked, setLocked] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <Switch id={id} checked={locked} onCheckedChange={setLocked} />
      <Label htmlFor={id} className="font-normal">
        Lock production
      </Label>
    </div>
  );
}
```

## A list of settings

In a horizontal Field, the title and the description come first and the switch sits at the end of the row.

```tsx
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@omuk/ui/field';
import { Switch } from '@omuk/ui/switch';
import { useId } from 'react';

const SETTINGS = [
  {
    key: 'mask',
    title: 'Hide values',
    description: 'Show dots in place of each value until you reveal it.',
    on: true,
  },
  {
    key: 'audit',
    title: 'Log every read',
    description: 'Add an entry to the audit log each time the CLI reads.',
    on: false,
  },
];

export default function SwitchSettings() {
  const id = useId();
  return (
    <FieldGroup className="max-w-md">
      {SETTINGS.map((setting) => (
        <Field key={setting.key} orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor={`${id}-${setting.key}`}>
              {setting.title}
            </FieldLabel>
            <FieldDescription id={`${id}-${setting.key}-hint`}>
              {setting.description}
            </FieldDescription>
          </FieldContent>
          <Switch
            id={`${id}-${setting.key}`}
            defaultChecked={setting.on}
            aria-describedby={`${id}-${setting.key}-hint`}
          />
        </Field>
      ))}
    </FieldGroup>
  );
}
```

## Sizes and states

The default track is 44 by 24; sm is 36 by 20, for a row in a table. Disabled has the hover fill, a thin edge and a pale knob, and a Label after it turns muted.

```tsx
import { Label } from '@omuk/ui/label';
import { Switch } from '@omuk/ui/switch';
import { useId } from 'react';

export default function SwitchStates() {
  const id = useId();
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Switch id={`${id}-small`} size="sm" defaultChecked />
        <Label htmlFor={`${id}-small`} className="font-normal">
          Small, for a dense row
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id={`${id}-off`} disabled />
        <Label htmlFor={`${id}-off`} className="font-normal">
          Disabled
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id={`${id}-on`} defaultChecked disabled />
        <Label htmlFor={`${id}-on`} className="font-normal">
          Disabled and on
        </Label>
      </div>
    </div>
  );
}
```

## Props

And every prop of a <button>.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `checked` | `boolean` |  | Whether the switch is on, when the parent keeps it; with onCheckedChange. |
| `defaultChecked` | `boolean` | `false` | Whether it starts on, when the switch keeps its own. |
| `onCheckedChange` | `(checked: boolean, details) => void` |  | Called with the new state after a press. |
| `size` | `'sm' \| 'md'` | `'md'` | The track: 44 by 24, or 36 by 20. |
| `disabled` | `boolean` | `false` | Turns the switch off, with the disabled look. |
| `readOnly` | `boolean` | `false` | Shows the state, and a press does not change it. |
| `name` | `string` |  | Sends the switch with a form, in a hidden native checkbox. value sets what it sends while on (the default is "on"). |
| `render` | `ReactElement` |  | Draws the switch as this element, with the switch’s props merged in. |

## Keyboard

- `Space`: Turns the switch on or off.
- `Enter`: Turns the switch on or off.

## Notes

- Use a switch only for a change that happens at once. In a form with a Save button, use a Checkbox.
- Name the setting, not the state: “Lock production”, not “On”. The switch itself tells a screen reader on or off.
- While the change saves, keep the switch in its new state. On a failure, set it back and say why.
