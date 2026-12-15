# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). The versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Until `1.0.0`, any alpha can break the API.

## [Unreleased]

## [1.0.0-alpha.45] - 2026-12-15

### Changed

- Each release is published under the npm `latest` dist-tag, not `alpha`: `npm install @omuk/ui` and
  `npx @omuk/cli` get the newest version. The `alpha` tag stays on 1.0.0-alpha.44.

## [1.0.0-alpha.44] - 2026-12-14

### Added

- `ListRow` takes `isLoading` and `loadingLabel`, as `Button` does: the row's leading icon turns into a spinner in
  the same place, the label stays, the row keeps its size, and a click does nothing until it ends (`aria-busy`,
  `data-loading`). For a row whose click waits and which stays on screen.

## [1.0.0-alpha.43] - 2026-12-14

### Added

- The `omuk` command is on npm on its own as `@omuk/cli`, at the kit's version: `npx @omuk/cli add button` (or
  `init`, `list`). It still ships inside `@omuk/ui`, so `npx omuk …` works in an app that has the package.
  `@omukhq/cli` gets no new versions. Its npm page has its own README and license.
- Docs: a page for the omuk command (`/docs/cli`, first in the sidebar, under Get started): `init`, `add`, `list`,
  updates, and `omuk.json`. The agent docs have it too (`cli.md`, linked from `llms.txt`).

### Fixed

- Site, Install: the `omuk` command lines lost the space after the package name in alpha.42
  (`npx @omuk/uiinit`). They are now `npx @omuk/cli init`, `add` and `list`.

## [1.0.0-alpha.42] - 2026-12-14

### Changed (breaking)

- The npm package is `@omuk/ui`. `omuk-ui` gets no new versions. Imports are `@omuk/ui/…` (`@omuk/ui/button`), and
  CSS paths are `node_modules/@omuk/ui/…`. To update: install `@omuk/ui` at this version and replace `omuk-ui/` with
  `@omuk/ui/` in imports and CSS paths. To keep the `omuk-ui/…` imports, use an alias:
  `"omuk-ui": "npm:@omuk/ui@<version>"` (`scripts/update-apps.ts` writes it). Run the CLI as `npx @omuk/ui …`, or
  `npx omuk …` in an app that has the package. The code is the same as alpha.41.

## [1.0.0-alpha.41] - 2026-12-14

### Fixed

- Dialog: a long title no longer runs under the close button. With the close button shown, the dialog's header
  keeps 32 clear on its right, so the title wraps before the button.

## [1.0.0-alpha.40] - 2026-12-13

### Fixed

- Tooltip: it opens again on hover and keyboard focus. It read its trigger from the native event's
  `currentTarget`, which is React's root (the document, in a Next.js app) or null after the hover wait, and threw
  `trigger?.getAttribute is not a function`. It now asks its own trigger element.

## [1.0.0-alpha.39] - 2026-12-13

### Added

- Loading bar (`omuk-ui/loading-bar`): a thin bar at the window's top while a click waits (a link to a page, a menu
  item, a key). `whileBusy(promise)` shows it until the promise settles; `<LoadingBar />` draws it, one in each
  layout. It creeps on as nextjs-toploader's does, then fills and fades; a wait under 150 ms shows nothing. Its CSS
  is the `loading-bar` utility in `theme.css`. From Markpad, where links, menus and commands use it.

## [1.0.0-alpha.38] - 2026-12-12

### Changed

- A dialog is a little wider by default: `max-w-lg` (32rem), not `max-w-md` (28rem). A form in it had room for
  little more than its fields. A `className` with its own `max-w-*` still sets the width.

## [1.0.0-alpha.37] - 2026-12-12

### Added

- `preloadPrompts()` (`omuk-ui/prompt`): loads the prompts' dialog and drawer code before a prompt opens. Load it
  with a prompt's content in a click, so the click's loader covers both and the prompt shows as soon as it opens.
  Before, the first prompt of a page waited for that code after the app's loader had stopped.

## [1.0.0-alpha.36] - 2026-12-11

### Changed

- Releases publish from GitHub with npm Trusted Publishing and a provenance statement. `bun run release <version>`
  makes the release commit and its tag; the tag starts the publish. Version 1.0.0-alpha.35 was tagged but never
  published to npm: this version holds its Avatar fix.

## [1.0.0-alpha.35] - 2026-12-12

### Fixed

- Avatar: the picture loads with no referrer (`referrerPolicy="no-referrer"`). Google refused a profile picture
  (`lh3.googleusercontent.com`) that came with the page's address, so the avatar showed a broken image.

## [1.0.0-alpha.34] - 2026-12-01

### Added

