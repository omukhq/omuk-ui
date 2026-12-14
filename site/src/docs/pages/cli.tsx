import { CodeView, DocSection, Notes } from '../blocks';

// The omuk command (cli/ in the kit, @omuk/cli on npm). Each section is one
// thing a person does with it, in the order they do it.

const INIT = `npx @omuk/cli init

# your main stylesheet, after @import "tailwindcss"
@import "./components/ui/design/theme.css";
@import "./components/ui/design/fonts.css";`;

const ADD = `npx @omuk/cli add button dialog

# in your app
import { Button } from './components/ui/button';`;

const ADD_OUTPUT = `wrote      src/components/ui/button.tsx
wrote      src/components/ui/change.ts
wrote      src/components/ui/dialog.tsx
wrote      src/components/ui/modal.tsx
wrote      src/components/ui/popup.tsx
wrote      src/components/ui/position.ts
wrote      src/components/ui/recipes.ts
wrote      src/components/ui/render.tsx
wrote      src/components/ui/spinner.tsx
wrote      src/components/ui/utils.ts

bun add class-variance-authority@^0.7.1 clsx@^2.1.1 lucide-react@^1.45.0 tailwind-merge@^3.6.0`;

const LIST = `npx @omuk/cli list

Omuk UI 1.0.0-alpha.43

  alert-dialog
  avatar
  button           ✓ 1.0.0-alpha.43
  dialog           ✓ 1.0.0-alpha.43`;

const UPDATE = `npx @omuk/cli add button --dry-run   # see the changes first
npx @omuk/cli add button             # update what you did not change
npx @omuk/cli add button --overwrite # replace your changes too`;

const UPDATE_OUTPUT = `updated    src/components/ui/button.tsx
kept       src/components/ui/spinner.tsx (you changed it; --overwrite replaces it)`;

const CONFIG = `{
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
}`;

export default function CliPage() {
  return (
    <>
      <DocSection
        title="Set up the folder"
        description={
          <>
            Run <code>init</code> once, in the app's root. It writes{' '}
            <code>omuk.json</code> and copies the tokens and the fonts. Then it
            prints the two lines for your stylesheet.
          </>
        }
      >
        <CodeView code={INIT} lang="bash" />
        <Notes
          items={[
            <>
              The folder is <code>src/components/ui</code>, or{' '}
              <code>components/ui</code> when the app has no <code>src</code>.{' '}
              <code>--dir &lt;folder&gt;</code> picks another one.
            </>,
            <>
              <code>--registry &lt;url&gt;</code> reads the components from
              another place: a URL, or a folder on your machine. The default is{' '}
              <code>https://ui.omuk.dev/r</code>.
            </>,
            <>
              It also prints a line for <code>AGENTS.md</code>, so that an AI
              agent reads the docs at <code>ui.omuk.dev/llms.txt</code>.
            </>,
          ]}
        />
      </DocSection>
      <DocSection
        title="Add a component"
        description={
          <>
            <code>add</code> copies each component you name and every file it
            imports. Then it installs the component's npm packages with your
            package manager.
          </>
        }
      >
        <CodeView code={ADD} lang="bash" />
        <CodeView code={ADD_OUTPUT} lang="text" />
        <Notes
          items={[
            'The files import each other by relative path, so the app needs no path alias.',
            'It finds the package manager by the lock file: bun, pnpm, yarn, or npm when there is none. It installs only the packages the app does not list yet.',
            <>
              <code>--dry-run</code> shows what it would write and install, and
              changes nothing. <code>--no-install</code> writes the files and
              prints the install command for you to run.
            </>,
            <>
              A name it does not know stops it, with the names that are close:
              “there is no component "buton". Did you mean button?”
            </>,
          ]}
        />
      </DocSection>
      <DocSection
        title="See what you have"
        description={
          <>
            <code>list</code> shows every component in the registry. The ones
            you have are marked, with the version they came from.
          </>
        }
      >
        <CodeView code={LIST} lang="text" />
      </DocSection>
      <DocSection
        title="Update a component"
        description={
          <>
            Run <code>add</code> again. A file you did not change is updated. A
            file you changed is kept, and the command says so.
          </>
        }
      >
        <CodeView code={UPDATE} lang="bash" />
        <CodeView code={UPDATE_OUTPUT} lang="text" />
        <Notes
          items={[
            <>
              It knows a file is unchanged by its hash in <code>omuk.json</code>
              . A file with the same text as the new one shows as “same”.
            </>,
            <>
              Read the changelog before you update: until 1.0.0, an alpha can
              change the API. <code>--overwrite</code> replaces your changes, so
              commit them first.
            </>,
          ]}
        />
      </DocSection>
      <DocSection
        title="omuk.json"
        description="The record of what the command wrote. Commit it with the app."
      >
        <CodeView code={CONFIG} lang="json" />
        <Notes
          items={[
            <>
              <code>registry</code> and <code>dir</code> come from{' '}
              <code>init</code>.
            </>,
            <>
              <code>components</code> has each component you added, and its
              version.
            </>,
            <>
              <code>files</code> has each file the command wrote, by its path in{' '}
              <code>dir</code>, with a short hash of its text.
            </>,
          ]}
        />
      </DocSection>
      <DocSection
        title="The package or the command"
        description="Both come from the same source files. Take the package for updates by version, the command to own and change the code."
      >
        <Notes
          items={[
            <>
              The package is <code>@omuk/ui</code>: you import each component
              from its path (<code>@omuk/ui/button</code>), and a new version is
              one install.
            </>,
            <>
              The command is <code>@omuk/cli</code>. It also ships inside{' '}
              <code>@omuk/ui</code>, so <code>npx omuk add button</code> works
              in an app that has the package.
            </>,
            'It needs Node.js 20 or later. It uses Node’s built-ins and fetch only, so npx and bunx both run it.',
          ]}
        />
      </DocSection>
    </>
  );
}
