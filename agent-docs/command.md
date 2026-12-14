# Command menu

A search field over a list of commands, for ⌘K: type to narrow it, the arrow keys to move, Enter to run.

```ts
import { Command, CommandDialog } from '@omuk/ui/command';
```

Source: `src/command.tsx`. Page: https://ui.omuk.dev/docs/command

## In a dialog

CommandDialog is the menu for ⌘K. Bind the key in your app and pass open. A chosen command closes the dialog, then runs. Groups keep the order of their first command; type “api” to find Access tokens by a keyword.

```tsx
import { Button } from '@omuk/ui/button';
import { CommandDialog, type CommandItem } from '@omuk/ui/command';
import { FolderIcon, KeyRoundIcon, MoonIcon, SunIcon } from 'lucide-react';
import { useState } from 'react';

export default function CommandDialogExample() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('nothing yet');

  const commands: CommandItem[] = [
    {
      id: 'projects',
      label: 'Projects',
      group: 'Pages',
      icon: <FolderIcon strokeWidth={1.5} aria-hidden />,
      onSelect: () => setLast('Projects'),
    },
    {
      id: 'tokens',
      label: 'Access tokens',
      group: 'Pages',
      keywords: ['api', 'cli'],
      icon: <KeyRoundIcon strokeWidth={1.5} aria-hidden />,
      onSelect: () => setLast('Access tokens'),
    },
    {
      id: 'light',
      label: 'Light theme',
      group: 'Actions',
      icon: <SunIcon strokeWidth={1.5} aria-hidden />,
      shortcut: '⇧⌘L',
      onSelect: () => setLast('Light theme'),
    },
    {
      id: 'dark',
      label: 'Dark theme',
      group: 'Actions',
      icon: <MoonIcon strokeWidth={1.5} aria-hidden />,
      shortcut: '⇧⌘D',
      onSelect: () => setLast('Dark theme'),
    },
  ];

  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open the command menu
      </Button>
      <p className="text-sm text-muted">Last command: {last}</p>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        placeholder="Search or run a command"
        items={commands}
      />
    </div>
  );
}
```

## On the page

Command is the same menu without the dialog, on any surface. A disabled command shows, but the keys skip it.

```tsx
import { Command, type CommandItem } from '@omuk/ui/command';
import { useState } from 'react';

const FRUITS = ['Apple', 'Banana', 'Cherry', 'Mango', 'Orange', 'Pear'];

export default function CommandInline() {
  const [picked, setPicked] = useState('nothing yet');
  const items: CommandItem[] = FRUITS.map((fruit) => ({
    id: fruit.toLowerCase(),
    label: fruit,
    disabled: fruit === 'Cherry',
    onSelect: () => setPicked(fruit),
  }));
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Command
        items={items}
        placeholder="Find a fruit"
        className="rounded-xl inset-ring inset-ring-border"
      />
      <p className="text-sm text-muted">Picked: {picked}</p>
    </div>
  );
}
```

## Props

Command takes every prop of a <div> as well. CommandDialog takes all of Command’s but onDone and autoFocus, and these.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `CommandItem[]` |  | The commands: { id, label, onSelect } and, if you like, group, description, keywords, icon, shortcut, disabled. |
| `placeholder` | `string` | `'Search'` | The field’s placeholder, and its name and the list’s for a screen reader. |
| `empty` | `(query: string) => ReactNode` | `“Nothing matches …”` | What shows when no command matches. |
| `onDone` | `() => void` |  | Command only. Runs after a command is chosen, before its onSelect. |
| `autoFocus` | `boolean` | `false` | Command only. Focuses the field as it mounts. CommandDialog always does. |
| `open` | `boolean` |  | CommandDialog only. Whether the dialog is open. |
| `onOpenChange` | `(open: boolean) => void` |  | CommandDialog only. Escape, a click outside and a chosen command call it with false. |
| `title` | `string` | `'Command menu'` | CommandDialog only. The dialog’s name for a screen reader; it does not show. |

## Keyboard

- `Down`: Moves to the next command; from the last, to the first.
- `Up`: Moves to the previous command; from the first, to the last.
- `Ctrl` + `Home`: Moves to the first command.
- `Ctrl` + `End`: Moves to the last command.
- `Enter`: Runs the highlighted command.
- `Escape`: Closes the dialog.

## Notes

- The focus stays in the field, so typing never stops. The list follows with aria-activedescendant, as a WAI-ARIA combobox does.
- The search reads the label first: its start, then the start of a word in it, then anywhere. A keyword or the description matches after. Better matches come first inside each group.
- A shortcut only shows at the end of the row. Bind the key yourself.
- Each time the dialog opens, the field is empty and the first command is highlighted.