- `omuk-ui/change`: one shape for the details that every change callback gets (`reason`, `event`, `source`,
  `cancel()`, `isCanceled`). `source` is `user` (a change with an event), `code` (no event) or `agent`.
  `withSource('agent', () => …)` marks the changes made inside the call.
- Change details as the second argument of `onValueChange` in RadioGroup, CheckboxGroup, Segmented and Sortable,
  and of DatePicker's `onOpenChange`. Sortable's reasons are `drag`, `arrow-key` and `escape-key`.
- Docs for AI agents in the package: `agent-docs/index.md` and one file for each component, with its import,
  examples, props, keys and notes. The site serves them at `/agent-docs/` and the index at `/llms.txt`.
  `omuk init` prints a line for the app's `AGENTS.md`.
- `omuk-ui/selection`: `useSelection` selects many items as a file manager does. Click picks one, Shift + click a
  range, Ctrl/Cmd + click one more, Shift + an arrow key grows the range, Ctrl/Cmd + A selects all. It gives props
  for a table (a checkbox in each row, one in the head) and for a list (a listbox of ListRows), and a live region
  for the count. `onValueChange` gets change details and can be cancelled.
- ListRow: a selected option (`aria-selected`) takes the selected tint.
- `omuk-ui/a11y`: `checkA11y` and `checkKeys`, the checks for the keyboard and the screen reader that the kit runs on
  each component (names, references, states, Tab stops, popups, errors, arrow keys). Use them on your own parts.
- `omuk-ui/agent`: `createAgent` lets an AI agent read the page's controls (`snapshot`) and act on them (`act`), with
  an `allow` rule for the app and `undo` for the agent's changes. Each change has `source: 'agent'`. It reads the
  page as a screen reader does, so no component carries code for it.
- `exposeAgent` (`omuk-ui/agent`): gives the agent bridge to the browser's own agent through WebMCP
  (`document.modelContext`). Where the browser has no WebMCP, it does nothing.
- TabsContent `hiddenUntilFound`: the browser's Find in page searches the panels that are not selected, and a match
  selects its tab (`hidden="until-found"` and `beforematch`). Safari does not support it yet: there the panels stay
  hidden as before.

### Changed

- `cancel()` now works in every change callback: Tabs, Switch, Checkbox, the menu's checkbox and radio items,
  RadioGroup, CheckboxGroup, Segmented, Sortable and Combobox's `onInputValueChange`. A cancelled change keeps an
  uncontrolled component's value.
- Each component's details type is now `ChangeDetails` from `omuk-ui/change`. Select and Combobox still export it.
- Menu, Select, Tabs, Radio group, Segmented, Combobox and Command share one keyboard code (`src/keys.ts`): the
  arrow keys, Home and End, and type to find. The keys work as before, with two small changes:
  - Tabs with `loopFocus={false}`: an arrow at the end stays on the tab and no longer scrolls the page.
  - Select's open list: type to find takes a space after a letter ("new y"), as the menu does.

### Fixed

- Combobox: the list has a name for a screen reader, the name of its field.
- Input: its docs said 36 tall; it is 32. Button's docs list `type` (default `'button'`).

## [1.0.0-alpha.33] - 2026-11-28

### Changed

- Segmented: the segments have the height (sm `h-5`, md `h-6`, lg `h-7`); the track has none and only wraps
  them in `p-1`. The control stays 28, 32 and 36 px high. A `className` with a height on `<Segmented>` now sets
  nothing useful: set the size instead.

### Fixed

- Segmented, `size="sm"`: the track's padding is `p-1`, as the other sizes (was `p-0.5`). In dark mode the
  chosen fill's shadow covered the 2 px under it, so the track showed above the fill and not below.

## [1.0.0-alpha.32] - 2026-11-26

### Changed (breaking)

- The `omuk` command comes with the `omuk-ui` package; there is no separate CLI package. npm refused the name
  `omuk` as too similar to another package. To update: run `npx omuk-ui add button` (or `init`, `list`). In a project
  with `omuk-ui` installed, `npx omuk add button` works too.

## [1.0.0-alpha.31] - 2026-11-26

### Changed (breaking)

- The npm package is `omuk-ui`, and the CLI is `omuk`. `@omukhq/ui` and `@omukhq/cli` (alpha.30 only) are gone.
  Imports are `omuk-ui/…` (`omuk-ui/button`), and CSS paths are `node_modules/omuk-ui/…`. To update: install
  `omuk-ui@1.0.0-alpha.31` and replace `@omuk/ui/` with `omuk-ui/` in imports and CSS paths. An app already on
  `@omuk/ui/…` can keep its imports with an alias: `"@omuk/ui": "npm:omuk-ui@1.0.0-alpha.31"`. Run the CLI as
  `npx omuk …`. The code is the same as alpha.30.

## [1.0.0-alpha.30] - 2026-11-26

### Fixed

