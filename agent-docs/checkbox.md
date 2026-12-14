# Checkbox

On or off, or partly on for a group. The whole row with its label is the target.

```ts
import { Checkbox } from '@omuk/ui/checkbox';
```

Source: `src/checkbox.tsx`. Page: https://ui.omuk.dev/docs/checkbox

## With a label

A Label after the box, linked with htmlFor: a press on the label toggles the box too. The box’s own target reaches past its edge, so a small box is still easy to hit.

```tsx
import { Checkbox } from '@omuk/ui/checkbox';
import { Label } from '@omuk/ui/label';
import { useId, useState } from 'react';

export default function CheckboxBasic() {
  const id = useId();
  const [masked, setMasked] = useState(true);
  return (
    <div className="flex items-center gap-2">
      <Checkbox id={id} checked={masked} onCheckedChange={setMasked} />
      <Label htmlFor={id} className="font-normal">
        Hide the values on screen
      </Label>
    </div>
  );
}
```

## With a description

In a horizontal Field, the box sits on the first line of its label, and the description runs below.

```tsx
import { Checkbox } from '@omuk/ui/checkbox';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from '@omuk/ui/field';
import { useId } from 'react';

export default function CheckboxWithDescription() {
  const id = useId();
  return (
    <Field orientation="horizontal" className="max-w-sm">
      <Checkbox
        id={id}
        name="expires"
        defaultChecked
        aria-describedby={`${id}-hint`}
      />
      <FieldContent>
        <FieldLabel htmlFor={id}>Expire the token</FieldLabel>
        <FieldDescription id={`${id}-hint`}>
          The CLI stops working with it after 90 days. You can make a new one at
          any time.
        </FieldDescription>
      </FieldContent>
    </Field>
  );
}
```

## Partly on

indeterminate draws a dash for a box over a group when only some of the group are on. Work it out from the group on each render; a press on it then turns them all off or on.

```tsx
import { Checkbox } from '@omuk/ui/checkbox';
import { Label } from '@omuk/ui/label';
import { useId, useState } from 'react';

const SECRETS = ['DATABASE_URL', 'STRIPE_KEY', 'MAIL_PASSWORD'];

export default function CheckboxIndeterminate() {
  const id = useId();
  const [chosen, setChosen] = useState<string[]>(['DATABASE_URL']);
  const all = chosen.length === SECRETS.length;
  const some = chosen.length > 0 && !all;

  function toggle(name: string, on: boolean) {
    setChosen(on ? [...chosen, name] : chosen.filter((each) => each !== name));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Checkbox
          id={`${id}-all`}
          checked={all}
          indeterminate={some}
          onCheckedChange={() => setChosen(all || some ? [] : SECRETS)}
        />
        <Label htmlFor={`${id}-all`}>Every secret</Label>
      </div>
      {SECRETS.map((name) => (
        <div key={name} className="flex items-center gap-2 pl-6">
          <Checkbox
            id={`${id}-${name}`}
            checked={chosen.includes(name)}
            onCheckedChange={(on) => toggle(name, on)}
          />
          <Label htmlFor={`${id}-${name}`} className="font-mono font-normal">
            {name}
          </Label>
        </div>
      ))}
    </div>
  );
}
```

## States

Disabled has the hover fill and a thin edge, and a Label after it turns muted. aria-invalid gives the box a red edge.

```tsx
import { Checkbox } from '@omuk/ui/checkbox';
import { Label } from '@omuk/ui/label';
import { useId } from 'react';

export default function CheckboxStates() {
  const id = useId();
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Checkbox id={`${id}-off`} disabled />
        <Label htmlFor={`${id}-off`} className="font-normal">
          Disabled
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id={`${id}-on`} defaultChecked disabled />
        <Label htmlFor={`${id}-on`} className="font-normal">
          Disabled and on
        </Label>
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Checkbox
            id={`${id}-invalid`}
            aria-invalid
            aria-describedby={`${id}-error`}
          />
          <Label htmlFor={`${id}-invalid`} className="font-normal">
            I have saved the recovery codes
          </Label>
        </div>
        <p id={`${id}-error`} className="pl-6 text-xs text-danger">
          Save the codes before you go on.
        </p>
      </div>
    </div>
  );
}
```

## Props

And every prop of a <button>.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `checked` | `boolean` |  | Whether the box is on, when the parent keeps it; with onCheckedChange. |
| `defaultChecked` | `boolean` | `false` | Whether it starts on, when the box keeps its own. |
| `onCheckedChange` | `(checked: boolean, details) => void` |  | Called with the new state after a press. |
| `indeterminate` | `boolean` | `false` | Neither on nor off: a dash, and aria-checked="mixed". It wins over checked. |
| `disabled` | `boolean` | `false` | Turns the box off, with the disabled look. |
| `readOnly` | `boolean` | `false` | Shows the state, and a press does not change it. |
| `name` | `string` |  | Sends the box with a form, in a hidden native checkbox. Without it, no input is drawn. |
| `value` | `string` | `'on'` | What the form sends while the box is on. |
| `required` | `boolean` | `false` | The form does not send until the box is on. Needs name. |
| `render` | `ReactElement` |  | Draws the box as this element, with the box’s props merged in. |

## Keyboard

- `Space`: Turns the box on or off.

## Notes

- Enter does not toggle a checkbox, as the WAI-ARIA pattern asks; Space does.
- The box is a <button role="checkbox">, so a click event works as on any button. Read the state from onCheckedChange, not from the event.
- For a setting that takes effect at once, with no Save button, use Switch.
