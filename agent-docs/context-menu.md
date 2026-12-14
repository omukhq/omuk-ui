# Context menu

The same menu, opened where the pointer is: a right-click, a long press, or Shift+F10.

```ts
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@omuk/ui/context-menu';
```

Source: `src/context-menu.tsx`. Page: https://ui.omuk.dev/docs/context-menu

## Actions on a row

ContextMenuTrigger is the area that answers a right-click. The menu opens at the pointer, or under the focused area from the keyboard. A destructive item comes last, after a separator.

```tsx
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from '@omuk/ui/context-menu';
import { CopyIcon, FileTextIcon, PencilIcon, Trash2Icon } from 'lucide-react';

export default function ContextMenuActions() {
  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        className="flex w-full max-w-sm items-center gap-3 rounded-lg p-3 inset-ring inset-ring-border outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-outline"
      >
        <FileTextIcon
          strokeWidth={1.5}
          className="size-5 text-muted"
          aria-hidden
        />
        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-medium text-foreground">
            .env.production
          </span>
          <span className="text-xs text-muted">
            Right-click, long press, or focus and press Shift+F10
          </span>
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuItem>
          <PencilIcon strokeWidth={1.5} aria-hidden />
          Rename
          <ContextMenuShortcut>R</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>
          <CopyIcon strokeWidth={1.5} aria-hidden />
          Duplicate
          <ContextMenuShortcut>⌘D</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Trash2Icon strokeWidth={1.5} aria-hidden />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
```

## Choices and a submenu

The same parts as the Dropdown menu: radio items pick one value, a checkbox item turns a setting on or off, and a submenu opens to the side.

```tsx
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@omuk/ui/context-menu';
import { useState } from 'react';

export default function ContextMenuChoices() {
  const [sort, setSort] = useState('name');
  const [hidden, setHidden] = useState(false);
  const [size, setSize] = useState('medium');

  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        className="flex h-40 w-full max-w-sm items-center justify-center rounded-lg border border-dashed text-sm text-muted outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-outline"
      >
        Right-click in this folder
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuLabel>Sort by</ContextMenuLabel>
        <ContextMenuRadioGroup value={sort} onValueChange={setSort}>
          <ContextMenuRadioItem value="name">Name</ContextMenuRadioItem>
          <ContextMenuRadioItem value="updated">
            Last updated
          </ContextMenuRadioItem>
        </ContextMenuRadioGroup>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem checked={hidden} onCheckedChange={setHidden}>
          Show hidden files
        </ContextMenuCheckboxItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Icon size</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuRadioGroup value={size} onValueChange={setSize}>
              <ContextMenuRadioItem value="small">Small</ContextMenuRadioItem>
              <ContextMenuRadioItem value="medium">Medium</ContextMenuRadioItem>
              <ContextMenuRadioItem value="large">Large</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
}
```

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | `boolean` |  | ContextMenu: whether it is open, when the parent keeps it; with onOpenChange. |
| `render` | `ReactElement` |  | ContextMenuTrigger: the element to draw in place of its div. |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'right'` | ContextMenuContent: the side of the pointer it opens on. With no room there, it takes the other side. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | ContextMenuContent: how it lines up with the pointer. |
| `variant` | `'default' \| 'destructive'` | `'default'` | ContextMenuItem: destructive is red, for a delete. |
| `disabled` | `boolean` | `false` | ContextMenuItem: it stays in the list and in the arrow keys’ path, but does nothing. |
| `inset` | `boolean` | `false` | ContextMenuItem, ContextMenuLabel, ContextMenuSubTrigger: lines the text up with items that have an icon. |
| `checked` | `boolean` |  | ContextMenuCheckboxItem: on or off; with onCheckedChange. |
| `value` | `string` |  | ContextMenuRadioGroup: the chosen item; with onValueChange. Each radio item has its own value. |

## Keyboard

- `Shift` + `F10`: Opens the menu under the focused area. The menu key does the same.
- `Arrow Down` + `Arrow Up`: Moves through the items.
- `Arrow Right`: Opens a submenu.
- `Arrow Left`: Closes a submenu.
- `Home` + `End`: Goes to the first or the last item.
- `A–Z`: Finds the next item that starts with the letters typed.
- `Enter`: Runs the highlighted item.
- `Escape`: Closes the menu.

## Notes

- On a touch screen, a press of half a second opens it. A finger that moves first scrolls instead.
- A right-click is hard to find: put every action in the menu somewhere else too, as a button or a Dropdown menu.
- Give the trigger tabIndex={0} so a keyboard can reach it and open the menu.