- `DatePicker` with `presets`: the preset that is the current range shows as chosen (`aria-pressed`, the selected
  fill), so "Last 7 days" stays marked when the range is the last 7 days. Before, no preset showed as chosen.

## [1.0.0-alpha.29] - 2026-11-26

### Added

- Every exported component that runs in the browser (hooks, context, event handlers) starts with `'use client'`, so
  a Next.js server component can import it. Components without them (`Card`, `Label`, `Skeleton`, `Spinner`,
  `Status`, `Avatar`, `Pagination`) stay server components. Vite ignores the line. A test checks each file.

### Documentation

- An app that sets a colour role (`--color-primary`, …) must set it on `:root, [data-theme]`, as the kit does, not
  in Tailwind's `@theme`. Since alpha.28 the kit sets its roles after `@theme`, so a role set there loses to the
  kit's in both modes. Write the value as `light-dark(<light>, <dark>)` when it differs between the modes.

## [1.0.0-alpha.28] - 2026-11-26

### Changed (breaking)

- Without `data-theme`, the page follows the system's light or dark setting. Before, it was always light. To keep
  it light, set `data-theme="light"` on `<html>`.
- Text sizes are in rem (`text-sm` is `0.875rem`), so they follow the reader's browser font size. At the default
  16px they are the same as before.
- `Card` is an `<article>` and `CardTitle` an `<h3>` (new prop `level`, 2 to 6). A ref on them is an `HTMLElement`
  and an `HTMLHeadingElement` now. To update: change a ref's type from `HTMLDivElement`, and set `level` where the
  card's title is not a third-level heading.
- `ListRow current={true}` sets `aria-current="true"`, not `"page"`. Pass `current="page"` for a link to the open
  page.
- `Textarea` and `InputGroupTextarea` grow up to 320 and then scroll; `Textarea` has no resize handle where the
  browser sizes it to its text. To update: pass a `max-h-*` class for another limit.
- `SortableHandle`: Up and Down move an item only after Space or Enter picks it up. Space, Enter or Tab puts it
  down; Escape puts it back. A screen reader's arrow keys no longer move items. The default `hint` is "Drag, or
  press Space, then Up or Down". To update: change a custom `hint` or help text that says "press Up or Down".
- `DrawerContent` (left and right): the swipe is a scroll with snap points, not pointer events, so it has the
  browser's momentum. The `data-swiping` attribute and the `--drawer-swipe-movement-*` variables are gone. To
  update: remove styles that use them.

### Changed

- Each colour role is written once, as `light-dark(<light>, <dark>)`. An app that overrides a role for one mode
  writes `light-dark()` too.
- `body` sets `font-size-adjust` to IBM Plex Sans's x-height (`--font-sans-x-height`), so the text keeps its size
  when the web font arrives. An app with another face sets its own value, or `none`.
- With reduced motion, popups still fade; only the slide and the zoom stop. The scrim fades too.

### Added

- `useToday(timeZone?)` from `@omuk/ui/calendar` and `@omuk/ui/date-picker`: today as ISO text, for a `minValue`,
  a `maxValue` or a range up to today. It is `null` in pre-rendered HTML and while it hydrates.

### Fixed

- Pre-rendered pages (server rendering) hydrate without a mismatch:
  - `Calendar` and `DatePicker` use `en-US` and mark no day as today until the page hydrates, then the browser's
    language and today. A page drawn in the browser only has them from the first render.
  - `PromptProvider` renders on a server.
- `Toaster`: `mobileOffset.bottom` sets the distance from the bottom on a phone (below 640), and `offset.right` the
  distance from the right edge for a right position. Before, both were ignored.
- `RadioGroup` with `name`: with no radio picked, the form sends nothing for the group, as with native radios.
  Before, it sent an empty value.
- `TabsList`: too many tabs for the width scroll sideways, and the focus ring is not cut off. A `line` tab draws its
  focus ring inside itself, and the line under the tabs is the new `tab-line` utility.
- A closed toast goes when its closing animation ends, not after a fixed 200 ms; with reduced motion, at once.
- `usePrompt` drawers: a body taller than the drawer scrolls under the title (`data-slot="drawer-body"`). Before,
  the rest was cut off.
- Date field on an Android phone: Delete on the phone's keyboard erases a digit, empties the part and then moves back
  a part. Before, it did nothing, or Chrome deleted the empty part's placeholder letters.
- `data-theme="dark"` or `"light"` on an area inside the page gives that area its own colours, also its text. Before,
  a dark area kept the light text, and a light area inside a dark page did not work.
- A dialog taller than the window scrolls inside, and the page behind an open dialog or drawer no longer scrolls.
- A dialog or popover with no title or description no longer points at a missing id. A popover with no title takes
  its trigger's name.
