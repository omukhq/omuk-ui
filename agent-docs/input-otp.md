# One-time code

Boxes for a one-time code from an app or a text message, with paste and autofill.

```ts
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@omuk/ui/input-otp';
```

Source: `src/input-otp.tsx`. Page: https://ui.omuk.dev/docs/input-otp

## Six digits

One real input under the boxes takes the code, so typing, paste and the phone’s autofill all work. pattern keeps out what does not belong: here, anything but digits.

```tsx
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@omuk/ui/input-otp';
import { Label } from '@omuk/ui/label';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useId, useState } from 'react';

export default function InputOTPBasic() {
  const id = useId();
  const [code, setCode] = useState('');
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id}>Code from your authenticator app</Label>
      <InputOTP
        id={id}
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS}
        value={code}
        onChange={setCode}
      >
        <InputOTPGroup>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
}
```

## Groups

Split a long code into groups, with a dash between them that a screen reader skips. With letters in the code, set inputMode to text, so a phone shows the full keyboard.

```tsx
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@omuk/ui/input-otp';
import { Label } from '@omuk/ui/label';
import { REGEXP_ONLY_DIGITS_AND_CHARS } from 'input-otp';
import { useId } from 'react';

export default function InputOTPGroups() {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id}>Recovery code</Label>
      <InputOTP
        id={id}
        maxLength={8}
        pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
        inputMode="text"
        containerClassName="gap-2 font-mono"
      >
        <InputOTPGroup>
          {[0, 1, 2, 3].map((index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
        <span aria-hidden className="text-muted">
          –
        </span>
        <InputOTPGroup>
          {[4, 5, 6, 7].map((index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
}
```

## A wrong code

Set aria-invalid on the input and on each slot: the boxes take the red edge. The line below keeps its place while it is empty, so nothing moves when the error shows.

```tsx
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@omuk/ui/input-otp';
import { Label } from '@omuk/ui/label';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useId, useState } from 'react';

// The code that the server would accept, for this example only.
const RIGHT_CODE = '246810';

export default function InputOTPInvalid() {
  const id = useId();
  const [code, setCode] = useState('135790');
  const wrong = code.length === 6 && code !== RIGHT_CODE;
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id}>Code from your authenticator app</Label>
      <InputOTP
        id={id}
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS}
        value={code}
        onChange={setCode}
        aria-invalid={wrong}
        aria-describedby={`${id}-error`}
      >
        <InputOTPGroup>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <InputOTPSlot key={index} index={index} aria-invalid={wrong} />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <p id={`${id}-error`} className="text-xs text-danger">
        {wrong ? 'That code is not right. Codes change every 30 seconds.' : ''}
      </p>
    </div>
  );
}
```

## Props

InputOTP takes every prop of the input-otp library’s OTPInput and of an <input>. InputOTPGroup and InputOTPSlot take the props of a <div>.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `maxLength` | `number` |  | InputOTP. How many characters the code has. Draw one slot for each. Required. |
| `value` | `string` |  | InputOTP. The code, when the parent keeps it; with onChange(value). |
| `onComplete` | `(value: string) => void` |  | InputOTP. Called when the last box fills: a good time to send the code. |
| `pattern` | `string` |  | InputOTP. A regular expression each character must match. REGEXP_ONLY_DIGITS and REGEXP_ONLY_DIGITS_AND_CHARS come from input-otp. |
| `disabled` | `boolean` | `false` | InputOTP. Turns the field off. |
| `containerClassName` | `string` |  | InputOTP. Classes for the row that holds the groups: a gap, a font. className goes to the hidden input. |
| `index` | `number` |  | InputOTPSlot. Which character of the code this box shows, from 0. Required. |

## Notes

- The keys are those of a text field: type, Backspace, the arrow keys, select all. There is no box to Tab between.
- The field asks for autocomplete="one-time-code", so a phone offers the code from a text message.
- Send the code in onComplete, or after a press on a button. Do not clear it on a wrong code: the person may see the one wrong digit.
