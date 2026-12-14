// Writes the docs for AI agents from the site's component pages, so they
// never drift from what people read:
//
//   agent-docs/index.md      every component, its import, and the setup
//   agent-docs/<slug>.md     one page: its examples, props, keys and notes
//
// The package ships agent-docs/ (node_modules/@omuk/ui/agent-docs/). The
// site serves the same files at /agent-docs/ and the index at /llms.txt,
// for apps that copy components with the omuk command.
//
//   bun scripts/agent-docs.ts          write the files
//   bun scripts/agent-docs.ts --check  fail when a file is out of date, a
//                                      page is missing, or a props table
//                                      names a prop the source does not have

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { plugin } from 'bun';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const SITE = 'https://ui.omuk.dev';
const site = join(import.meta.dir, '..');
const root = join(site, '..');
const out = join(root, 'agent-docs');
const check = process.argv.includes('--check');

// Pages import `../blocks`: give them the Markdown blocks. Example code is
// imported with `?raw`: give them the file's text.
plugin({
  name: 'agent-docs',
  setup(build) {
    // A page's live parts (its examples, a playground, the Toaster) are
    // never drawn here: each import other than the blocks and the `?raw`
    // code becomes an empty component. So the kit's files, with their own
    // copy of React, are not loaded at all.
    const pages = join(site, 'src', 'docs', 'pages');
    build.onLoad({ filter: /\.tsx$/ }, (args) => {
      const code = readFileSync(args.path, 'utf8');
      if (!args.path.startsWith(pages))
        return { contents: code, loader: 'tsx' };
      // A runtime plugin cannot redirect an import, so the page's text is
      // rewritten: the blocks come from agent-blocks.tsx, and each `?raw`
      // import becomes the file's text.
      const contents = code.replace(
        /^import (\{[^}]*\}|\w+) from '([^']+)';$/gm,
        (_, names: string, from: string) => {
          if (from === '../blocks') {
            return `import ${names} from '${join(import.meta.dir, 'agent-blocks.tsx')}';`;
          }
          if (from.endsWith('?raw')) {
            const path = resolve(
              dirname(args.path),
              from.replace(/\?raw$/, ''),
            );
            return `const ${names} = ${JSON.stringify(readFileSync(path, 'utf8'))};`;
          }
          const each = names
            .replace(/[{}\s]/g, '')
            .split(',')
            .filter(Boolean);
          return each.map((name) => `const ${name} = () => null;`).join('\n');
        },
      );
      return { contents, loader: 'tsx' };
    });
  },
});

const { DOCS, GUIDES, importLine } = await import('../src/docs/registry');
const blocks = await import('./agent-blocks');

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

/** The Markdown text a page draws with the agent blocks. */
async function pageText(load: NonNullable<(typeof DOCS)[number]['load']>) {
  const { default: Page } = await load();
  const html = renderToStaticMarkup(createElement(Page));
  const pattern = new RegExp(`${blocks.START}([\\s\\S]*?)${blocks.END}`, 'g');
  return [...html.matchAll(pattern)]
    .map((match) => decodeEntities(match[1] ?? ''))
    .join('');
}

function decodeEntities(html: string) {
  return html
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&');
}

/** A component file and every file of the kit it imports. */
function sourcesOf(file: string, seen = new Set<string>()) {
  for (const ext of ['.tsx', '.ts']) {
    const path = join(root, 'src', `${file}${ext}`);
    if (!existsSync(path) || seen.has(path)) continue;
    seen.add(path);
    const code = readFileSync(path, 'utf8');
    for (const [, local] of code.matchAll(/from '\.\/([^']+)'/g)) {
      sourcesOf(local ?? '', seen);
    }
  }
  return seen;
}

/**
 * Props a component takes from outside the kit's code, so its source does
 * not name them: the npm package it wraps, or its HTML element.
 */
const INHERITED: Record<string, string[]> = {
  // The `input-otp` package's OTPInput.
  'input-otp': ['maxLength', 'value', 'onComplete', 'pattern'],
  // The native <label>.
  label: ['htmlFor'],
};

/**
 * Every value a component file exports, for a complete import line: the
 * site's line names the main parts only, and an agent needs all of them.
 */
