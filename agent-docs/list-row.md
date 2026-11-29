# List row

A row in a sidebar or a list: an icon, a name, a count, and the current page marked.

```ts
import { ListRow, ListRowMeta } from 'omuk-ui/list-row';
```

Source: `src/list-row.tsx`. Page: https://ui.omuk.dev/docs/list-row

## A sidebar

An icon, a name and a count. The current row takes the selected tint at medium weight, and its icon the text colour. ListRowMeta puts small muted text at the row’s end.

```tsx
import { ArchiveIcon, FileTextIcon, InboxIcon, StarIcon } from 'lucide-react';
import { ListRow, ListRowMeta } from 'omuk-ui/list-row';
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
import { ListRow } from 'omuk-ui/list-row';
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
