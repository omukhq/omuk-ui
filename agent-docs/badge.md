# Badge

A short label on a row or a title: a type, a plan, a count.

```ts
import { Badge, badgeVariants } from '@omuk/ui/badge';
```

Source: `src/badge.tsx`. Page: https://ui.omuk.dev/docs/badge

## Variants

Most badges are neutral: the hover fill and muted text. Plan is the one with colour, for a paid feature. Destructive puts the text in the danger colour.

```tsx
import { Badge } from '@omuk/ui/badge';

export default function BadgeVariants() {
  return (
    <>
      <Badge>Draft</Badge>
      <Badge variant="plan">Pro</Badge>
      <Badge variant="destructive">Failed</Badge>
      <Badge variant="outline">Read only</Badge>
      <Badge variant="ghost">Archived</Badge>
      <Badge variant="link" render={<a href="#changelog" />}>
        New in 1.2
      </Badge>
    </>
  );
}
```

## On a title and a row

A badge sits beside what it labels: a plan on a heading, a type or a count at the end of a row. An icon in it takes the small size.

```tsx
import { Badge } from '@omuk/ui/badge';
import { LockIcon } from 'lucide-react';

export default function BadgeInContext() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex items-center gap-2">
        <h3 className="text-base font-semibold text-foreground">
          Custom domains
        </h3>
        <Badge variant="plan">Pro</Badge>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-foreground">Production keys</span>
        <Badge>
          <LockIcon strokeWidth={1.5} aria-hidden />
          Secret
        </Badge>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-foreground">Open issues</span>
        <Badge className="tabular-nums">24</Badge>
      </div>
    </div>
  );
}
```

## Props

And every prop of a <span>.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `variant` | `'default' \| 'secondary' \| 'plan' \| 'destructive' \| 'outline' \| 'ghost' \| 'link'` | `'default'` | The look. secondary is the same as default; both are neutral. |
| `render` | `ReactElement` |  | Draws the badge as this element, such as a link, with the badge’s look. |

## Notes

- A badge is 20 tall and one line. Keep the text to a word or two, in sentence case.
- A badge is not a button. For something the person removes, use Chip; for a state that changes, such as live or failed, use Status.
- Do not let colour carry the meaning alone: the text must say it too.
