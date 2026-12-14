# Tooltip

A short name for a control with no text, shown on hover and on keyboard focus.

```ts
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@omuk/ui/tooltip';
```

Source: `src/tooltip.tsx`. Page: https://ui.omuk.dev/docs/tooltip

## Names for icon buttons

Each icon button has an aria-label, and the tooltip shows the same name, with its shortcut in a kbd. In a TooltipProvider, one tooltip shows at a time: slide along the row, and the next name shows at once.

```tsx
import { Button } from '@omuk/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@omuk/ui/tooltip';
import { BoldIcon, ItalicIcon, LinkIcon, UnderlineIcon } from 'lucide-react';

const TOOLS = [
  { name: 'Bold', keys: '⌘B', Icon: BoldIcon },
  { name: 'Italic', keys: '⌘I', Icon: ItalicIcon },
  { name: 'Underline', keys: '⌘U', Icon: UnderlineIcon },
  { name: 'Add a link', keys: '⌘K', Icon: LinkIcon },
];

export default function TooltipToolbar() {
  return (
    <TooltipProvider delay={600}>
      <div className="flex gap-1">
        {TOOLS.map(({ name, keys, Icon }) => (
          <Tooltip key={name}>
            <TooltipTrigger
              render={<Button variant="ghost" size="icon" aria-label={name} />}
            >
              <Icon strokeWidth={1.5} aria-hidden />
            </TooltipTrigger>
            <TooltipContent>
              {name}
              <kbd>{keys}</kbd>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
```

## Sides

side picks where it opens. With no room there, it takes the other side. This provider has no delay, so each name shows as soon as the pointer is over its button.

```tsx
import { Button } from '@omuk/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@omuk/ui/tooltip';

const SIDES = [
  { side: 'top', label: 'Top' },
  { side: 'right', label: 'Right' },
  { side: 'bottom', label: 'Bottom' },
  { side: 'left', label: 'Left' },
] as const;

export default function TooltipSides() {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap justify-center gap-2">
        {SIDES.map(({ side, label }) => (
          <Tooltip key={side}>
            <TooltipTrigger render={<Button variant="outline" />}>
              {label}
            </TooltipTrigger>
            <TooltipContent side={side}>Opens on the {side}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
```

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `delay` | `number` | `0` | TooltipProvider: milliseconds before a tooltip of the group shows on hover. TooltipTrigger takes its own delay, over the provider’s. With no provider, the wait is 600. |
| `closeDelay` | `number` | `0` | TooltipProvider: milliseconds before it goes after the pointer leaves. |
| `open` | `boolean` |  | Tooltip: whether it shows, when the parent keeps it; with onOpenChange. |
| `disabled` | `boolean` | `false` | Tooltip: it never shows. |
| `render` | `ReactElement` |  | TooltipTrigger: the control it names. |
| `closeOnClick` | `boolean` | `true` | TooltipTrigger: a press hides it, and it stays hidden until the pointer leaves. |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` | TooltipContent: the side it opens on. |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | TooltipContent: which edge of the trigger it lines up with. |

## Keyboard

- `Tab`: Focus on the trigger shows the tooltip at once.
- `Escape`: Hides it.

## Notes

- A tooltip is a name, not content: put nothing in it that a person must read or press. For more, use a Popover.
- It does not show on touch, and not while the trigger’s own menu or popover is open.
- A screen reader reads the trigger’s aria-label, so give the icon button one with the same words.
