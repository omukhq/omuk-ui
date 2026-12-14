# List row

A row in a sidebar or a list: an icon, a name, a count, and the current page marked.

```ts
import { ListRow, ListRowMeta } from '@omuk/ui/list-row';
```

Source: `src/list-row.tsx`. Page: https://ui.omuk.dev/docs/list-row

## A sidebar

An icon, a name and a count. The current row takes the selected tint at medium weight, and its icon the text colour. ListRowMeta puts small muted text at the row’s end.

```tsx
import { ListRow, ListRowMeta } from '@omuk/ui/list-row';
import { ArchiveIcon, FileTextIcon, InboxIcon, StarIcon } from 'lucide-react';
import { useState } from 'react';

const FOLDERS = [
  { id: 'inbox', name: 'Inbox', icon: InboxIcon, count: 12 },
  { id: 'starred', name: 'Starred', icon: StarIcon, count: 3 },
  { id: 'drafts', name: 'Drafts', icon: FileTextIcon, count: 1 },
  { id: 'archive', name: 'Archive', icon: ArchiveIcon, count: 0 },
];

export default function ListRowSidebar() {
  const [current, setCurrent] = useState('inbox');
  return (
    <nav aria-label="Folders" className="flex w-full max-w-56 flex-col gap-0.5">
      {FOLDERS.map((folder) => (
        <ListRow
          key={folder.id}
          current={folder.id === current}
          onClick={() => setCurrent(folder.id)}
        >
          <folder.icon strokeWidth={1.5} aria-hidden />
          {folder.name}
          {folder.count > 0 && (
            <ListRowMeta className="tabular-nums">{folder.count}</ListRowMeta>
          )}
        </ListRow>
      ))}
    </nav>
  );
}
```

## Links in a tree

render draws the row as a link. level steps the content in by 16 for each level, while the fill keeps the row’s full width.

```tsx
import { ListRow } from '@omuk/ui/list-row';
import { useState } from 'react';

const HEADINGS = [
  { id: 'install', text: 'Install', level: 0 },
  { id: 'tokens', text: 'Tokens and fonts', level: 0 },
  { id: 'colours', text: 'Colours', level: 1 },
  { id: 'dark-mode', text: 'Dark mode', level: 2 },
  { id: 'type', text: 'Type', level: 1 },
  { id: 'components', text: 'Components', level: 0 },
];

export default function ListRowOutline() {
  const [current, setCurrent] = useState('colours');
  return (
    <nav aria-label="On this page" className="flex w-full max-w-64 flex-col">
      {HEADINGS.map((heading) => (
        <ListRow
          key={heading.id}
          level={heading.level}
          current={heading.id === current}
          render={<a href={`#${heading.id}`} />}
          onClick={() => setCurrent(heading.id)}
        >
          <span className="truncate">{heading.text}</span>
        </ListRow>
      ))}
    </nav>
  );
}
```

## Select many

useSelection (@omuk/ui/selection) turns the rows into a listbox of many: listProps(name) on the list, optionProps(id) on each row. A click picks one row, Shift + click a range, Ctrl or Cmd + click one more. Space adds or removes the focused row, and Shift with an arrow key grows the range.

```tsx
import { ListRow, ListRowMeta } from '@omuk/ui/list-row';
import { useSelection } from '@omuk/ui/selection';
import { FileTextIcon } from 'lucide-react';

const DOCS = [
  { id: 'plan', title: 'Release plan', changed: '2h' },
  { id: 'notes', title: 'Meeting notes', changed: '1d' },
  { id: 'spec', title: 'Search spec', changed: '3d' },
  { id: 'retro', title: 'Retro, November', changed: '1w' },
  { id: 'faq', title: 'Support FAQ', changed: '2w' },
];

export default function ListRowSelectMany() {
  const selection = useSelection({ items: DOCS.map((doc) => doc.id) });
  return (
    <div className="flex w-full max-w-64 flex-col gap-2">
      <div
        className="flex flex-col gap-0.5"
        {...selection.listProps('Documents')}
      >
        {DOCS.map((doc) => (
          <ListRow key={doc.id} {...selection.optionProps(doc.id)}>
            <FileTextIcon strokeWidth={1.5} aria-hidden />
            {doc.title}
            <ListRowMeta>{doc.changed}</ListRowMeta>
          </ListRow>
        ))}
      </div>
      <p {...selection.statusProps()} className="px-3 text-xs text-muted">
        {selection.count} selected
      </p>
    </div>
  );
}
```

## Props

ListRow takes every prop of a <button>; ListRowMeta every prop of a <span>.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `current` | `boolean` | `false` | ListRow: where you are, such as the open page. Sets aria-current="page" and the selected tint. |
| `level` | `number` | `0` | ListRow: how deep in a tree the row is, from 0 at the top. Steps in up to level 4. |
| `render` | `ReactElement` |  | ListRow: draws the row as this element, such as a link or a router link. Without it, the row is a <button>. |
| `disabled` | `boolean` | `false` | ListRow: turns a button row off. Its text goes muted. |

## Notes

- A row is 32 tall. Put rows in a <nav> with an aria-label when they move between pages.
- Mark one row as current at most. The tint is flat: no shadow and no bar.
- Wrap a long name in a span with truncate, so it ends in an ellipsis and the count stays in view.
