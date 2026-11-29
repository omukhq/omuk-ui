import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { PropRow } from '../src/docs/blocks';

// The same blocks as src/docs/blocks.tsx, but each one draws Markdown text
// for agent-docs.ts, not the page. Each piece of text sits between two
// markers; agent-docs.ts keeps only that text, so anything else the page
// draws (a playground, the Toaster) is dropped.

export const START = '\u0001';
export const END = '\u0002';

function md(text: string) {
  return `${START}${text}${END}`;
}

/** A description or a note as Markdown: `<code>` becomes backticks. */
function text(node: ReactNode) {
  if (typeof node === 'string') return node;
  return renderToStaticMarkup(node)
    .replace(/<code[^>]*>(.*?)<\/code>/g, '`$1`')
    .replace(/<[^>]+>/g, '');
}

function cell(value: string) {
  return value.replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

export function DocSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  // The playground is for people: it changes props live. Its code is the
  // same as the examples'.
  if (title === 'Playground') return null;
  const lede = description ? `\n\n${text(description)}` : '';
  return (
    <>
      {md(`\n\n## ${title}${lede}`)}
      {children}
    </>
  );
}

export function Example({ source }: { source: string; children?: ReactNode }) {
  return md(`\n\n\`\`\`tsx\n${source.trim()}\n\`\`\``);
}

export function CodeView({ code }: { code: string }) {
  return md(`\n\n\`\`\`tsx\n${code.trim()}\n\`\`\``);
}

/** The props each page's tables name, for agent-docs.ts to check. */
export const seenProps: string[] = [];

export function PropsTable({ rows }: { rows: PropRow[] }) {
  seenProps.push(...rows.map((row) => row.name));
  const lines = rows.map(
    (row) =>
      `| \`${cell(row.name)}\` | \`${cell(row.type)}\` | ${row.default ? `\`${cell(row.default)}\`` : ''} | ${cell(text(row.description))} |`,
  );
  return md(
    `\n\n| Prop | Type | Default | What it does |\n|---|---|---|---|\n${lines.join('\n')}`,
  );
}

export function KeysTable({ rows }: { rows: [string, string][] }) {
  const lines = rows.map(([keys, action]) => {
    const combo = keys
      .split(' + ')
      .map((key) => `\`${key}\``)
      .join(' + ');
    return `- ${combo}: ${action}`;
  });
  return md(`\n\n${lines.join('\n')}`);
}

export function Notes({ items }: { items: ReactNode[] }) {
  return md(`\n\n${items.map((item) => `- ${text(item)}`).join('\n')}`);
}

export function ImportLine({ code }: { code: string }) {
  return md(`\n\n\`\`\`ts\n${code}\n\`\`\``);
}