function exportsOf(file: string) {
  const code = readFileSync(join(root, 'src', `${file}.tsx`), 'utf8');
  const names = new Set<string>();
  for (const [, list] of code.matchAll(/^export \{([^}]*)\};?$/gm)) {
    for (const name of (list ?? '').split(',')) {
      const bare = name.trim();
      if (bare && !bare.startsWith('type ')) names.add(bare);
    }
  }
  for (const [, name] of code.matchAll(
    /^export (?:async )?(?:function|const) (\w+)/gm,
  )) {
    names.add(name ?? '');
  }
  return [...names].filter(Boolean);
}

function fullImport(file: string) {
  const names = exportsOf(file);
  const line = `import { ${names.join(', ')} } from '@omuk/ui/${file}';`;
  if (line.length <= 100) return line;
  return `import {\n${names.map((name) => `  ${name},`).join('\n')}\n} from '@omuk/ui/${file}';`;
}

/** The token names in theme.css, for the classes an agent may use. */
function tokens() {
  const css = readFileSync(join(root, 'src', 'design', 'theme.css'), 'utf8');
  function names(prefix: string) {
    const found = new Set<string>();
    for (const [, name] of css.matchAll(
      new RegExp(`--${prefix}-([a-z0-9-]+?)\\s*:`, 'g'),
    )) {
      // Skip Tailwind's palettes (`--color-slate-500`) and line heights.
      if (name && !/-\d+$/.test(name) && !name.includes('--')) found.add(name);
    }
    return [...found].sort();
  }
  return {
    colors: names('color').filter((name) => !name.startsWith('avatar-')),
    text: names('text').filter((name) => !name.includes('line-height')),
    shadow: names('shadow'),
    font: names('font').filter((name) => !name.includes('x-height')),
  };
}

/** Other files a page documents: the Table page has useSelection's props. */
const ALSO: Record<string, string[]> = {
  table: ['selection'],
};

const problems: string[] = [];
const files = new Map<string, string>();

for (const entry of DOCS) {
  if (!entry.load) {
    problems.push(`${entry.slug}: no page, so no agent docs`);
    continue;
  }
  blocks.seenProps.length = 0;
  const body = await pageText(entry.load);
  const head = `# ${entry.name}\n\n${entry.description}\n\n\`\`\`ts\n${fullImport(entry.file)}\n\`\`\`\n\nSource: \`src/${entry.file}.tsx\`. Page: ${SITE}/docs/${entry.slug}`;
  files.set(`${entry.slug}.md`, `${head}${body}\n`);

  // Each prop in the tables must be in the component's source.
  const paths = new Set<string>();
  for (const file of [entry.file, ...(ALSO[entry.slug] ?? [])]) {
    sourcesOf(file, paths);
  }
  const source = [...paths]
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  for (const name of blocks.seenProps) {
    const bare = name.replace(/\s*\(.*\)$/, '');
    if (bare.startsWith('aria-') || bare.startsWith('data-')) continue;
    if (INHERITED[entry.slug]?.includes(bare)) continue;
    if (!new RegExp(`\\b${bare}\\b`).test(source)) {
      problems.push(
        `${entry.slug}: the props table names "${name}", which src/${entry.file}.tsx does not have`,
      );
    }
  }
}

// A guide (the omuk command) has no import and no props to check.
for (const entry of GUIDES) {
  if (!entry.load) {
    problems.push(`${entry.slug}: no page, so no agent docs`);
    continue;
  }
  const body = await pageText(entry.load);
  const head = `# ${entry.name}\n\n${entry.description}\n\n\`\`\`bash\n${entry.line}\n\`\`\`\n\nSource: \`${entry.source}\`. Page: ${SITE}/docs/${entry.slug}`;
  files.set(`${entry.slug}.md`, `${head}${body}\n`);
}