- The drawer fades, not slides, with reduced motion.
- A popup follows its trigger when the trigger grows or the page above it changes.
- A menu takes its trigger's name.
- Menu typeahead: Space chooses the item, not a search; the search skips disabled items. Enter ticks a checkbox or
  radio item and closes the menu (Space keeps it open). A pointer that rests in the way to a submenu gives the
  highlight to the item under it after 300 ms.
- A menu or command shortcut ("⌘D") is no longer part of the item's name. Screen readers pause between an option's
  title and its description.
- Command: the "nothing matches" text is outside the listbox, and a status region reads the result count. New prop
  `resultsText` for its wording.
- Combobox: `ComboboxStatus` and `ComboboxEmpty` are read out through one status region that is on the page from the
  start. Each chip's remove button says which chip it removes ("Remove Design").
- DatePicker: a visible `<label for={id}>` names it, and a press on the label goes to the first part. New prop
  `aria-labelledby`. Inside a Field it reads the Field's hints and errors.
- Checkbox, Switch, RadioGroup and CheckboxGroup go back to their default when their form is reset.
- RadioGroup: new prop `required`; with a `name`, the form does not send while no radio is picked.
- Input OTP: the slots turn red when the input is invalid (`aria-invalid`, a Field error or a failed native check).
  The caret blinks again (`animate-caret-blink` was not defined).
- Segmented: the chosen segment's fill slides to the new one (anchor positioning; without it, no slide).
- A loading Button keeps the focus (it is `aria-disabled`, not `disabled`) and still does not send its form.
- Toasts: a screen reader reads the toast's words, not its buttons, and reads a repeated toast again.
- Table: the scroll box is in the Tab order, and named by the caption, while the table is wider than it.
- Sortable: Escape puts the item back during a pointer drag too.
- The chip's remove button is 24 to press. Menu shortcuts sit at the end in right-to-left pages too.
- The token check also finds `color()`, `hwb()`, colour keywords and rem values.
- Tabs have no `aria-controls`.
- Date and time fields: a phone opens its keyboard on a part and types into it (the text a phone keyboard sends in
  `beforeinput`). Paste fills every part from ISO text ("2026-12-04", "14:30") or the numbers in the field's order
  ("4/12/2026", "2:30 PM"); text that does not fit changes nothing.

## [1.0.0-alpha.27] - 2026-11-24

### Changed

- Button `sm` has 12 side padding again, not 10.

### Changed (breaking)

- The md height is Tailwind's `h-8` (and `size-8` for the md icon button) again, not `h-control`.
  `--spacing-control` is gone: no component uses a custom height (owner, 24 Nov 2026). To update: replace
  `h-control` with `h-8` and `size-control` with `size-8`, and drop an override of `--spacing-control`.

### Fixed

