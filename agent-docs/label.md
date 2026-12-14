# Label

The name of a field, linked to it, in the form’s type.

```ts
import { Label } from '@omuk/ui/label';
```

Source: `src/label.tsx`. Page: https://ui.omuk.dev/docs/label

## Above a field

A medium-weight label, linked to its field with htmlFor. A press on the label puts the focus in the field.

```tsx
import { Input } from '@omuk/ui/input';
import { Label } from '@omuk/ui/label';
import { useId } from 'react';

export default function LabelBasic() {
  const id = useId();
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <Label htmlFor={id}>Environment name</Label>
      <Input id={id} placeholder="Staging" />
    </div>
  );
}
```

## Beside a control

After a checkbox or a switch, with the normal weight. A press on the label toggles the control. When the control before it is disabled, the label turns muted on its own.

```tsx
import { Checkbox } from '@omuk/ui/checkbox';
import { Label } from '@omuk/ui/label';
import { Switch } from '@omuk/ui/switch';
import { useId } from 'react';

export default function LabelWithControl() {
  const id = useId();
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Checkbox id={`${id}-remember`} defaultChecked />
        <Label htmlFor={`${id}-remember`} className="font-normal">
          Keep me signed in on this device
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id={`${id}-sync`} disabled />
        <Label htmlFor={`${id}-sync`} className="font-normal">
          Sync to the cloud (not set up)
        </Label>
      </div>
    </div>
  );
}
```

## With a note

The label is a row with gap 2, so a muted note such as “Optional” can sit beside the name, inside the label.

```tsx
import { Input } from '@omuk/ui/input';
import { Label } from '@omuk/ui/label';
import { useId } from 'react';

export default function LabelWithHint() {
  const id = useId();
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <Label htmlFor={id}>
        Description
        <span className="font-normal text-muted">Optional</span>
      </Label>
      <Input id={id} placeholder="What this project is for" />
    </div>
  );
}
```

## Props

Label takes every prop of a <label>, and adds none.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `htmlFor` | `string` |  | The id of the field or control the label names. A press on the label then reaches it. |
| `className` | `string` |  | Classes added after the label’s own: font-normal beside a checkbox, font-mono for a key. |

## Notes

- The label goes muted, not faded, in two cases: right after a disabled control with the peer class (Checkbox, Radio, Switch), or inside a group with data-disabled (a Field).
- Text in a label cannot be selected, so a double click on it does not select a word by mistake.
- In a form, use FieldLabel in a Field: it is this label, with the field’s layout.
