// A bridge for AI agents: an agent reads the controls on the page and runs
// actions on them, with no screenshots and no clicks by position.
//
//   const agent = createAgent({ allow: (step) => step.action !== 'press' });
//   agent.snapshot();  // [{ ref: 'Project name', role: 'textbox', value: '', actions: ['setValue', 'clear'] }, …]
//   await agent.act({ steps: [{ ref: 'Project name', action: 'setValue', args: ['Atlas'] }] });
//   await agent.undo();
//
// It reads the page as a screen reader does (the names and roles of
// a11y.ts) and acts as a person does (a click, typed text), so it works on
// every component of the kit and on the app's own parts, and no component
// carries any code for it. Each action runs inside withSource('agent'):
// each change callback gets `source: 'agent'` in its details, and can
// cancel the change. Load it only where an agent works: it is its own
// export (@omuk/ui/agent), in no component's bundle.

import { accessibleName, isHidden } from './a11y';
import { withSource } from './change';

export type AgentValue = string | boolean | string[] | null;

export type AgentControl = {
  /** How a step names the control: its name, made unique on the page. */
  ref: string;
  role: string;
  name: string;
  value?: AgentValue;
  /** The choices: the radios of a group, the tabs, a list's options. */
  options?: string[];
  disabled?: boolean;
  expanded?: boolean;
  invalid?: boolean;
  /** What a step can do with the control. */
  actions: string[];
};

export type AgentStep = { ref: string; action: string; args?: unknown[] };

export type AgentResult = {
  ref: string;
  action: string;
  ok: boolean;
  /** Why the step did nothing: a refusal, an unknown ref or action. */
  error?: string;
  before?: AgentValue;
  after?: AgentValue;
};

type AgentOptions = {
  /** Where the controls are. The whole page by default. */
  root?: ParentNode;
  /**
   * The app's rule: return false to refuse a step. It sees the step and
   * the control as the agent saw it.
   */
  allow?: (
    step: AgentStep & { control: AgentControl },
  ) => boolean | Promise<boolean>;
};

type Found = { control: AgentControl; element: HTMLElement };

const TEXT_INPUTS =
  'input:not([type]), input[type=text], input[type=email], input[type=search], input[type=url], input[type=tel], input[type=password], input[type=number], textarea, [role=textbox]';

/** Items of a group that the group stands for: they are not listed alone. */
const GROUPED =
  '[role=radiogroup] [role=radio], [role=tablist] [role=tab], [role=listbox] [role=option], [role=menu] [role=menuitem], [role=menu] [role=menuitemcheckbox], [role=menu] [role=menuitemradio]';

const CANDIDATES = [
  '[role=radiogroup]',
  '[role=tablist]',
  '[role=listbox]',
  '[role=menu]',
  '[role=combobox]',
  '[role=checkbox]',
  '[role=switch]',
  'input[type=checkbox]',
  TEXT_INPUTS,
  'select',
  'button',
  'a[href]',
  '[role=button]',
  '[role=dialog]',
  '[role=alertdialog]',
  'dialog[open]',
].join(', ');

function isOff(element: Element) {
  return (
    element.hasAttribute('disabled') ||
    element.getAttribute('aria-disabled') === 'true'
  );
}

function items(element: Element, selector: string) {
  return [...element.querySelectorAll<HTMLElement>(selector)].filter(
    (item) => !isHidden(item),
  );
}

/** The list a combobox or a menu button controls, while it is open. */
function controlled(element: Element) {
  const id = element.getAttribute('aria-controls');
  return id ? element.ownerDocument.getElementById(id) : null;
}

/** A list that a combobox drives: the combobox stands for it. */
function isDriven(list: Element) {
  return (
    list.id !== '' &&
    list.ownerDocument.querySelector(
      `[role=combobox][aria-controls~="${CSS.escape(list.id)}"]`,
    ) !== null
  );
}

