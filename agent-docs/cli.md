# The omuk command

Copies components into your app as source files you own, with the files they import and their npm packages. Run it again to update.

```bash
npx @omuk/cli add button
```

Source: `cli/src/main.ts`. Page: https://ui.omuk.dev/docs/cli

## Set up the folder

Run `init` once, in the app's root. It writes `omuk.json` and copies the tokens and the fonts. Then it prints the two lines for your stylesheet.

```bash
npx @omuk/cli init

# your main stylesheet, after @import "tailwindcss"
@import "./components/ui/design/theme.css";
@import "./components/ui/design/fonts.css";
```

- The folder is `src/components/ui`, or `components/ui` when the app has no `src`. `--dir <folder>` picks another one.
- `--registry <url>` reads the components from another place: a URL, or a folder on your machine. The default is `https://ui.omuk.dev/r`.
- It also prints a line for `AGENTS.md`, so that an AI agent reads the docs at `ui.omuk.dev/llms.txt`.

## Add a component

`add` copies each component you name and every file it imports. Then it installs the component's npm packages with your package manager.

```bash
npx @omuk/cli add button dialog

# in your app
import { Button } from './components/ui/button';
```

```text
wrote      src/components/ui/button.tsx
wrote      src/components/ui/change.ts
wrote      src/components/ui/dialog.tsx
wrote      src/components/ui/modal.tsx
wrote      src/components/ui/popup.tsx
wrote      src/components/ui/position.ts
wrote      src/components/ui/recipes.ts
wrote      src/components/ui/render.tsx
wrote      src/components/ui/spinner.tsx
wrote      src/components/ui/utils.ts

bun add class-variance-authority@^0.7.1 clsx@^2.1.1 lucide-react@^1.45.0 tailwind-merge@^3.6.0
```

- The files import each other by relative path, so the app needs no path alias.
- It finds the package manager by the lock file: bun, pnpm, yarn, or npm when there is none. It installs only the packages the app does not list yet.
- `--dry-run` shows what it would write and install, and changes nothing. `--no-install` writes the files and prints the install command for you to run.
- A name it does not know stops it, with the names that are close: “there is no component "buton". Did you mean button?”

## See what you have

`list` shows every component in the registry. The ones you have are marked, with the version they came from.

```text
npx @omuk/cli list

Omuk UI 1.0.0-alpha.43

  alert-dialog
  avatar
  button           ✓ 1.0.0-alpha.43
  dialog           ✓ 1.0.0-alpha.43
```

## Update a component

Run `add` again. A file you did not change is updated. A file you changed is kept, and the command says so.

```bash
npx @omuk/cli add button --dry-run   # see the changes first
npx @omuk/cli add button             # update what you did not change
npx @omuk/cli add button --overwrite # replace your changes too
```

```text
updated    src/components/ui/button.tsx
kept       src/components/ui/spinner.tsx (you changed it; --overwrite replaces it)
```

- It knows a file is unchanged by its hash in `omuk.json`. A file with the same text as the new one shows as “same”.
- Read the changelog before you update: until 1.0.0, an alpha can change the API. `--overwrite` replaces your changes, so commit them first.

## omuk.json

The record of what the command wrote. Commit it with the app.

```json
{
  "registry": "https://ui.omuk.dev/r",
  "dir": "src/components/ui",
  "components": {
    "theme": "1.0.0-alpha.43",
    "button": "1.0.0-alpha.43"
  },
  "files": {
    "design/theme.css": "c81e728d9d4c2f63",
    "design/fonts.css": "0b7f3e91a24d5c86",
    "button.tsx": "3f9a1c0d2b7e4a61",
    "spinner.tsx": "9d2e6b1f07c3a458"
  }
}
```

- `registry` and `dir` come from `init`.
- `components` has each component you added, and its version.
- `files` has each file the command wrote, by its path in `dir`, with a short hash of its text.

## The package or the command

Both come from the same source files. Take the package for updates by version, the command to own and change the code.

- The package is `@omuk/ui`: you import each component from its path (`@omuk/ui/button`), and a new version is one install.
- The command is `@omuk/cli`. It also ships inside `@omuk/ui`, so `npx omuk add button` works in an app that has the package.
- It needs Node.js 20 or later. It uses Node’s built-ins and fetch only, so npx and bunx both run it.