- A caller's height on an md Button (`h-auto`, `h-9`) replaces its `h-8` again. tailwind-merge did not know
  `h-control`, so both stayed and the md height won (Markpad's starter cards drew 32 tall).

## [1.0.0-alpha.26] - 2026-11-24

### Changed (breaking)

- Every component's default size is `md`, and no size is named `default`. To update: replace `size="default"` with
  `size="md"` on `Card`, `AlertDialogContent`, `Switch` and `Segmented`, or leave the prop out.
- `Segmented` takes `size` `sm | md | lg` (28, 32, 36), and it now changes the height (before, every size drew 36).
  Its default is `md` (32). To keep 36, pass `size="lg"`.
- These are 32 now, not 36: the icon button (`size="icon"`), the tabs list and its tabs, the dialog's Close button,
  `AlertDialogAction` and `AlertDialogCancel`, the OTP digit boxes and the pagination ellipsis. For 36, pass
  `size="lg"` to a dialog button, or `size="icon-lg"` to an icon button.

## [1.0.0-alpha.25] - 2026-11-24

### Changed

- Button's side padding is smaller at every size: `xs` 8, `sm` 10, `md` 12, `lg` 16 (were 10, 14, 16, 20). The
  heights do not change.

## [1.0.0-alpha.24] - 2026-11-24

### Changed (breaking)

- Controls are 32 tall by default, not 36: the default button and every field (input, select, combobox, date picker,
  input group). To keep 36, pass `size="lg"`.
- Button's 32 size is `md`, not `default` (the variant `default` keeps its name). To update: replace
  `size="default"` with `size="md"` on `Button` and `InputGroupButton`, or leave the prop out.
- `SelectTrigger` and `DatePicker` take `size` `xs | sm | md | lg`, and it now changes the height (before, every
  size drew 36). Their default is `md` (32); `size="lg"` is 36.
- `InputGroup` has no `edge` prop. The edge width of every control is the `--edge-control` token (below). To update:
  remove `edge="thin"`, and set `--edge-control: 1px` in your stylesheet for thin edges everywhere.

### Added

- `size` on `Input`, `SelectTrigger`, `ComboboxInput`, `ComboboxButton`, `DatePicker` and `InputGroup`: `xs` 24,
  `sm` 28, `md` 32 (the default), `lg` 36, the Button's heights. The text stays 14 at every size.
- `--edge-control` (`theme.css`, 2px): the width of every control's edge and of the focus ring's edge. Set it to 1px
  for thin edges. The `edge-control` utility draws it.
- `--spacing-control` (32): the md height, `h-control`. Change it to make the default controls smaller or larger.
- `--grid-unit` and the `fixed-size` utility: icons, checkboxes, radios and switches keep their size when an app
  changes Tailwind's `--spacing`.
- `CheckboxGroup` (`@omukhq/ui/checkbox-group`): a group of checkboxes with one value list, and a `parent` box that
  checks or clears them all.
- `Command` and `CommandDialog` (`@omukhq/ui/command`): a search over a list of commands, for ⌘K.
- `Toaster` takes `position` (six places), and the stack moves as sonner's.
- The `omuk` command (`@omukhq/cli`): copies one component at a time into an app, as files the app owns.
  `npx @omukhq/cli init`, then `npx @omukhq/cli add button`. See the README.

### Changed

- Outline buttons take a light grey fill on hover; the edge no longer darkens.
- Destructive buttons are red text on a red tint (`bg-danger-tint`), a stronger tint on hover. Solid hover colours on
  primary and danger buttons (`--color-primary-hover`, `--color-danger-hover`).
- An invalid field keeps a red edge and a red halo when focused (`--color-danger-ring`).
- The checkbox tick draws like a pen stroke, and the dash from left to right, when the box changes.
- Segmented controls use the normal font weight. Button `sm` has the `rounded-md` corners.

### Fixed

- Button groups: one shared seam between buttons, the hovered button's edge on top, and buttons keep their height
  beside a separator.
- `DatePicker` compiles in apps on TypeScript 5 (it passed `focusVisible` to `focus()` as a literal).

## [1.0.0-alpha.23] - 2026-11-23

### Changed

- The package is on npm as `@omukhq/ui` (the `@omuk` scope on npm is not ours). Install it with
  `bun add @omukhq/ui@1.0.0-alpha.23`, and import from `@omukhq/ui/<component>`. The code is the same as alpha.22.
  An app that installs from a GitHub tag under the old name (`"@omuk/ui": "github:omukhq/omuk-ui#<tag>"`) keeps
  working; to move, change the dependency and replace `@omuk/ui/` with `@omukhq/ui/` in imports and in the CSS paths.

## [1.0.0-alpha.22] - 2026-11-23

### Fixed

- `Textarea` keeps its container's width. It grows with its text (`field-sizing-content`), and a long line with no
  space (a key, a URL) made it wider than its container: a dialog's content then scrolled sideways. Now such a line
  wraps anywhere (`w-full min-w-0 wrap-anywhere`). Nothing to update; an app's own `w-full` or `wrap-anywhere` on a
  textarea can go.

### Changed

- The repository is public, under the MIT license (`LICENSE`). Install it from GitHub with no SSH key:
  `"@omuk/ui": "github:omukhq/omuk-ui#<tag>"`.
- `docs/DESIGN.md` is the Omuk UI design system, no longer Markpad's: the rules for Markpad's own screens (the editor
  toolbar, the document, the library sidebar, reading fonts) are gone, and the field recipe matches the code (2px edge).
- `docs/design-guide.md` is the component guide, no longer the migration notes from Markpad.

## [1.0.0-alpha.21] - 2026-11-21

### Removed

- The `@omuk/ui/prompt-store` entry (added in alpha.19). Since alpha.20, `@omuk/ui/prompt` holds no dialog code, so the second entry has no use. To update: import `usePrompt` and `prompt` from `@omuk/ui/prompt`.

## [1.0.0-alpha.20] - 2026-11-21

### Changed

- `PromptProvider` loads the alert, dialog and drawer code itself when the first prompt opens, so `@omuk/ui/prompt` carries none of it: import `usePrompt` and `PromptProvider` from `@omuk/ui/prompt`, as before alpha.19. A page that never opens a prompt never loads the dialogs. Nothing to update; `@omuk/ui/prompt-store` still exports `usePrompt` and `prompt`, but `@omuk/ui/prompt` is the import to use.

## [1.0.0-alpha.19] - 2026-11-21

### Added

- `@omuk/ui/prompt-store` exports `usePrompt` and `prompt` (and `subscribe`, `snapshot`), without the dialog and drawer code. Code that only opens prompts can import from it, and an app can load `<PromptProvider />` when the first prompt opens (`subscribe` tells it). `@omuk/ui/prompt` re-exports `usePrompt` and `prompt` as before: nothing to update.

## [1.0.0-alpha.18] - 2026-11-20

### Changed

- `Button` with `size="sm"` writes its label in `text-xs` and `font-normal`; it was `text-sm` and `font-medium`. A small button in a table row or a card header (Record payment, Turn all off) is smaller and lighter now.

## [1.0.0-alpha.17] - 2026-11-19

### Added

- `DatePicker` takes `align`: `start` (default) lines the calendar up with the field's left edge, `end` with its right edge. A field near the right edge of the page (a toolbar's date filter) uses `end`, so the calendar opens under it.

