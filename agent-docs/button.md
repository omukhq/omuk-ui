# Button

A button in six variants and four sizes. While it loads, it keeps its size: the label stays in the layout, hidden, under a spinner.

```ts
import { Button, buttonVariants, OFF_TEXT as buttonOffText } from '@omuk/ui/button';
```

Source: `src/button.tsx`. Page: https://ui.omuk.dev/docs/button

## Variants

One primary button for each surface. Outline for the other actions of a form or a dialog, ghost in toolbars and menus. Destructive offers a delete; danger-confirm is only the last step of one.

```tsx
import { Button } from '@omuk/ui/button';

export default function ButtonVariants() {
  return (
    <>
      <Button>Save</Button>
      <Button variant="outline">Export</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="danger-confirm">Delete for good</Button>
      <Button variant="link">Learn more</Button>
    </>
  );
}
```

## Loading

With isLoading, the label stays in the layout, hidden, and a spinner sits over it: the button keeps its exact size. loadingLabel is what a screen reader hears meanwhile. Press Save changes.

```tsx
import { Button } from '@omuk/ui/button';
import { useState } from 'react';

export default function ButtonLoading() {
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setSaving(false);
  }

  return (
    <>
      <Button isLoading={saving} loadingLabel="Saving" onClick={save}>
        Save changes
      </Button>
      <Button variant="ghost">Cancel</Button>
    </>
  );
}
```

## Sizes

32 tall by default, like every field, so a button and an input line up. Large is 36. Extra small (24) is for row actions in a dense table only.

```tsx
import { Button } from '@omuk/ui/button';
import { SettingsIcon } from 'lucide-react';

export default function ButtonSizes() {
  return (
    <>
      <Button size="xs" variant="outline">
        Extra small
      </Button>
      <Button size="sm" variant="outline">
        Small
      </Button>
      <Button variant="outline">Default</Button>
      <Button size="lg" variant="outline">
        Large
      </Button>
      <Button size="icon" variant="outline" aria-label="Settings">
        <SettingsIcon strokeWidth={1.5} />
      </Button>
    </>
  );
}
```

## With an icon

Mark the icon with data-icon: the padding on that side drops one step, so the text and the icon look centred.

```tsx
import { Button } from '@omuk/ui/button';
import { ChevronDownIcon, PlusIcon } from 'lucide-react';

export default function ButtonIcons() {
  return (
    <>
      <Button>
        <PlusIcon data-icon="inline-start" strokeWidth={1.5} aria-hidden />
        New project
      </Button>
      <Button variant="outline">
        More
        <ChevronDownIcon data-icon="inline-end" strokeWidth={1.5} aria-hidden />
      </Button>
    </>
  );
}
```

## As a link

render draws the button as another element and keeps its look. Set nativeButton to false when that element is not a <button>.

```tsx
import { Button } from '@omuk/ui/button';

export default function ButtonAsLink() {
  return (
    <Button
      variant="outline"
      render={<a href="https://github.com/omukhq/omuk-ui" />}
      nativeButton={false}
    >
      Read the source
    </Button>
  );
}
```

## Props

And every prop of a <button>.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `variant` | `'default' \| 'outline' \| 'secondary' \| 'ghost' \| 'destructive' \| 'danger-confirm' \| 'link'` | `'default'` | The look. secondary is the same as outline. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'icon-xs' \| 'icon-sm' \| 'icon' \| 'icon-lg'` | `'md'` | The height: xs 24, sm 28, md 32, lg 36, as the fields of the same size. The icon sizes are squares. |
| `isLoading` | `boolean` | `false` | Shows the spinner over the hidden label and disables the button. The size stays the same. Sets data-loading. |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | As on a <button>, but a plain button by default: set type="submit" for the button that sends a form. |
| `loadingLabel` | `string` | `'Loading'` | The button’s name for a screen reader while it loads. |
| `render` | `ReactElement` |  | Draws the button as this element (a link, a router link), with the button’s props and ref merged in. |
| `nativeButton` | `boolean` | `true` | False when render draws something other than a <button>: the button then gets role="button" and answers to Enter and Space. |
| `focusableWhenDisabled` | `boolean` | `false` | Keeps a disabled button in the Tab order, with aria-disabled, so a tooltip on it can still be read. |

## Keyboard

- `Enter`: Presses the button.
- `Space`: Presses the button.

## Notes

- A disabled button is never just faded: buttons with a fill or an edge take the hover fill and a muted label, so it reads as off in light and dark mode.
- Do not swap the label for a longer one (“Save” to “Saving…”) while it works: use isLoading, so nothing around the button moves.
- On a touch screen, an extra-small button keeps a 32 target around it.
