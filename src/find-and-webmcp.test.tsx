// Two progressive enhancements: a tab panel that the browser's Find in
// page can open (hidden="until-found"), and the agent bridge given to the
// browser's own agent through WebMCP. Each must do nothing harmful where
// the browser lacks the feature. The DOM comes from scripts/test-dom.ts.
import { afterEach, expect, test } from 'bun:test';
import type { ReactNode } from 'react';

let unmount: (() => Promise<void>) | null = null;
afterEach(async () => {
  await unmount?.();
  unmount = null;
  document.body.innerHTML = '';
});

async function draw(node: ReactNode) {
  const { act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => root.render(node));
  unmount = () => act(async () => root.unmount());
}

async function tabs() {
  const { Tabs, TabsContent, TabsList, TabsTrigger } = await import('./tabs');
  await draw(
    <Tabs defaultValue="one">
      <TabsList aria-label="Sections">
        <TabsTrigger value="one">One</TabsTrigger>
        <TabsTrigger value="two">Two</TabsTrigger>
      </TabsList>
      <TabsContent value="one" hiddenUntilFound>
        First panel
      </TabsContent>
      <TabsContent value="two" hiddenUntilFound>
        Second panel, with the word zebra
      </TabsContent>
    </Tabs>,
  );
  return [...document.querySelectorAll<HTMLElement>('[role=tabpanel]')];
}

/** As a browser that has Find in page for hidden content (Chrome). */
async function withBeforematch(run: () => Promise<void>) {
  Object.defineProperty(HTMLElement.prototype, 'onbeforematch', {
    value: null,
    configurable: true,
    writable: true,
  });
  try {
    await run();
  } finally {
    delete (HTMLElement.prototype as { onbeforematch?: unknown }).onbeforematch;
  }
}

test('tabs: a hidden panel is "until-found", and a match selects its tab', async () => {
  await withBeforematch(async () => {
    const [one, two] = await tabs();
    expect(one?.hasAttribute('hidden')).toBe(false);
    expect(two?.getAttribute('hidden')).toBe('until-found');
    // Find in page matched "zebra": the browser fires beforematch.
    const { act } = await import('react');
    await act(async () => {
      two?.dispatchEvent(new Event('beforematch', { bubbles: true }));
    });
    const selected = document.querySelector('[role=tab][aria-selected=true]');
    expect(selected?.textContent).toBe('Two');
    expect(two?.hasAttribute('hidden')).toBe(false);
    expect(one?.getAttribute('hidden')).toBe('until-found');
  });
});

test('tabs: without the feature (Safari), a hidden panel is plain hidden', async () => {
  const [one, two] = await tabs();
  expect(one?.hasAttribute('hidden')).toBe(false);
  expect(two?.getAttribute('hidden')).toBe('');
  // The panel stays on the page, as with keepMounted.
  expect(two?.textContent).toContain('zebra');
});

type Tool = {
  name: string;
  description: string;
  inputSchema: object;
  execute: (input: Record<string, unknown>) => Promise<{
    content: { type: string; text: string }[];
  }>;
};

test('WebMCP: the bridge is three tools, and the tools work', async () => {
  const { Switch } = await import('./switch');
  await draw(<Switch aria-label="Lock production" />);
  const tools = new Map<string, Tool>();
  const context = {
    registerTool(tool: Tool) {
      tools.set(tool.name, tool);
    },
    unregisterTool(name: string) {
      tools.delete(name);
    },
  };
  Object.assign(document, { modelContext: context });
  try {
    const { createAgent, exposeAgent } = await import('./agent');
    const remove = exposeAgent(createAgent());
    expect([...tools.keys()]).toEqual([
      'page_snapshot',
      'page_act',
      'page_undo',
    ]);
    const snapshot = await tools.get('page_snapshot')?.execute({});
    expect(JSON.parse(snapshot?.content[0]?.text ?? '')).toContainEqual(
      expect.objectContaining({ ref: 'Lock production', value: false }),
    );
    const { act } = await import('react');
    let ran: { content: { text: string }[] } | undefined;
    await act(async () => {
      ran = await tools.get('page_act')?.execute({
        steps: [{ ref: 'Lock production', action: 'setChecked', args: [true] }],
      });
    });
    expect(JSON.parse(ran?.content[0]?.text ?? '').ok).toBe(true);
    expect(
      document.querySelector('[role=switch]')?.getAttribute('aria-checked'),
    ).toBe('true');
    if (remove) remove();
    expect(tools.size).toBe(0);
  } finally {
    delete (document as { modelContext?: unknown }).modelContext;
  }
});

test('WebMCP: older Chrome builds have it on navigator', async () => {
  const names: string[] = [];
  Object.assign(navigator, {
    modelContext: {
      registerTool(tool: Tool) {
        names.push(tool.name);
      },
    },
  });
  try {
    const { createAgent, exposeAgent } = await import('./agent');
    expect(exposeAgent(createAgent(), { prefix: 'settings' })).toBeFunction();
    expect(names).toEqual([
      'settings_snapshot',
      'settings_act',
      'settings_undo',
    ]);
  } finally {
    delete (navigator as { modelContext?: unknown }).modelContext;
  }
});

test('WebMCP: without it, exposeAgent does nothing', async () => {
  const { createAgent, exposeAgent } = await import('./agent');
  expect(exposeAgent(createAgent())).toBe(false);
});
