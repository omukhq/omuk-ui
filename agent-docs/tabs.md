# Tabs

Views of one thing, one at a time. Arrow keys move between the tabs.

```ts
import { Tabs, TabsContent, TabsList, TabsTrigger, tabsListVariants } from 'omuk-ui/tabs';
```

Source: `src/tabs.tsx`. Page: https://ui.omuk.dev/docs/tabs

## Line tabs

The design system’s tabs: muted labels on a line, the selected one in the text colour over an accent underline. Only the colour changes, so nothing moves.

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'omuk-ui/tabs';

export default function TabsLine() {
  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList variant="line" aria-label="Project">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="deployments">Deployments</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="py-4 text-muted">
        The billing service runs in two regions. The last deploy was two hours
        ago.
      </TabsContent>
      <TabsContent value="deployments" className="py-4 text-muted">
        38 deployments this month. None failed.
      </TabsContent>
      <TabsContent value="settings" className="py-4 text-muted">
        Change the project’s name, its regions and who can deploy it.
      </TabsContent>
    </Tabs>
  );
}
```

## On a track

The default variant puts the tabs on a grey track and raises the selected one. Here the parent keeps the value, and a disabled tab is muted.

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'omuk-ui/tabs';
import { useState } from 'react';

const SNIPPETS: Record<string, string> = {
  bun: 'bun add github:omukhq/omuk-ui',
  npm: 'npm install github:omukhq/omuk-ui',
  pnpm: 'pnpm add github:omukhq/omuk-ui',
};

export default function TabsTrack() {
  const [manager, setManager] = useState<unknown>('bun');
  return (
    <Tabs
      value={manager}
      onValueChange={setManager}
      className="w-full max-w-md"
    >
      <TabsList aria-label="Package manager">
        <TabsTrigger value="bun">Bun</TabsTrigger>
        <TabsTrigger value="npm">npm</TabsTrigger>
        <TabsTrigger value="pnpm">pnpm</TabsTrigger>
        <TabsTrigger value="yarn" disabled>
          Yarn
        </TabsTrigger>
      </TabsList>
      {Object.entries(SNIPPETS).map(([key, command]) => (
        <TabsContent
          key={key}
          value={key}
          className="rounded-lg bg-panel p-4 font-mono text-xs"
        >
          {command}
        </TabsContent>
      ))}
    </Tabs>
  );
}
```

## Props

Tabs is the root; TabsList holds the TabsTrigger tabs; TabsContent is the panel for one tab. Each takes every prop of its element.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `unknown` |  | Tabs: the selected tab’s value, when the parent keeps it. TabsTrigger and TabsContent: the value they stand for, required. |
| `defaultValue` | `unknown` | `0` | Tabs: the first selected tab, when the tabs keep their own value. |
| `onValueChange` | `(value, details) => void` |  | Tabs: called with the new tab’s value. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Tabs: the tabs in a row or in a column. It decides which arrow keys move. |
| `variant` | `'default' \| 'line'` | `'default'` | TabsList: a grey track, or a line with an underline. |
| `activateOnFocus` | `boolean` | `true` | TabsList: the arrow keys select the tab they move to. False only moves the focus. |
| `loopFocus` | `boolean` | `true` | TabsList: from the last tab, the next arrow goes to the first. |
| `disabled` | `boolean` | `false` | TabsTrigger: turns the tab off. The arrow keys still reach it, but do not select it. |
| `keepMounted` | `boolean` | `false` | TabsContent: keeps the panel in the page, hidden, while another tab is selected. |

## Keyboard

- `Tab`: Moves the focus to the selected tab, then into its panel.
- `Arrow Left` + `Arrow Right`: Moves to the tab before or after, and selects it. Up and Down in vertical tabs.
- `Home` + `End`: Goes to the first or the last tab.

## Notes

- Each tab names its panel and each panel its tab, so a screen reader says where the content came from.
- A panel that is not selected is not in the page, unless keepMounted is set: a form in it loses what was typed.
- Tabs switch content. For a setting with a few choices, use Segmented control.
