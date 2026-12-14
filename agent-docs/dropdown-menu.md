# Dropdown menu

A list of actions from a button: with icons, shortcuts, checked items and submenus, and typing to find.

```ts
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@omuk/ui/dropdown-menu';
```

Source: `src/dropdown-menu.tsx`. Page: https://ui.omuk.dev/docs/dropdown-menu

## Actions

An icon at the start of each item, a shortcut at the end. A destructive item comes last, after a separator.

```tsx
import { Button } from '@omuk/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@omuk/ui/dropdown-menu';
import {
  ChevronDownIcon,
  CopyIcon,
  PencilIcon,
  Trash2Icon,
} from 'lucide-react';

export default function DropdownMenuActions() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline">
            Options
            <ChevronDownIcon
              data-icon="inline-end"
              strokeWidth={1.5}
              aria-hidden
            />
          </Button>
        }
      />
      <DropdownMenuContent className="w-56">
        <DropdownMenuItem>
          <PencilIcon strokeWidth={1.5} aria-hidden />
          Rename
          <DropdownMenuShortcut>R</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <CopyIcon strokeWidth={1.5} aria-hidden />
          Duplicate
          <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Trash2Icon strokeWidth={1.5} aria-hidden />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

## Choices and a submenu

Radio items pick one value, a checkbox item turns a setting on or off. A tick marks the current value, at the start of the row.

```tsx
import { Button } from '@omuk/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@omuk/ui/dropdown-menu';
import { ChevronDownIcon } from 'lucide-react';
import { useState } from 'react';

export default function DropdownMenuChoices() {
  const [sort, setSort] = useState('updated');
  const [archived, setArchived] = useState(false);
  const [density, setDensity] = useState('comfortable');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline">
            View
            <ChevronDownIcon
              data-icon="inline-end"
              strokeWidth={1.5}
              aria-hidden
            />
          </Button>
        }
      />
      <DropdownMenuContent className="w-56">
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="updated">
            Last updated
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem
          checked={archived}
          onCheckedChange={setArchived}
        >
          Show archived
        </DropdownMenuCheckboxItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Density</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
              <DropdownMenuRadioItem value="comfortable">
                Comfortable
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="compact">
                Compact
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | `boolean` |  | DropdownMenu: whether it is open, when the parent keeps it; with onOpenChange. |
| `render` | `ReactElement` |  | DropdownMenuTrigger: the button that opens the menu. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | DropdownMenuContent: which edge of the trigger it lines up with. |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'bottom'` | DropdownMenuContent: the side it opens on. With no room there, it takes the other side. |
| `variant` | `'default' \| 'destructive'` | `'default'` | DropdownMenuItem: destructive is red, for a delete. |
| `onClick` | `(event) => void` |  | DropdownMenuItem: the action. The menu closes after it. |
| `checked` | `boolean` |  | DropdownMenuCheckboxItem: on or off; with onCheckedChange. |
| `value` | `string` |  | DropdownMenuRadioGroup: the chosen item; with onValueChange. Each radio item has its own value. |

## Keyboard

- `Enter`: Opens the menu from the trigger; runs the highlighted item.
- `Arrow Down` + `Arrow Up`: Moves through the items.
- `Arrow Right`: Opens a submenu.
- `Arrow Left`: Closes a submenu.
- `Home` + `End`: Goes to the first or the last item.
- `A–Z`: Finds the next item that starts with the letters typed.
- `Escape`: Closes the menu; focus goes back to the trigger.

## Notes

- It opens in the browser’s top layer, as a popover: no z-index, never clipped by a scrolling parent.
- The Context menu is the same menu, opened where the pointer is.
