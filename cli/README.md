# @omuk/cli

The `omuk` command puts [Omuk UI](https://ui.omuk.dev) components in your app as source files that you own. It
copies a component, every file that the component imports, and the theme, and it installs the component's npm
packages. You can then change the files as you like.

Omuk UI is a set of React 19 components, design tokens and fonts for Tailwind CSS 4.

## Use

```bash
npx @omuk/cli init                   # omuk.json, and the tokens and fonts
npx @omuk/cli add button dialog      # the components and the files they need
npx @omuk/cli list                   # every component; yours are marked
```

`init` prints two lines for your main stylesheet. Put them after `@import "tailwindcss"`:

```css
@import "./components/ui/design/theme.css";
@import "./components/ui/design/fonts.css";
```

Then import a component from its file:

```tsx
import { Button } from './components/ui/button';
```

## Commands

| Command | What it does |
|---|---|
| `omuk init [--dir <folder>] [--registry <url>]` | Writes `omuk.json` and copies the theme. The folder is `src/components/ui` (or `components/ui` when the app has no `src`). |
| `omuk add <component...>` | Copies each component and every file it imports, and installs its npm packages with your package manager (bun, pnpm, yarn or npm). |
| `omuk list` | Lists every component in the registry. The ones that you have are marked. |

Options for `add`:

- `--dry-run` shows the changes and writes nothing.
- `--no-install` prints the install command and does not run it.
- `--overwrite` replaces the files that you changed, too.

## Updates

Run `add` again to get a newer version. `omuk` updates each file that you did not change, and keeps each file that
you changed. `omuk.json` records each component, its version, and each file that `omuk` wrote.

The files import each other by relative path, so they need no path alias.

## The package or the command

The same components are on npm as [`@omuk/ui`](https://www.npmjs.com/package/@omuk/ui). Use the package if you want
updates by version. Use the command if you want to own and change the code. In an app that has `@omuk/ui`
installed, `npx omuk add button` works too.

- Full guide to the command: [ui.omuk.dev/docs/cli](https://ui.omuk.dev/docs/cli)
- Docs: [ui.omuk.dev](https://ui.omuk.dev)
- Docs for AI agents: [ui.omuk.dev/llms.txt](https://ui.omuk.dev/llms.txt)
- Source: [github.com/omukhq/omuk-ui](https://github.com/omukhq/omuk-ui)

It needs Node.js 20 or later.

## License

MIT
