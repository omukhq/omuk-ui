# Separator

A line between groups of content, across or down.

```ts
import { Separator } from '@omuk/ui/separator';
```

Source: `src/separator.tsx`. Page: https://ui.omuk.dev/docs/separator

## Across

A 1-wide line in the border colour, the full width of its box, between two groups.

```tsx
import { Separator } from '@omuk/ui/separator';

export default function SeparatorHorizontal() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold text-foreground">Omuk UI</h3>
        <p className="text-sm text-muted">
          Forms, menus, tables and dates for React, in light and dark mode.
        </p>
      </div>
      <Separator />
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold text-foreground">License</h3>
        <p className="text-sm text-muted">MIT. Use it in any project.</p>
      </div>
    </div>
  );
}
```

## Down

A vertical separator stretches to the height of its row. Give the row a height, or let its tallest item set one.

```tsx
import { Separator } from '@omuk/ui/separator';

export default function SeparatorVertical() {
  return (
    <div className="flex h-5 items-center gap-3 text-sm text-muted">
      <span>Updated 4 min. ago</span>
      <Separator orientation="vertical" />
      <span>12 secrets</span>
      <Separator orientation="vertical" />
      <span>Production</span>
    </div>
  );
}
```

## Props

And every prop of a <div>.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Across or down. Sets aria-orientation and data-orientation. |
| `render` | `ReactElement` |  | Draws the line as this element, such as an <hr>, with the separator’s props merged in. |

## Notes

- It has role="separator", so a screen reader knows that one group ends and the next begins.
- Space the groups with the gap of their container: the line has no margin of its own.
- Use a line only where a gap alone does not split the groups. Too many lines make a page look busy.
