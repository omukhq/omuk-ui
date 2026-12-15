# Omuk UI, for agents

React 19 components and design tokens for Tailwind CSS 4, built on native HTML. Version 1.0.0-alpha.45.
One file below for each component: its import, examples, props, keys and notes.

## Set up

Install the package (`bun add @omuk/ui@1.0.0-alpha.45`), or copy components into the app with `npx @omuk/cli add <name>`
([The omuk command](cli.md)).
Load the tokens and fonts in the main stylesheet:

```css
@import "tailwindcss";
@import "../node_modules/@omuk/ui/src/design/theme.css";
@import "../node_modules/@omuk/ui/src/design/fonts.css";
@source "../node_modules/@omuk/ui/src";
```

## Rules

- Import each component from its own path: `import { Button } from '@omuk/ui/button'`. There is no index file.
  Components copied with `omuk add` import from the app's folder instead (for example `@/components/ui/button`).
- Style with the token classes below and Tailwind's spacing and size scale (`gap-2`, `p-4`, `max-w-md`). Write no
  hex, RGB, pixel or font-name value, and no arbitrary value (`[…]`) without a token in it.
- A component is controlled with `value` and `onValueChange` (`checked`, `open`), or keeps its own state with
  `defaultValue`. Each change callback gets the details as its second argument (`@omuk/ui/change`): `reason`,
  `event`, `source` (`user`, `code` or `agent`) and `cancel()`, which keeps the old value.
- To select many rows or list items, use `useSelection` (`@omuk/ui/selection`), not your own click handlers.
- To check a part you built for the keyboard and a screen reader, use `checkA11y` and `checkKeys` (`@omuk/ui/a11y`)
  in its tests.
- To drive a page yourself, ask for the agent bridge (`@omuk/ui/agent`): `snapshot()` lists the controls, and
  `act()` runs actions on them by name, with no screenshots.
- A `Button` is `type="button"` unless you set `type="submit"`.
- In a form, put each control in a `Field` with a `FieldLabel` (`@omuk/ui/field`).
- A modal or a confirmation goes through `usePrompt` (`@omuk/ui/prompt`), not Dialog in a feature.

## Tokens

The classes take these names: `bg-<colour>`, `text-<colour>`, `border-<colour>`, `text-<size>`,
`rounded-<radius>`, `shadow-<shadow>`, `font-<font>`. Light and dark mode use the same classes.

- Colours: `accent`, `border`, `control`, `danger`, `danger-hover`, `danger-ring`, `danger-soft`, `danger-tint`, `danger-tint-hover`, `foreground`, `found`, `hover`, `info`, `info-soft`, `mark`, `muted`, `on-accent`, `on-danger-soft`, `on-info-soft`, `on-primary`, `on-success-soft`, `on-warning-soft`, `outline`, `page`, `panel`, `primary`, `primary-hover`, `raised`, `scrim`, `selected`, `success`, `success-soft`, `warning`, `warning-soft`
- Text sizes: `2xl`, `2xs`, `3xl`, `4xl`, `5xl`, `6xl`, `7xl`, `8xl`, `9xl`, `lg`, `sm`, `xl`, `xs`
- Radii: Tailwind's scale, `sm` 4, `md` 6, `lg` 8, `xl` 12. The outer corner is one size rounder than the inner one.
- Shadows: `lg`, `sm`
- Fonts: `mono`, `readable`, `sans`, `serif`

## Components

### Actions

- [Button](button.md): A button in six variants and four sizes. While it loads, it keeps its size: the label stays in the layout, hidden, under a spinner. `import { Button } from '@omuk/ui/button';`
- [Button group](button-group.md): Buttons joined into one control, with shared edges, for actions that belong together. `import { ButtonGroup } from '@omuk/ui/button-group';`
- [Segmented control](segmented.md): One choice out of a few, side by side: a view, a period, a theme. `import { Segmented, SegmentedItem } from '@omuk/ui/segmented';`
- [Chip](chip.md): A small removable token: a filter that is on, an email in a list of invites. `import { Chip } from '@omuk/ui/chip';`

### Forms

- [Field](field.md): A label, a control, a hint and an error, in one layout with the right spacing, across or stacked. `import { Field, FieldDescription, FieldError, FieldLabel } from '@omuk/ui/field';`
- [Input](input.md): A text field, 32 tall, with one edge, one focus ring and a red edge when it is invalid. `import { Input } from '@omuk/ui/input';`
- [Input group](input-group.md): A field with parts inside it: an icon, a prefix, a button that shows a password or clears the text. `import { InputGroup, InputGroupAddon, InputGroupInput } from '@omuk/ui/input-group';`
- [Textarea](textarea.md): A text field for several lines. It grows with its text, down and never sideways. `import { Textarea } from '@omuk/ui/textarea';`
- [Select](select.md): One value from a list. It opens over its trigger, finds an option as you type, and works from the keyboard alone. `import { Select } from '@omuk/ui/select';`
- [Combobox](combobox.md): A field that filters a list as you type: for a long list, where a select would need scrolling. `import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from '@omuk/ui/combobox';`
- [Checkbox](checkbox.md): On or off, or partly on for a group. The whole row with its label is the target. `import { Checkbox } from '@omuk/ui/checkbox';`
- [Checkbox group](checkbox-group.md): Several checkboxes with one value, the list of the checked ones, and a box that checks them all. `import { CheckboxGroup } from '@omuk/ui/checkbox-group';`
- [Radio group](radio-group.md): One choice out of a few, each with room for a description. Arrow keys move the choice. `import { RadioGroup, RadioGroupItem } from '@omuk/ui/radio-group';`
- [Switch](switch.md): A setting that takes effect at once: on or off, with no Save button. `import { Switch } from '@omuk/ui/switch';`
- [One-time code](input-otp.md): Boxes for a one-time code from an app or a text message, with paste and autofill. `import { InputOTP, InputOTPGroup, InputOTPSlot } from '@omuk/ui/input-otp';`
- [Label](label.md): The name of a field, linked to it, in the form’s type. `import { Label } from '@omuk/ui/label';`