## [1.0.0-alpha.16] - 2026-11-19

### Changed

- **Breaking:** `DatePicker` fills the width it gets, like `Input`; it was as wide as its value. `className` now goes on the picker's outer box, so it sets the width. To keep the old look (in a toolbar, say), pass `className="w-fit"`.

## [1.0.0-alpha.15] - 2026-11-19

### Added

- `Sortable`, `SortableItem` and `SortableHandle` (`@omuk/ui/sortable`): a list the person puts in order, by drag (mouse or touch, through the handle) or by Up and Down on the focused handle, with a live-region announcement. `value` is the items' ids in order; `onValueChange` gets the new order. No dependency. The ordering arithmetic is `sortable-order.ts`, tested.

## [1.0.0-alpha.14] - 2026-11-18

### Changed

- A loading `Button` takes the disabled look (a grey fill and muted text, or muted text for ghost and link), with the spinner in the muted colour. A black button with a spinner looked as if it could still be pressed. Its size does not change.

## [1.0.0-alpha.13] - 2026-11-18

### Added

- Toasts in colour (dash-kit design/toasts.html): a plain toast is the raised surface; success, info, warning and error each take a soft fill of their colour with no edge, and the icon in the strong colour. Colour roles `info`, and `success-soft`, `info-soft`, `warning-soft`, `danger-soft` with their `on-*-soft` text, each with a dark value.
- `toast.warning`, `toast.loading`, and `toast.promise(work, { loading, success, error })`: one toast with a spinner that turns into the success or the error toast in place. Info and warning have icons.
- Toasts stack as sonner's: the newest in front, the older ones peeking out 12 above it each, a little smaller. Pointing at the stack, focusing in it, or tapping it on a phone opens it into a list 8 apart and holds the timers.

### Changed

- Every toast in the stack takes its width (up to 384), with 6 vertical padding; the action button is `text-xs` in the toast's own colour.
- The same words of the same kind, still open, show once: a second identical toast updates the first.
- `Toaster`'s `closeButton` is on by default: an error, which stays until closed, has its ×.

## [1.0.0-alpha.12] - 2026-11-18

### Fixed

- `data-horizontal:` and `data-vertical:` now apply. They read `data-orientation`, which the parts set; Tailwind looked for a `data-horizontal` attribute, which none set. A horizontal `Separator` was invisible (0 tall), a horizontal `Tabs` drew its panel beside the list, and the `line` tab list had no underline. `ButtonGroup` and `Field` are fixed too.
- The `destructive` button's edge turns red on hover, not grey.
- A selected tab (`TabsList variant="default"`) and a chosen `Segmented` item keep their raised fill on hover. The grey hover fill covered it; now only the other items take it.
- Toasts sit 16 up from the bottom edge, as from the sides. They touched the edge when no `offset` was given.
- The toaster no longer throws `showPopover` on a node out of the page (a hidden subtree shown again), which crashed the page.
- Tooltips inside a `TooltipProvider` are a group: one shows at a time. Opening one ends the last one at once, with no fade, and for 400 ms after one closes the next opens with no delay. A fast pointer across a row of icons left a trail of fading tooltips.

## [1.0.0-alpha.11] - 2026-11-18

### Added

