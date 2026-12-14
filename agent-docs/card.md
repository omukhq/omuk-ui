# Card

A raised surface with a header, content and a footer: settings groups, dashboard tiles.

```ts
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@omuk/ui/card';
```

Source: `src/card.tsx`. Page: https://ui.omuk.dev/docs/card

## A header, content and a footer

A settings group: the title and what it changes, the field, and the actions. A footer with border-t keeps a gap to its line.

```tsx
import { Button } from '@omuk/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@omuk/ui/card';
import { Input } from '@omuk/ui/input';
import { Label } from '@omuk/ui/label';
import { useId, useState } from 'react';

export default function CardSettings() {
  const id = useId();
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setSaving(false);
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Workspace name</CardTitle>
        <CardDescription>
          People see it in invites and at the top of the sidebar.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        <Label htmlFor={id}>Name</Label>
        <Input id={id} defaultValue="Northwind" />
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t">
        <Button variant="ghost">Cancel</Button>
        <Button isLoading={saving} loadingLabel="Saving" onClick={save}>
          Save
        </Button>
      </CardFooter>
    </Card>
  );
}
```

## Dashboard tiles

CardAction puts something small at the header’s right end: a period, a menu button. The value is large, with tabular digits; the change says in words what it is compared with.

```tsx
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@omuk/ui/card';
import { TrendingDownIcon, TrendingUpIcon } from 'lucide-react';

const STATS = [
  { label: 'Visitors', value: '12,480', change: 8, period: 'last week' },
  { label: 'Sign-ups', value: '342', change: 12, period: 'last week' },
  { label: 'Refunds', value: '7', change: -3, period: 'last week' },
];

export default function CardStats() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-3">
      {STATS.map((stat) => (
        <Card key={stat.label}>
          <CardHeader>
            <CardTitle className="font-normal text-muted">
              {stat.label}
            </CardTitle>
            <CardAction>This week</CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <span className="text-2xl font-semibold tabular-nums">
              {stat.value}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted">
              {stat.change >= 0 ? (
                <TrendingUpIcon
                  strokeWidth={1.5}
                  className="size-4"
                  aria-hidden
                />
              ) : (
                <TrendingDownIcon
                  strokeWidth={1.5}
                  className="size-4"
                  aria-hidden
                />
              )}
              {stat.change >= 0 ? 'Up' : 'Down'} {Math.abs(stat.change)}% from{' '}
              {stat.period}
            </span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
```

## Props

Card holds CardHeader (with CardTitle, CardDescription and CardAction), CardContent and CardFooter. Each takes every prop of a <div>.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `size` | `'sm' \| 'md'` | `'md'` | Card: the padding and the gap between the parts, 16 or 12. |
| `className` | `string` |  | CardHeader and CardFooter: border-b on the header or border-t on the footer draws a line, with a gap to the next part. |

## Notes

- The card pads itself, so its parts have no padding of their own. Do not add padding to CardContent.
- A card is raised: it reads on the page and on the panel colour, in light and dark mode.
- CardTitle is a <div>. When a card heads a part of the page, put a heading inside it, such as an <h2>, so a screen reader can jump to it.
