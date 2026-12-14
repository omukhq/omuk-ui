# Field

A label, a control, a hint and an error, in one layout with the right spacing, across or stacked.

```ts
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from '@omuk/ui/field';
```

Source: `src/field.tsx`. Page: https://ui.omuk.dev/docs/field

## A label, a field and a hint

Field stacks its parts with the form’s spacing: the label above, the hint below. FieldGroup spaces the fields of a form.

```tsx
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@omuk/ui/field';
import { Input } from '@omuk/ui/input';
import { useId } from 'react';

export default function FieldBasic() {
  const id = useId();
  return (
    <FieldGroup className="max-w-sm">
      <Field>
        <FieldLabel htmlFor={`${id}-name`}>Project name</FieldLabel>
        <Input
          id={`${id}-name`}
          placeholder="Billing service"
          aria-describedby={`${id}-name-hint`}
        />
        <FieldDescription id={`${id}-name-hint`}>
          Shown in the sidebar and in the CLI.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor={`${id}-url`}>Repository</FieldLabel>
        <Input
          id={`${id}-url`}
          type="url"
          placeholder="https://github.com/acme/billing"
        />
      </Field>
    </FieldGroup>
  );
}
```

## Errors

FieldError takes the messages of a check and shows one as a line, more as a list. It draws nothing while there are none. Set aria-invalid on the control as well, so its edge turns red. Type a name with no space.

```tsx
import { Field, FieldError, FieldLabel } from '@omuk/ui/field';
import { Input } from '@omuk/ui/input';
import { useId, useState } from 'react';

function errorsFor(name: string) {
  const errors: { message: string }[] = [];
  if (name.length < 3) errors.push({ message: 'Use at least 3 characters.' });
  if (/\s/.test(name)) errors.push({ message: 'Leave out the spaces.' });
  return errors;
}

export default function FieldErrorExample() {
  const id = useId();
  const [name, setName] = useState('my key');
  const errors = errorsFor(name);
  const invalid = errors.length > 0;
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor={id}>Secret name</FieldLabel>
      <Input
        id={id}
        className="font-mono"
        value={name}
        onChange={(event) => setName(event.target.value)}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-error` : undefined}
      />
      <FieldError id={`${id}-error`} errors={errors} />
    </Field>
  );
}
```

## A set of choices

FieldSet and FieldLegend name a group of checkboxes or radios. A horizontal Field puts the control and its label on one line; data-disabled on the Field mutes its label.

```tsx
import { Checkbox } from '@omuk/ui/checkbox';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@omuk/ui/field';
import { useId } from 'react';

const ENVIRONMENTS = ['Development', 'Staging', 'Production'];

export default function FieldFieldset() {
  const id = useId();
  return (
    <FieldSet className="max-w-sm">
      <FieldLegend>Environments</FieldLegend>
      <FieldDescription>
        The token can read the secrets of these environments.
      </FieldDescription>
      <FieldGroup data-slot="checkbox-group">
        {ENVIRONMENTS.map((name, index) => (
          <Field key={name} orientation="horizontal">
            <Checkbox id={`${id}-${index}`} defaultChecked={index === 0} />
            <FieldLabel htmlFor={`${id}-${index}`} className="font-normal">
              {name}
            </FieldLabel>
          </Field>
        ))}
        <Field orientation="horizontal" data-disabled="">
          <Checkbox id={`${id}-preview`} disabled />
          <FieldLabel htmlFor={`${id}-preview`} className="font-normal">
            Preview (archived)
          </FieldLabel>
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}
```

## Choice cards

A FieldLabel around a whole Field is a card: the whole card picks the choice, and the picked card takes the accent edge.

```tsx
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from '@omuk/ui/field';
import { RadioGroup, RadioGroupItem } from '@omuk/ui/radio-group';
import { useId } from 'react';

const PLANS = [
  {
    value: 'hobby',
    title: 'Hobby',
    description: 'One project and three environments.',
  },
  {
    value: 'team',
    title: 'Team',
    description: 'Every project, with an audit log for a year.',
  },
];

export default function FieldChoiceCards() {
  const id = useId();
  return (
    <RadioGroup
      defaultValue="hobby"
      aria-label="Plan"
      className="w-full max-w-sm"
    >
      {PLANS.map((plan) => (
        <FieldLabel key={plan.value} htmlFor={`${id}-${plan.value}`}>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{plan.title}</FieldTitle>
              <FieldDescription>{plan.description}</FieldDescription>
            </FieldContent>
            <RadioGroupItem id={`${id}-${plan.value}`} value={plan.value} />
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
  );
}
```

## Props

Every part also takes the props of its element: a <div>, or a <fieldset>, <legend>, <label> or <p>.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `orientation` | `'vertical' \| 'horizontal' \| 'responsive'` | `'vertical'` | Field. Vertical puts the label above the control. Horizontal puts a checkbox, radio or switch beside its label. Responsive is vertical, and horizontal once its FieldGroup is medium wide. |
| `data-disabled` | `''` |  | Field. Mutes the label and the title. Set it with a disabled control. |
| `variant` | `'legend' \| 'label'` | `'legend'` | FieldLegend. legend is a small heading; label has the look of a field’s label. |
| `errors` | `{ message?: string }[]` |  | FieldError. The messages to show, with repeats dropped. Children, when given, are shown instead. |
| `children` | `ReactNode` |  | FieldSeparator. Text in the middle of the line, such as “or”. Without it, the separator is a plain line. |

## Notes

- The parts do not link themselves: give the control an id, the FieldLabel its htmlFor, and point aria-describedby at the hint or the error.
- FieldError has role="alert": a screen reader reads a new error out at once. Show it after a check, not while the person still types the first characters.
- FieldTitle looks like a label but is not one. Use it inside a choice card, where the FieldLabel is the card itself.
