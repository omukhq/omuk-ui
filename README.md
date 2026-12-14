<div align="center">

# Omuk UI

**React 19 components and design tokens for Tailwind CSS 4.**

Forms, dialogs, menus, tables, date pickers and toasts, in light and dark mode. Each component is its own import, so
your app loads only what it uses.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-source-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)

[Website](https://ui.omuk.dev) · [Why we built it](#why-we-built-it) · [Install](#install) · [Components](#components) ·
[Tokens and fonts](#tokens-and-fonts) · [Changelog](CHANGELOG.md)

</div>

---

## Why we built it

You press **Save**. The label turns into "Saving…", the button gets wider, and the row next to it shifts by a few
pixels. Nobody files a bug about it. But you feel it, every time.

We kept finding small moments like that in our own apps ([Markpad](https://markpad.md), a secrets manager, a few
dashboards). Each one was easy to fix once. The trouble was fixing it again in the next app, and the next. So we
stopped fixing apps and built one place where the fix lives. That place is Omuk UI.

It follows five promises. Every component keeps them, and a test checks most of them.

1. **Nothing jumps.** A loading button keeps its exact size: the spinner sits where the label was. A dialog stays
   open while its action runs, and shows the error there if it fails.
2. **No number by hand.** Every colour, size, radius and space is a named token. A test fails the moment a component
   writes `13px` or `#eee`. Dark mode, or a new brand colour, is one file.
3. **A page pays only for what it shows.** There is no index file. `@omuk/ui/button` is the button and nothing else,
   so a sign-in page never downloads a date picker.
4. **Ours all the way down.** No headless library underneath and no second layer of class names. We started on
   wrappers around one, and every fix waited on code we did not own. Now, when something is wrong, it is our bug, and
   we can fix it the same day.
5. **Your build, not ours.** The package is TypeScript source. Your bundler (Vite, Astro, Next.js) compiles it with
   your app. There is no second build to keep in step, and you can read every line you ship.

It runs our apps in production. We made it public, under the MIT license, so that your buttons stop jumping too.


## Install

Install from npm with an exact version:

```bash
bun add @omuk/ui@1.0.0-alpha.42
```

- Pin the exact version: until `1.0.0`, any alpha can break the API. See [Versions](#versions).
- The package is `@omuk/ui`, and the imports use the same name (`@omuk/ui/button`).
- Up to alpha.41, the package was on npm as `omuk-ui` (and up to alpha.30 as `@omukhq/ui`). Those names get no
  new versions.
- An older app that imports `omuk-ui/…` can keep those imports while it moves: install it as
  `"omuk-ui": "npm:@omuk/ui@<version>"`.
- Peer dependencies: `react` 19, `react-dom` 19 and `tailwindcss` 4.
- The package is TypeScript source. Vite and Astro compile it as is. In Next.js, add it to `transpilePackages`.
- A GitHub tag works too: `bun add github:omukhq/omuk-ui#v1.0.0-alpha.32`.

Then load the tokens and fonts in your stylesheet ([Tokens and fonts](#tokens-and-fonts)).

### Or copy one component at a time

The `omuk` command copies a component into your app as source files that you own. It also copies the files that
the component imports, and installs its npm packages. You can then change the files as you like. It comes with the
`@omuk/cli` package (and inside `@omuk/ui`):

```bash
npx @omuk/cli init          # omuk.json, and the tokens and fonts
npx @omuk/cli add button    # button.tsx and the files it needs
npx @omuk/cli list          # every component; yours are marked
```

- In a project that has `@omuk/ui` installed, `npx omuk add button` works too.

- `init` puts the files in `src/components/ui` (or `components/ui`). Use `--dir <folder>` for another folder. It
  prints two `@import` lines for your stylesheet.
- `add` installs the npm packages with your package manager (bun, pnpm, yarn or npm). Use `--no-install` to only
  print the command, and `--dry-run` to only see the changes.
- The files import each other with relative paths, so they need no path alias.
- Run `add` again to get a newer version. omuk updates each file that you did not change. It keeps each file that
  you changed. Use `--overwrite` to replace those files too.
- `omuk.json` records each component, its version and each file that omuk wrote.

The full guide to the command is at [ui.omuk.dev/docs/cli](https://ui.omuk.dev/docs/cli).

Both ways come from the same source files. Use the package if you want updates by version, and the command if you
want to own and change the code.

## Use

Import each component from its own path:

```tsx
import { Button } from '@omuk/ui/button';
import { toast } from '@omuk/ui/sonner';

<Button isLoading={saving} loadingLabel="Saving" onClick={save}>
  Save
</Button>;
```

There is no index file. Each component is a separate export (see `package.json`).

### Docs for AI agents

The package has short docs for AI agents in `agent-docs/`: one file for each component, with its import, examples,
props, keys and notes. The files match the installed version. Add this line to your `AGENTS.md` (or `CLAUDE.md`):

```md
Omuk UI: read node_modules/@omuk/ui/agent-docs/index.md, then the file of each component you use.
```

- An app that copies components with `omuk add` has no `node_modules/@omuk/ui`. Point the agent to
  `https://ui.omuk.dev/llms.txt` instead. `omuk init` prints the line.
- The files come from the site's component pages (`site/scripts/agent-docs.ts`). Run `bun run agent-docs` after you
  change a page. `bun run test` fails when a file is out of date, when a page is missing, or when a props table names
  a prop that the component's source does not have.

### Let an AI agent use the page

`@omuk/ui/agent` lets an agent read the controls on the page and act on them, with no screenshots and no clicks by
position. Load it only where an agent works: it is not in any component's bundle (3 KB compressed).

```ts
import { createAgent } from '@omuk/ui/agent';

const agent = createAgent({
  // The app decides: return false to refuse a step.
  allow: (step) => !(step.action === 'press' && step.ref === 'Delete project'),
});

agent.snapshot();
// [{ ref: 'Project name', role: 'textbox', value: 'Untitled', actions: ['setValue', 'clear'] },
//  { ref: 'Region', role: 'combobox', value: 'Europe', actions: ['choose'] }, …]

await agent.act({
  steps: [
    { ref: 'Project name', action: 'setValue', args: ['Atlas'] },
    { ref: 'Region', action: 'choose', args: ['United States'] },
    { ref: 'Save', action: 'press' },
  ],
});

await agent.undo(); // puts back the last value the agent changed
```

- The bridge reads the page as a screen reader does (each control's name, role, value and state) and acts as a person
  does (a click, typed text). It works with every component and with your own parts that have the right roles.
- Each change callback gets `source: 'agent'` in its details, and can cancel the change.
- Actions: `press`, `setValue`, `clear`, `setChecked`, `toggle`, `choose` (an option of a select or a combobox, or an
  item of a menu) and `close` (a dialog). Each control in the snapshot lists the actions it takes.
- `act` runs the steps in order and stops at the first one that fails. Each result says why it failed.
- To reach the bridge from an agent that drives the browser, put it on the page in development, for example
  `window.omukAgent = createAgent()`.
- `exposeAgent(agent)` gives the bridge to the browser's own agent through WebMCP, as three tools: `page_snapshot`,
  `page_act` and `page_undo`. Only Chrome has WebMCP (an origin trial, or the `#enable-webmcp-testing` flag), and the
  draft still changes. Where the browser has no WebMCP, `exposeAgent` does nothing and returns `false`. It returns a
  function that takes the tools back.

### Check your own parts

`@omuk/ui/a11y` has the checks that the kit runs on each component. Use them in your tests on the parts that you
build from the components. They need a DOM (for example happy-dom):

```tsx
import { checkA11y, checkKeys } from '@omuk/ui/a11y';
import { act } from 'react';

expect(checkA11y(document.body)).toEqual([]);
expect(await checkKeys(document.body, { act })).toEqual([]);
```

- `checkA11y` finds a control with no name, an id that a reference points to but that is not on the page, a lost
  state, a tab outside a tab list, a widget with more than one Tab stop, and an invalid field with no message.
- `checkKeys` presses the arrow keys and Home in each tab list, radio group, list and menu, and checks that the
  focus moves.
- The checks do not replace a test with a screen reader.

## Components

| Group | Components |
|---|---|
| Actions | Button, Button group, Segmented control, Chip |
| Forms | Field, Input, Input group, Textarea, Select, Combobox, Checkbox, Checkbox group, Radio group, Switch, One-time code input, Label |
| Dates | Date picker (a day, a day and a time, a range, a time), Calendar |
| Overlays | Dialog, Alert dialog, Modal, Drawer, Popover, Tooltip, Dropdown menu, Context menu, Prompt |
| Feedback | Toast (Sonner), Spinner, Skeleton, Status |
| Data | Table, Pagination, List row, Sortable list, Badge, Avatar |
| Layout | Card, Tabs, Separator |

### Prompts: alerts, modals and drawers from code

`@omuk/ui/prompt` opens a prompt from any handler and gives its answer as a promise. Put one `<PromptProvider />` in
the app, inside the providers that the prompts' content needs.

```tsx
import { PromptProvider, usePrompt } from '@omuk/ui/prompt';

const prompt = usePrompt();

// An alert gives true (the action) or false (Cancel, Escape).
const ok = await prompt.open({
  type: 'alert',
  title: 'Delete the team?',
  description: 'It cannot be undone.',
  actionLabel: 'Delete',
  destructive: true,
});

// With onAction, the alert stays open while the work runs (the button keeps
// its size and shows a spinner). A throw keeps it open with the message.
await prompt.open({
  type: 'alert',
  title: 'Remove Ada?',
  actionLabel: 'Remove',
  loadingLabel: 'Removing',
  onAction: () => removeMember(id),
});

// A modal or a drawer gives what its content passes to close(), or null.
const name = await prompt.open<string>({
  type: 'modal',
  title: 'Rename the team',
  content: (close) => <RenameForm onDone={close} />,
});
```

`prompt.closeAll()` closes every open prompt. Outside a component, import `prompt` instead of the hook.

### Dates: `DatePicker` and `Calendar`

One component for a day, a day and a time, a range or a time. The value is ISO text, and its type follows `mode`:

```tsx
import { DatePicker } from '@omuk/ui/date-picker';

<DatePicker value={day} onChange={setDay} />                                 // "2026-11-18"
<DatePicker granularity="minute" value={at} onChange={setAt} />              // "2026-11-18T14:30"
<DatePicker mode="range" value={range} onChange={setRange} presets={…} />    // { start, end }
<DatePicker mode="time" value={time} onChange={setTime} />                   // "14:30"
```

- The parts are typed (the language's order, from `Intl`); the arrows step them. The calendar button in the field
  opens a `Calendar`.
- Options: `minValue`, `maxValue`, `isDateUnavailable`, `visibleMonths`, `firstDayOfWeek`, `timeZone` (for "today"),
  `locale`, `hourCycle`, `validate`, `name` (`startName`, `endName` for a range), `size`.
- For a filter: `placeholder` (shown until the field is used), `prefix` ("Updated:") and `showClear`.
- `@omuk/ui/calendar` is the calendar alone, for one day or a range.
- Gregorian only; no time zone in the value; no seconds.

## Tokens and fonts

Load the tokens and the fonts in your app's main stylesheet, and let Tailwind scan the package's files. The paths are
relative to the stylesheet:

```css
@import "tailwindcss";
@import "../node_modules/@omuk/ui/src/design/theme.css";
@import "../node_modules/@omuk/ui/src/design/fonts.css";
@source "../node_modules/@omuk/ui/src";
```

- `theme.css` holds every token: colours for light and dark mode, sizes, radii, shadows.
- `fonts.css` loads IBM Plex Sans, Mono and Serif, and Atkinson Hyperlegible, from your own domain (Latin only). A
  browser downloads a face only when text on the page uses it.

The look and the rules for each component are in [`docs/DESIGN.md`](docs/DESIGN.md) and
[`docs/design-guide.md`](docs/design-guide.md).

## Rules for contributors

- A file in the package must not import from an app (`biome.json` enforces it). The package has its own helpers
  (`utils.ts` for `cn`, `touch.ts`, `toast-recipe.ts`).
- Every colour, size, radius and spacing value must come from a token. The test `src/tokens.test.ts` fails on a
  literal value. A line marked `design-ok` is a documented exception.
- Imports inside the package are relative (`./button`).
- A new component needs its line in the `exports` of `package.json`.

## Versions

Each release is a Git tag and the same version on npm. The version in `package.json` must be the same as the tag.

| Stage | Versions | What can change |
|---|---|---|
| Alpha (now) | `1.0.0-alpha.1`, `1.0.0-alpha.2`, … | Anything. |
| Beta | `1.0.0-beta.1`, … | Bug fixes. Small API changes only for real problems. |
| Release candidate | `1.0.0-rc.1`, … | Only fixes for serious bugs. |
| Stable | `1.0.0`, then normal semantic versions | Breaking changes need a new major version. |

- A tag must not move or be deleted after its release.
- The changelog must name each breaking change and tell how to update.

To release:

1. Write the release's notes under `## [Unreleased]` in `CHANGELOG.md`, and commit them.
2. Run `bun run release <version>` on `main` (for example `bun run release 1.0.0-alpha.36`). It sets the version
   in `package.json` and `cli/package.json`, moves the Unreleased notes under the version, makes the agent docs again, runs
   `bun run check`, commits, tags `v<version>` and pushes (`scripts/release.ts`).
3. GitHub publishes the tag to npm (`.github/workflows/publish.yml`, the Actions tab shows the run). It uses npm
   Trusted Publishing: npm trusts that workflow (the package's settings on npmjs.com), so no npm token is kept
   anywhere, and the package gets a provenance statement. It publishes with the `latest` dist-tag
   (`publishConfig` in `package.json`), so each release is the one `npm install` gets. Before a beta or a release
   candidate, change it to `next`, so that `latest` stays on the stable version. It builds the `omuk` command first (`prepublishOnly`), which ships inside
   the package. Then it publishes `cli/` on its own as `@omuk/cli`, at the same version.
4. Run `bun scripts/update-apps.ts` to move the apps that use Omuk UI to the new version. Run it with `--dry-run`
   first to see what it will do. For each app's repo, it:
   - makes a branch;
   - sets the version and runs `bun install`;
   - runs the repo's checks and commits;
   - on GitHub, opens a pull request (a draft when the checks fail) with the changelog since the app's version.

   It merges nothing. It skips a repo with uncommitted changes, or one that is not on its main branch. The list
   of apps is on your machine, not in this repo: `~/.config/omuk-ui/apps.json`, for example
   `{ "root": "~/codes", "skip": ["old-app"], "checks": { "an-app": "bun run check:push" } }`.

## Commands

| Command | What it does |
|---|---|
| `bun run check` | Runs the lint, the type check and the tests. |
| `bun test` | Runs the tests, including the token check. |
| `bun run typecheck` | Checks the types. |
| `bun run lint` | Runs Biome. |
| `bun run registry` | Writes the registry that `omuk` reads to `site/public/r/` (the site's build runs it). |
| `bun run cli` | Builds the `omuk` command to `cli/dist/omuk.js`. |

## License

[MIT](LICENSE) © Omuk