/** The control a person sees, as the agent should read it. */
function read(element: HTMLElement): AgentControl | null {
  const role =
    element.getAttribute('role') ??
    (element.matches('dialog')
      ? 'dialog'
      : element.matches('select')
        ? 'select'
        : element.matches('input[type=checkbox]')
          ? 'checkbox'
          : element.matches(TEXT_INPUTS)
            ? 'textbox'
            : element.matches('a[href]')
              ? 'link'
              : 'button');
  const name = accessibleName(element);
  const base = {
    ref: '',
    role,
    name,
    ...(isOff(element) ? { disabled: true } : {}),
    ...(element.getAttribute('aria-invalid') === 'true'
      ? { invalid: true }
      : {}),
  };
  const off = isOff(element);
  switch (role) {
    case 'radiogroup':
    case 'tablist': {
      const item = role === 'radiogroup' ? '[role=radio]' : '[role=tab]';
      const state = role === 'radiogroup' ? 'aria-checked' : 'aria-selected';
      const all = items(element, item);
      const chosen = all.find((each) => each.getAttribute(state) === 'true');
      return {
        ...base,
        value: chosen ? accessibleName(chosen) : null,
        options: all.map((each) => accessibleName(each)),
        actions: off ? [] : ['setValue'],
      };
    }
    case 'listbox': {
      if (isDriven(element)) return null;
      const all = items(element, '[role=option]');
      const many = element.getAttribute('aria-multiselectable') === 'true';
      const chosen = all
        .filter((each) => each.getAttribute('aria-selected') === 'true')
        .map((each) => accessibleName(each));
      return {
        ...base,
        value: many ? chosen : (chosen[0] ?? null),
        options: all.map((each) => accessibleName(each)),
        actions: off ? [] : many ? ['setValue', 'toggle'] : ['setValue'],
      };
    }
    case 'menu':
      return {
        ...base,
        options: items(
          element,
          '[role=menuitem], [role=menuitemcheckbox], [role=menuitemradio]',
        ).map((each) => accessibleName(each)),
        actions: ['choose'],
      };
    case 'combobox': {
      const expanded = element.getAttribute('aria-expanded') === 'true';
      const list = expanded ? controlled(element) : null;
      const options = list
        ? items(list, '[role=option]').map((each) => accessibleName(each))
        : undefined;
      const typed = element.matches('input, textarea');
      return {
        ...base,
        value: typed
          ? (element as HTMLInputElement).value
          : (element.textContent ?? '').trim(),
        expanded,
        ...(options ? { options } : {}),
        actions: off ? [] : typed ? ['setValue', 'choose'] : ['choose'],
      };
    }
    case 'checkbox':
    case 'switch': {
      const state = element.matches('input')
        ? (element as HTMLInputElement).checked
        : element.getAttribute('aria-checked') === 'true';
      return {
        ...base,
        value: state,
        actions: off ? [] : ['setChecked', 'toggle'],
      };
    }
    case 'textbox':
      return {
        ...base,
        value: (element as HTMLInputElement).value ?? element.textContent,
        actions: off ? [] : ['setValue', 'clear'],
      };
    case 'select': {
      const select = element as HTMLSelectElement;
      return {
        ...base,
        value: select.selectedOptions[0]?.text ?? null,
        options: [...select.options].map((option) => option.text),
        actions: off ? [] : ['setValue'],
      };
    }
    case 'dialog':
    case 'alertdialog':
      return { ...base, actions: ['close'] };
    default: {
      const popup = element.getAttribute('aria-haspopup');
      const expanded = element.getAttribute('aria-expanded');
      return {
        ...base,
        ...(expanded !== null ? { expanded: expanded === 'true' } : {}),
        actions: off ? [] : popup === 'menu' ? ['press', 'choose'] : ['press'],
      };
    }
  }
}

/** Every control in `root`, in page order, each with a unique ref. */
function find(root: ParentNode): Found[] {
  const found: Found[] = [];
  const seen = new Map<string, number>();
  for (const element of root.querySelectorAll<HTMLElement>(CANDIDATES)) {
    if (isHidden(element) || element.matches(GROUPED)) continue;
    const control = read(element);
    if (!control) continue;
    const base = control.name || control.role;
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    control.ref = count === 1 ? base : `${base} (${count})`;
    found.push({ control, element });
  }
  return found;
}

/** Lets React draw what a step changed, and a popup open. */
function settle() {
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

function click(element: HTMLElement, init: MouseEventInit = {}) {
  withSource('agent', () => {
    if (Object.keys(init).length === 0) element.click();
    else {
      element.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, ...init }),
      );
    }
  });
}