- Motion: the enter and exit animations (`animate-in`, `fade-*`, `zoom-*`, `slide-*`) are defined in theme.css. The kit used these names, but nothing defined them: popovers, menus, dialogs and sheets now animate. Reduced motion turns them off.
- `PopoverClose`: a × that closes its popover.
- The `no-scrollbar` utility, and the `ease-sheet` token (a native sheet's curve).
- Avatar sizes `lg` 32, `xl` 40, `2xl` 48.
- Avatar colour roles `avatar-1…6` and `on-avatar-1…6`, with dark-mode values.
- `InputGroup` props `stacked` and `disabled`; recipes `FIELD_OFF` and `FIELD_TEXT_OFF`.

### Changed

- Avatar colours are soft washes of six hues (blue, teal, violet, amber, pink, green) with darker text, not saturated fills with white. `sm` shows one letter.
- A popover's phone sheet slides on `ease-sheet` over 400, with a fading scrim, and keeps the usual control sizes (36, not 48).
- A side drawer is three quarters of the width (at most 384).
- Fields are 14 at every width (phones had 16).
- Checkbox, radio and switch have no hover edge.
- DatePicker: the placeholder stays while the calendar is open (the field no longer grows); its buttons sit at the field's end; the end padding is 4.
- Components add a state's classes only when in that state (Button, InputGroup, Checkbox, Radio, Switch, Tabs, Segmented, the fields, calendar days): about a third fewer classes, the same look.

### Breaking

- Avatar `lg` is 32 (was 48): use `2xl` for 48.
- `InputGroup`: a stacked layout (a `block-start` or `block-end` addon, a textarea) needs `stacked`.
- `FIELD` and `FIELD_TEXT` no longer carry the disabled look: add `FIELD_OFF` or `FIELD_TEXT_OFF` when disabled.
- A button disabled only by a `<fieldset disabled>` no longer looks disabled.

## [1.0.0-alpha.10] - 2026-11-18

### Added

- `DatePicker` (`@omuk/ui/date-picker`): one component with a `mode`: `date` (with `granularity="minute"`, a day and a time), `range` (with `presets`) or `time`. The value is ISO text and its type follows the mode. Our own code, no package: React Aria's typed parts (the language's order from `Intl`, digits, arrows, Page Up/Down, Home/End, Backspace, a/p), the calendar button in the field, `minValue`, `maxValue`, `isDateUnavailable`, `visibleMonths`, `validate`, hidden inputs; `placeholder`, `prefix` and `showClear` for filters. Gregorian only.
- `Calendar` (`@omuk/ui/calendar`): one day or a range, the grid keys, today as a light grey fill, the range band and its preview, screen reader names.
- Combobox: `ComboboxButton` (the field as a button, the search in the list), `ComboboxStatus` (a polite live message), `ComboboxChipsMore` ("+3 more"), a `placeholder` on `ComboboxValue`, a `size` on `ComboboxInput`.
- The `on-accent` colour token: text on an accent fill.

### Changed