### Overlays

- [Command menu](command.md): A search field over a list of commands, for ⌘K: type to narrow it, the arrow keys to move, Enter to run. `import { Command, CommandDialog } from '@omuk/ui/command';`
- [Prompt](prompt.md): Alerts, dialogs and drawers opened from code. `open` gives the answer as a promise, and an alert stays open while its action runs. `import { PromptProvider, usePrompt } from '@omuk/ui/prompt';`
- [Dialog](dialog.md): A window over the page, built on the browser’s own <dialog>. Focus stays inside until it closes. `import { Dialog } from '@omuk/ui/dialog';`
- [Alert dialog](alert-dialog.md): A question that stops the work until it is answered: a delete, a discard. Focus starts on the safe answer. `import { AlertDialog } from '@omuk/ui/alert-dialog';`
- [Drawer](drawer.md): A panel from an edge of the window. A swipe closes it on a phone. `import { Drawer } from '@omuk/ui/drawer';`
- [Popover](popover.md): A small panel beside its button, in the browser’s top layer. It turns to the side with room. `import { Popover } from '@omuk/ui/popover';`
- [Tooltip](tooltip.md): A short name for a control with no text, shown on hover and on keyboard focus. `import { Tooltip } from '@omuk/ui/tooltip';`
- [Dropdown menu](dropdown-menu.md): A list of actions from a button: with icons, shortcuts, checked items and submenus, and typing to find. `import { DropdownMenu } from '@omuk/ui/dropdown-menu';`
- [Context menu](context-menu.md): The same menu, opened where the pointer is: a right-click, a long press, or Shift+F10. `import { ContextMenu } from '@omuk/ui/context-menu';`

### Dates

- [Date picker](date-picker.md): One field for a day, a day and a time, a range or a time. The parts are typed in the language’s order; a calendar opens from the field. `import { DatePicker } from '@omuk/ui/date-picker';`
- [Calendar](calendar.md): A month grid to pick a day or a range, with the keyboard or the pointer. `import { Calendar } from '@omuk/ui/calendar';`

### Feedback

- [Toast](toast.md): A short message at the bottom of the window. Up to three in a stack; an error stays until it is closed. `import { Toaster, toast } from '@omuk/ui/sonner';`
- [Spinner](spinner.md): Work in progress, in a known place: a button, a save state, a block. `import { Spinner } from '@omuk/ui/spinner';`
- [Loading bar](loading-bar.md): A thin bar at the window’s top while a click waits: a link to a page, a menu item, a key. `import { LoadingBar, whileBusy } from '@omuk/ui/loading-bar';`
- [Skeleton](skeleton.md): The shape of the content while it loads, so the page does not move when it comes. `import { Skeleton } from '@omuk/ui/skeleton';`
- [Status](status.md): A word and a dot in one colour: live, check this, failed. `import { Status } from '@omuk/ui/status';`

### Data

- [Table](table.md): Rows and columns with the right edges, heights and number alignment. `import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@omuk/ui/table';`
- [Pagination](pagination.md): Previous, next and the pages around the current one, as links. `import { Pagination, PaginationContent, PaginationItem, PaginationLink } from '@omuk/ui/pagination';`
- [List row](list-row.md): A row in a sidebar or a list: an icon, a name, a count, and the current page marked. `import { ListRow, ListRowMeta } from '@omuk/ui/list-row';`
- [Sortable list](sortable.md): A short list that the person puts in order, by dragging a handle or with the arrow keys. `import { Sortable, SortableHandle, SortableItem } from '@omuk/ui/sortable';`
- [Badge](badge.md): A short label on a row or a title: a type, a plan, a count. `import { Badge } from '@omuk/ui/badge';`
- [Avatar](avatar.md): A person, an app or a team as a picture or initials, alone or in a stack. `import { Avatar, AvatarCount, AvatarStack } from '@omuk/ui/avatar';`

### Layout

- [Card](card.md): A raised surface with a header, content and a footer: settings groups, dashboard tiles. `import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@omuk/ui/card';`
- [Tabs](tabs.md): Views of one thing, one at a time. Arrow keys move between the tabs. `import { Tabs, TabsContent, TabsList, TabsTrigger } from '@omuk/ui/tabs';`
- [Separator](separator.md): A line between groups of content, across or down. `import { Separator } from '@omuk/ui/separator';`
