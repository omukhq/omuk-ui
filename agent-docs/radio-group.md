# Radio group

One choice out of a few, each with room for a description. Arrow keys move the choice.

```ts
import { RadioGroup, RadioGroupItem, moveAndPick } from '@omuk/ui/radio-group';
```

Source: `src/radio-group.tsx`. Page: https://ui.omuk.dev/docs/radio-group

## One choice

Each RadioGroupItem has a value and a Label linked with htmlFor. Name the group with aria-labelledby or aria-label. Tab to the group, then use the arrow keys.

```tsx
import { Label } from '@omuk/ui/label';
import { RadioGroup, RadioGroupItem } from '@omuk/ui/radio-group';
import { useId, useState } from 'react';

const FORMATS = [
  { value: 'dotenv', label: '.env file' },
  { value: 'json', label: 'JSON' },
  { value: 'yaml', label: 'YAML' },
];

export default function RadioGroupBasic() {
  const id = useId();
  const [format, setFormat] = useState('dotenv');
  return (
    <div className="flex flex-col gap-3">
      <p id={`${id}-label`} className="text-sm font-medium text-foreground">
        Export as
      </p>
      <RadioGroup
        aria-labelledby={`${id}-label`}
        value={format}
        onValueChange={setFormat}
      >
        {FORMATS.map((option) => (
          <div key={option.value} className="flex items-center gap-2">
            <RadioGroupItem id={`${id}-${option.value}`} value={option.value} />
            <Label htmlFor={`${id}-${option.value}`} className="font-normal">
              {option.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
}
```

## With descriptions

A horizontal Field for each choice puts the radio on the first line of its label, with the description below. A disabled choice stays in view and is skipped by the arrow keys.

```tsx
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@omuk/ui/field';
import { RadioGroup, RadioGroupItem } from '@omuk/ui/radio-group';
import { useId } from 'react';

const RULES = [
  {
    value: 'ask',
    title: 'Ask each time',
    description: 'A push to production waits until you approve it.',
    disabled: false,
  },
  {
    value: 'allow',
    title: 'Allow',
    description: 'A push to production goes through at once.',
    disabled: false,
  },
  {
    value: 'team',
    title: 'Ask a teammate',
    description: 'A second person approves the push. Comes with the Team plan.',
    disabled: true,
  },
];

export default function RadioGroupWithDescription() {
  const id = useId();
  return (
    <FieldSet className="max-w-sm">
      <FieldLegend id={`${id}-legend`} variant="label">
        Pushes to production
      </FieldLegend>
      <RadioGroup
        aria-labelledby={`${id}-legend`}
        name="push-rule"
        defaultValue="ask"
      >
        {RULES.map((rule) => (
          <Field
            key={rule.value}
            orientation="horizontal"
            data-disabled={rule.disabled ? '' : undefined}
          >
            <RadioGroupItem
              id={`${id}-${rule.value}`}
              value={rule.value}
              disabled={rule.disabled}
              aria-describedby={`${id}-${rule.value}-hint`}
            />
            <FieldContent>
              <FieldLabel htmlFor={`${id}-${rule.value}`}>
                {rule.title}
              </FieldLabel>
              <FieldDescription id={`${id}-${rule.value}-hint`}>
                {rule.description}
              </FieldDescription>
            </FieldContent>
          </Field>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
```

## In a row

The group is a grid with gap 3. A flex class lays short choices out in a row; the arrow keys work the same.

```tsx
import { Label } from '@omuk/ui/label';
import { RadioGroup, RadioGroupItem } from '@omuk/ui/radio-group';
import { useId } from 'react';

const LENGTHS = ['16', '32', '64'];

export default function RadioGroupHorizontal() {
  const id = useId();
  return (
    <RadioGroup
      aria-label="Length of the new secret"
      defaultValue="32"
      className="flex flex-wrap gap-6"
    >
      {LENGTHS.map((length) => (
        <div key={length} className="flex items-center gap-2">
          <RadioGroupItem id={`${id}-${length}`} value={length} />
          <Label htmlFor={`${id}-${length}`} className="font-normal">
            {length} characters
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
}
```

## Props

RadioGroup is the root and takes the props of a <div>; RadioGroupItem takes the props of a <button>.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `string \| null` |  | RadioGroup. The picked value, when the parent keeps it; with onValueChange. |
| `defaultValue` | `string \| null` | `null` | RadioGroup. The first value, when the group keeps its own. |
| `onValueChange` | `(value: string) => void` |  | RadioGroup. Called with the new value. Not called when the picked radio is pressed again. |
| `name` | `string` |  | RadioGroup. Sends the value with a form, in a hidden input. |
| `disabled` | `boolean` | `false` | RadioGroup. Turns every radio in the group off. |
| `value (item)` | `string` |  | RadioGroupItem. The value this radio picks. Required. |
| `disabled (item)` | `boolean` | `false` | RadioGroupItem. Turns this one radio off. |

## Keyboard

- `Tab`: Moves into the group, to the picked radio, and out again.
- `Arrow Down` + `Arrow Right`: Moves to the next radio and picks it; from the last, goes round to the first.
- `Arrow Up` + `Arrow Left`: Moves to the radio before and picks it.
- `Space`: Picks the radio that has the focus.

## Notes

- The group is one stop in the Tab order: the arrow keys move inside it. While nothing is picked, Tab stops at each radio.
- A radio cannot be turned off again. Add a “None” choice when no choice is a valid answer.
- For two to five short choices in a toolbar, Segmented is smaller and works the same way.