- Fields and outlined buttons have a 2px edge (React Spectrum's recipe; 1px since alpha.2), and the focus ring's inner edge is 2px (owner, 18 Nov 2026).
- Every control's default size is 36 (buttons were 32); `lg` stays as a name.
- Every icon button in a field is 24 (the combobox's chevron and clear, the date picker's).
- Combobox: the list sits under the whole field (a label before the text no longer pushes it right); the tick is at the end of the option; the clear button is "Clear <label>".

### Breaking

- None for code. Buttons and fields look heavier and taller.

## [1.0.0-alpha.9] - 2026-11-18

### Changed

- Dark mode is a soft slate, not black: the page is `gray-800` (was `gray-900`), the panel `gray-900`, cards and popovers `gray-700` (owner, 18 Nov 2026).
- In dark mode, lines (`border`) and field edges (`control`) are white tints (10% and 16%), not grey shades, so they show on the page and on a card alike.
- The focus ring is grey, not blue: a 1px `outline` edge and a 3px `control` halo (`gray-500` and `gray-200` in light mode), on every control (owner, 18 Nov 2026).
- Fields (input, textarea, select, combobox, input group, OTP) no longer darken their edge on hover (owner, 18 Nov 2026). The focus ring and the danger edge stay; outlined buttons keep their hover edge.
- In dark mode the hover tint is white at 7% (was 4.5%) and the selected tint 12% (was 9%): on the slate page a badge's fill and a hovered row hardly showed.
- In dark mode the hover edge is `gray-400` (5.6:1) and danger `red-300` (`red-400` is 3.6:1 on a card). Text, links and the other status colours stay at 5.7:1 or more.

### Breaking

- None for code. Dark mode looks lighter.

## [1.0.0-alpha.8] - 2026-11-18

### Changed

- In dark mode `shadow-sm` and `shadow-lg` also draw a faint light outline (white at 8%): a black shadow hardly shows on a dark page, so a shadow alone now marks a card, a popover or a dialog in both modes. No `dark:` edge beside it.
- Dark mode is a softer black: the page is `gray-900` (was `gray-950`), and the panel behind cards is `gray-950` (was `gray-900`), one step darker than the page as in light mode. Text, links and status colours keep 4.5:1 or more on it; the hover edge 3.7:1.

### Breaking

- None for code. Dark mode looks lighter.

## [1.0.0-alpha.7] - 2026-11-18

### Changed

- Radius is Tailwind's own scale; `theme.css` sets none. The class names stay, the corners get one step smaller: `rounded-sm` 4, `rounded-md` 6 (was 8: buttons, fields, rows), `rounded-lg` 8 (was 12: menus, popovers, cards), `rounded-xl` 12 (was 16: dialogs, drawers) (owner, 18 Nov 2026).
- `text-base`, `leading-tight` and `leading-normal` are Tailwind's (the same values). The other interface sizes stay (`2xs` 10, `xs` 12 and `sm` 14 at 1.5, `lg` 20, `xl` 24, `2xl` 32); Tailwind's `3xl` and up, `leading-snug` and `leading-loose` are off.
- The display sizes `text-5xl` and `text-6xl` are gone: nothing used them.

### Breaking

- No class changes name. Corners are smaller.
- `text-5xl` and `text-6xl` draw nothing.

## [1.0.0-alpha.6] - 2026-11-18

### Changed

- The palette is Tailwind's own: `theme.css` defines no palette colour, only the roles. Every colour changes a little: greys are cooler, blues, reds and greens brighter. Tailwind's other families stay off.
- Two roles moved one shade darker to keep their contrast: `success` is `green-700` in light mode (4.9:1 on white), the hover edge `outline` is `gray-500` (4.8:1). The hover and selected tints are 4% and 8% of `gray-950` through `color-mix`.
- `tailwindcss` ^4 is a peer dependency: the components' classes and `theme.css` need it.

### Breaking

- Colours look different. Check any screen that pairs palette shades by hand (tags, avatars, charts): the avatar colours were checked (white text at 4.5:1 or more).

## [1.0.0-alpha.5] - 2026-11-18

### Changed

- What Tailwind already has comes from Tailwind: `white`, `black` (the same values), and the built-in `transparent` and `current`. `theme.css` no longer wipes all of Tailwind's colours (`--color-*: initial`); it switches off only the families Omuk does not use (slate, zinc, neutral, stone, mauve, olive, mist, taupe, lime, emerald, cyan, indigo, purple, fuchsia, rose). Omuk's eleven families still replace Tailwind's, shade by shade.
- Colour roles have no middle layer: `--color-page` points at its palette shade (`--color-white`), and dark mode sets `--color-page` again, where it used to go `--color-page` → `--c-page` → `--color-white`. The classes are the same. Shadows keep `--elevation-*`, the one nesting kept on purpose: Tailwind copies a literal shadow into its class, so dark mode could not swap it.

### Breaking

- The `--c-*` variables are gone. Code that read them (`getComputedStyle(…).getPropertyValue('--c-page')`) reads `--color-page` instead.

## [1.0.0-alpha.4] - 2026-11-18

### Changed

- Outlined buttons (`outline`, `secondary`, `destructive`) have the 1-wide edge, the same as fields: filter buttons, pagination, select triggers and fields now match. Checkboxes, radios and the switch keep the 2-wide edge, so a small box stays easy to see. (`src/button.tsx`; DESIGN.md, section 3.)

### Breaking

- None for code. Outlined buttons look thinner.

## [1.0.0-alpha.3] - 2026-11-18

### Added

- `@omuk/ui/prompt`: `usePrompt()` (and `prompt` for code outside React) opens an alert, a modal or a drawer from any handler, and gives its answer as a promise; `<PromptProvider />` draws them. An alert gives `true` or `false`; its `onAction` keeps it open while the work runs, with the button's spinner, and shows a thrown error's message. A modal or a drawer gives what its `content` passes to `close`, or `null`. Prompts stack; a closed one leaves after its closing animation. Made after nextkit's `usePrompt`, with no store library: the store is `src/prompt-store.ts`, read with `useSyncExternalStore` as the toasts are.

### Breaking

- None.

## [1.0.0-alpha.2] - 2026-11-18

### Changed

- Every field has a 1-wide edge at rest: input, textarea, select, combobox, input group, OTP digits. The colour stays `control`, darker (`outline`) on hover; the focus ring is the same. An invalid field keeps its 2-wide danger edge. Checkboxes, radios, switches and outlined buttons keep their 2-wide edge. (`FIELD_EDGE`, `FIELD_WRAPPER_EDGE` in `src/recipes.ts`; DESIGN.md, section 3.)
- `InputGroup`'s `edge="thin"` is now the same as the default. It stays, so callers keep working.

### Breaking

- None for code. Fields look thinner.

## [1.0.0-alpha.1] - 2026-11-17

### Changed

- Omuk UI moved out of the Markpad repository (`packages/omuk-ui`) into its own private repository, `omukhq/omuk-ui`. The Git history of the package came with it.
- Projects install it from GitHub with a tag, not with `workspace:*`.
- The kit version (`v3.13`) is gone from the header of `src/design/theme.css`. The package version is the kit's only version.
- The package has its own lint, type check and test setup. It no longer reads Markpad's root config.
- `docs/DESIGN.md` and `docs/design-guide.md` are copies of Markpad's design rules.

### Breaking

- None for code. The components, exports and tokens are the same as in Markpad's last `packages/omuk-ui`.