const groups = [...new Set(DOCS.map((entry) => entry.group))];
const token = tokens();
const index = `# Omuk UI, for agents

React 19 components and design tokens for Tailwind CSS 4, built on native HTML. Version ${pkg.version}.
One file below for each component: its import, examples, props, keys and notes.

## Set up

Install the package (\`bun add @omuk/ui@${pkg.version}\`), or copy components into the app with \`npx @omuk/cli add <name>\`
(${GUIDES.map((entry) => `[${entry.name}](${entry.slug}.md)`).join(', ')}).
Load the tokens and fonts in the main stylesheet:

\`\`\`css
@import "tailwindcss";
@import "../node_modules/@omuk/ui/src/design/theme.css";
@import "../node_modules/@omuk/ui/src/design/fonts.css";
@source "../node_modules/@omuk/ui/src";
\`\`\`

## Rules

- Import each component from its own path: \`import { Button } from '@omuk/ui/button'\`. There is no index file.
  Components copied with \`omuk add\` import from the app's folder instead (for example \`@/components/ui/button\`).
- Style with the token classes below and Tailwind's spacing and size scale (\`gap-2\`, \`p-4\`, \`max-w-md\`). Write no
  hex, RGB, pixel or font-name value, and no arbitrary value (\`[…]\`) without a token in it.
- A component is controlled with \`value\` and \`onValueChange\` (\`checked\`, \`open\`), or keeps its own state with
  \`defaultValue\`. Each change callback gets the details as its second argument (\`@omuk/ui/change\`): \`reason\`,
  \`event\`, \`source\` (\`user\`, \`code\` or \`agent\`) and \`cancel()\`, which keeps the old value.
- To select many rows or list items, use \`useSelection\` (\`@omuk/ui/selection\`), not your own click handlers.
- To check a part you built for the keyboard and a screen reader, use \`checkA11y\` and \`checkKeys\` (\`@omuk/ui/a11y\`)
  in its tests.
- To drive a page yourself, ask for the agent bridge (\`@omuk/ui/agent\`): \`snapshot()\` lists the controls, and
  \`act()\` runs actions on them by name, with no screenshots.
- A \`Button\` is \`type="button"\` unless you set \`type="submit"\`.
- In a form, put each control in a \`Field\` with a \`FieldLabel\` (\`@omuk/ui/field\`).
- A modal or a confirmation goes through \`usePrompt\` (\`@omuk/ui/prompt\`), not Dialog in a feature.

## Tokens

The classes take these names: \`bg-<colour>\`, \`text-<colour>\`, \`border-<colour>\`, \`text-<size>\`,
\`rounded-<radius>\`, \`shadow-<shadow>\`, \`font-<font>\`. Light and dark mode use the same classes.

- Colours: ${token.colors.map((name) => `\`${name}\``).join(', ')}
- Text sizes: ${token.text.map((name) => `\`${name}\``).join(', ')}
- Radii: Tailwind's scale, \`sm\` 4, \`md\` 6, \`lg\` 8, \`xl\` 12. The outer corner is one size rounder than the inner one.
- Shadows: ${token.shadow.map((name) => `\`${name}\``).join(', ')}
- Fonts: ${token.font.map((name) => `\`${name}\``).join(', ')}

## Components
${groups
  .map((group) => {
    const lines = DOCS.filter(
      (entry) => entry.group === group && entry.load,
    ).map(
      (entry) =>
        `- [${entry.name}](${entry.slug}.md): ${entry.description} \`${importLine(entry)}\``,
    );
    return `\n### ${group}\n\n${lines.join('\n')}`;
  })
  .join('\n')}
`;
files.set('index.md', index);

if (check) {
  for (const [name, text] of files) {
    const path = join(out, name);
    if (!existsSync(path) || readFileSync(path, 'utf8') !== text) {
      problems.push(
        `agent-docs/${name} is out of date: run \`bun run agent-docs\``,
      );
    }
  }
  for (const name of existsSync(out) ? readdirSync(out) : []) {
    if (!files.has(name))
      problems.push(`agent-docs/${name} has no page: remove it`);
  }
} else {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const served = join(site, 'public', 'agent-docs');
  rmSync(served, { recursive: true, force: true });
  mkdirSync(served, { recursive: true });
  for (const [name, text] of files) {
    await Bun.write(join(out, name), text);
    await Bun.write(join(served, name), text);
  }
  // llms.txt points at the served files.
  await Bun.write(
    join(site, 'public', 'llms.txt'),
    index.replace(/\]\(([a-z-]+\.md)\)/g, `](${SITE}/agent-docs/$1)`),
  );
  console.log(`agent docs: ${files.size} files → ${out}`);
}

if (problems.length) {
  console.error(problems.map((problem) => `agent-docs: ${problem}`).join('\n'));
  process.exit(1);
}
