# Button group

Buttons joined into one control, with shared edges, for actions that belong together.

```ts
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
} from '@omuk/ui/button-group';
```

Source: `src/button-group.tsx`. Page: https://ui.omuk.dev/docs/button-group

## Actions that belong together

Outline buttons side by side share their edges: each one after the first moves back by the edge’s width, and only the outer corners stay round.

```tsx
import { Button } from '@omuk/ui/button';
import { ButtonGroup } from '@omuk/ui/button-group';
import { CopyIcon, DownloadIcon, Share2Icon } from 'lucide-react';

export default function ButtonGroupActions() {
  return (
    <ButtonGroup aria-label="Report actions">
      <Button variant="outline">
        <CopyIcon data-icon="inline-start" strokeWidth={1.5} aria-hidden />
        Copy
      </Button>
      <Button variant="outline">
        <DownloadIcon data-icon="inline-start" strokeWidth={1.5} aria-hidden />
        Download
      </Button>
      <Button variant="outline">
        <Share2Icon data-icon="inline-start" strokeWidth={1.5} aria-hidden />
        Share
      </Button>
    </ButtonGroup>
  );
}
```

## A split button

The main action and a menu of the other ways to do it. A separator draws the line between two filled buttons.

```tsx
import { Button } from '@omuk/ui/button';
import { ButtonGroup, ButtonGroupSeparator } from '@omuk/ui/button-group';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@omuk/ui/dropdown-menu';
import { ChevronDownIcon } from 'lucide-react';

export default function ButtonGroupSplit() {
  return (
    <ButtonGroup aria-label="Merge">
      <Button>Merge pull request</Button>
      <ButtonGroupSeparator />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button size="icon" aria-label="More ways to merge">
              <ChevronDownIcon strokeWidth={1.5} aria-hidden />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuItem>Squash and merge</DropdownMenuItem>
          <DropdownMenuItem>Rebase and merge</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  );
}
```

## With text and a field

ButtonGroupText is a fixed part, such as a prefix or a unit. An input in the group takes the width that is left.

```tsx
import { Button } from '@omuk/ui/button';
import { ButtonGroup, ButtonGroupText } from '@omuk/ui/button-group';
import { Input } from '@omuk/ui/input';

export default function ButtonGroupWithText() {
  return (
    <ButtonGroup className="w-full max-w-md">
      <ButtonGroupText>https://</ButtonGroupText>
      <Input aria-label="Website address" placeholder="example.com" />
      <Button variant="outline">Check</Button>
    </ButtonGroup>
  );
}
```

## Props

ButtonGroup is the row; ButtonGroupText and ButtonGroupSeparator are parts that go in it. Each also takes the props of its element.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | ButtonGroup: side by side, or stacked with shared top and bottom edges. ButtonGroupSeparator takes it too, with vertical as its default: a vertical line splits a horizontal group. |
| `aria-label` | `string` |  | ButtonGroup: names the group (it has role="group"), so a screen reader says what the buttons are for. |
| `render` | `ReactElement` |  | ButtonGroupText: draws the text as this element, for example a <label> for the field next to it. |

## Notes

- Each button keeps its own Tab stop and keys: the group only joins their edges.
- Put groups inside a group to space them apart: a group of groups gets a gap of 8 between them.
- For one choice out of a few, use Segmented control instead: it is one Tab stop, and the arrow keys pick.