/** Types into a field as a person would: React reads the native value. */
function type(element: HTMLElement, text: string) {
  const proto =
    element instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  withSource('agent', () => {
    element.focus();
    if (element.matches('input, textarea')) setter?.call(element, text);
    else element.textContent = text;
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

/** The item named `name` (or, failing that, starting with it). */
function byName(list: HTMLElement[], name: string) {
  const wanted = name.trim().toLowerCase();
  return (
    list.find((item) => accessibleName(item).toLowerCase() === wanted) ??
    list.find((item) => accessibleName(item).toLowerCase().startsWith(wanted))
  );
}

/** The newest open menu: the one a menu button just opened. */
function openMenu(trigger: HTMLElement) {
  const own = controlled(trigger);
  if (own?.matches('[role=menu]')) return own;
  const menus = [
    ...trigger.ownerDocument.querySelectorAll<HTMLElement>('[role=menu]'),
  ].filter((menu) => !isHidden(menu));
  return menus.at(-1) ?? null;
}

async function run(found: Found, step: AgentStep): Promise<string | null> {
  const { control, element } = found;
  const [arg] = step.args ?? [];
  switch (step.action) {
    case 'press':
      click(element);
      return null;
    case 'toggle':
      if (control.role === 'listbox') {
        const item = byName(items(element, '[role=option]'), String(arg ?? ''));
        if (!item) return `no option "${String(arg)}"`;
        // A click with no presses: Space on an option adds or removes it.
        click(item, { detail: 0 });
        return null;
      }
      click(element);
      return null;
    case 'setChecked':
      if (control.value !== Boolean(arg)) click(element);
      return null;
    case 'clear':
      type(element, '');
      return null;
    case 'close': {
      const close = byName(items(element, 'button'), 'close');
      if (close) click(close);
      else {
        withSource('agent', () => {
          element.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
          );
        });
      }
      return null;
    }
    case 'setValue':
      return setValue(found, arg);
    case 'choose':
      return choose(found, String(arg ?? ''));
    default:
      return `"${control.ref}" cannot ${step.action}`;
  }
}

async function setValue(found: Found, arg: unknown): Promise<string | null> {
  const { control, element } = found;
  switch (control.role) {
    case 'radiogroup':
    case 'tablist': {
      const item = byName(
        items(
          element,
          control.role === 'radiogroup' ? '[role=radio]' : '[role=tab]',
        ),
        String(arg),
      );
      if (!item) return `no choice "${String(arg)}"`;
      click(item);
      return null;
    }
    case 'listbox': {
      const wanted = (Array.isArray(arg) ? arg : [arg]).map(String);
      const all = items(element, '[role=option]');
      const many = control.actions.includes('toggle');
      if (!many) {
        const item = byName(all, wanted[0] ?? '');
        if (!item) return `no option "${wanted[0]}"`;
        click(item);
        return null;
      }
      for (const option of all) {
        const name = accessibleName(option);
        const on = option.getAttribute('aria-selected') === 'true';
        const want = wanted.some(
          (each) => each.toLowerCase() === name.toLowerCase(),
        );
        if (on !== want) {
          click(option, { detail: 0 });
          await settle();
        }
      }
      return null;
    }
    case 'select': {
      const select = element as HTMLSelectElement;
      const option = [...select.options].find(
        (each) => each.text === String(arg),
      );
      if (!option) return `no option "${String(arg)}"`;
      withSource('agent', () => {
        select.value = option.value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      });
      return null;
    }
    case 'textbox':
    case 'combobox':
      if (!element.matches('input, textarea, [role=textbox]')) {
        return choose(found, String(arg));
      }
      type(element, String(arg ?? ''));
      return null;
    default:
      return `"${control.ref}" has no value to set`;
  }
}

/** Picks an option of a combobox or an item of a menu, opening it first. */
async function choose(found: Found, name: string): Promise<string | null> {
  const { control, element } = found;
  if (control.role === 'menu') {
    const item = byName(
      items(
        element,
        '[role=menuitem], [role=menuitemcheckbox], [role=menuitemradio]',
      ),
      name,
    );
    if (!item) return `no item "${name}"`;
    click(item);
    return null;
  }
  if (control.role === 'combobox' && element.matches('input, textarea')) {
    type(element, name);
  } else if (element.getAttribute('aria-expanded') !== 'true') {
    click(element);
  }
  await settle();
  const list =
    control.role === 'combobox' ? controlled(element) : openMenu(element);
  if (!list) return `"${control.ref}" did not open`;
  const item = byName(
    items(
      list,
      '[role=option], [role=menuitem], [role=menuitemcheckbox], [role=menuitemradio]',
    ),
    name,
  );
  if (!item) return `no choice "${name}"`;
  click(item);
  return null;
}

/** The action that puts a control back to `value`, for undo. */
function inverse(control: AgentControl, value: AgentValue): AgentStep | null {
  if (value === undefined) return null;
  switch (control.role) {
    case 'checkbox':
    case 'switch':
      return { ref: control.ref, action: 'setChecked', args: [value] };
    case 'textbox':
    case 'radiogroup':
    case 'tablist':
    case 'listbox':
    case 'select':
      return { ref: control.ref, action: 'setValue', args: [value] };
    case 'combobox':
      return control.actions.includes('setValue')
        ? { ref: control.ref, action: 'setValue', args: [value] }
        : { ref: control.ref, action: 'choose', args: [value] };
    default:
      return null;
  }
}

export function createAgent({ root = document, allow }: AgentOptions = {}) {
  /** What the agent changed, newest last, with the value before. */
  const history: { step: AgentStep; undo: AgentStep }[] = [];

  function snapshot(): AgentControl[] {
    return find(root).map((found) => found.control);
  }

  async function step(next: AgentStep, record: boolean): Promise<AgentResult> {
    const result: AgentResult = {
      ref: next.ref,
      action: next.action,
      ok: false,
    };
    const found = find(root).find((each) => each.control.ref === next.ref);
    if (!found) return { ...result, error: `no control "${next.ref}"` };
    if (!found.control.actions.includes(next.action)) {
      return {
        ...result,
        error: `"${next.ref}" cannot ${next.action}; it can ${found.control.actions.join(', ') || 'nothing'}`,
      };
    }
    if (allow && !(await allow({ ...next, control: found.control }))) {
      return { ...result, error: 'refused by the app' };
    }
    const before = found.control.value;
    const error = await run(found, next);
    await settle();
    if (error) return { ...result, error, before };
    const after = find(root).find((each) => each.control.ref === next.ref)
      ?.control.value;
    const undo = inverse(found.control, before ?? null);
    const changed = JSON.stringify(before) !== JSON.stringify(after);
    if (record && undo && changed) history.push({ step: next, undo });
    return { ...result, ok: true, before, after };
  }

  /** Runs the steps in order; it stops at the first one that fails. */
  async function act({ steps }: { steps: AgentStep[] }) {
    const results: AgentResult[] = [];
    for (const next of steps) {
      const result = await step(next, true);
      results.push(result);
      if (!result.ok) break;
    }
    return { results, ok: results.every((result) => result.ok) };
  }

  /** Puts back the value of the agent's last change. */
  async function undo() {
    const last = history.pop();
    if (!last) return { ok: false, error: 'nothing to undo' };
    return step(last.undo, false);
  }

  return {
    snapshot,
    act,
    undo,
    /** The agent's changes so far, newest last. */
    get history() {
      return history.map((entry) => entry.step);
    },
  };
}

export type Agent = ReturnType<typeof createAgent>;

/** A tool as WebMCP's registerTool takes it (the draft of November 2026). */
type WebMcpTool = {
  name: string;
  description: string;
  inputSchema: object;
  execute: (input: Record<string, unknown>) => Promise<unknown>;
};

type ModelContext = {
  registerTool: (tool: WebMcpTool) => unknown;
  unregisterTool?: (name: string) => unknown;
};

/**
 * The browser's WebMCP entry point: `document.modelContext` now,
 * `navigator.modelContext` in older Chrome builds. None in most browsers.
 */
function modelContext(): ModelContext | null {
  const holders = [
    typeof document === 'undefined' ? undefined : document,
    typeof navigator === 'undefined' ? undefined : navigator,
  ] as ({ modelContext?: ModelContext } | undefined)[];
  for (const holder of holders) {
    if (typeof holder?.modelContext?.registerTool === 'function') {
      return holder.modelContext;
    }
  }
  return null;
}

/** An MCP tool result: the value as JSON text. */
function reply(value: unknown) {
  return { content: [{ type: 'text', text: JSON.stringify(value) }] };
}

/**
 * Gives the bridge to the browser's own agent through WebMCP, as three
 * tools: page_snapshot, page_act and page_undo. A progressive enhancement:
 * where the browser has no WebMCP (most do not, in 2026), it does nothing
 * and returns false. Call the returned function to take the tools back.
 */
export function exposeAgent(
  agent: Agent,
  { prefix = 'page' }: { prefix?: string } = {},
): false | (() => void) {
  const context = modelContext();
  if (!context) return false;
  const tools: WebMcpTool[] = [
    {
      name: `${prefix}_snapshot`,
      description:
        'List the controls on this page: each one’s ref, role, name, value, options and the actions it takes.',
      inputSchema: { type: 'object', properties: {} },
      async execute() {
        return reply(agent.snapshot());
      },
    },
    {
      name: `${prefix}_act`,
      description: `Run actions on the page’s controls, in order; it stops at the first one that fails. Take the refs and actions from ${prefix}_snapshot.`,
      inputSchema: {
        type: 'object',
        properties: {
          steps: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                ref: { type: 'string' },
                action: {
                  type: 'string',
                  enum: [
                    'press',
                    'setValue',
                    'clear',
                    'setChecked',
                    'toggle',
                    'choose',
                    'close',
                  ],
                },
                args: { type: 'array' },
              },
              required: ['ref', 'action'],
            },
          },
        },
        required: ['steps'],
      },
      async execute(input) {
        const steps = Array.isArray(input.steps)
          ? (input.steps as AgentStep[])
          : [];
        return reply(await agent.act({ steps }));
      },
    },
    {
      name: `${prefix}_undo`,
      description: `Put back the value of the last change made with ${prefix}_act.`,
      inputSchema: { type: 'object', properties: {} },
      async execute() {
        return reply(await agent.undo());
      },
    },
  ];
  for (const tool of tools) context.registerTool(tool);
  return () => {
    for (const tool of tools) context.unregisterTool?.(tool.name);
  };
}
