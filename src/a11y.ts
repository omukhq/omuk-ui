// Checks for the keyboard and the screen reader, on a drawn DOM: each one
// reads the page as a screen reader and the Tab key would, and returns the
// problems it finds. The kit runs them on every component (a11y.test.tsx);
// an app can run them on its own parts:
//
//   expect(checkA11y(container)).toEqual([]);
//   expect(await checkKeys(container, { act })).toEqual([]);
//
// They do not replace a pass with a real screen reader (VoiceOver): they
// catch a lost name, a broken link between parts, a lost key.

export type Problem = {
  /** The rule's name, for example 'name' or 'one-tab-stop'. */
  rule: string;
  message: string;
  /** The start of the element's HTML, to find it. */
  element: string;
};

/** Elements a person can act on, and the containers that need a name. */
const INTERACTIVE = [
  'button',
  'a[href]',
  'input:not([type=hidden])',
  'select',
  'textarea',
  '[role=button]',
  '[role=checkbox]',
  '[role=switch]',
  '[role=radio]',
  '[role=tab]',
  '[role=option]',
  '[role=menuitem]',
  '[role=menuitemcheckbox]',
  '[role=menuitemradio]',
  '[role=combobox]',
  '[role=slider]',
  '[role=spinbutton]',
  '[role=textbox]',
  '[role=listbox]',
  '[role=radiogroup]',
  '[role=dialog]',
  '[role=alertdialog]',
  'dialog[open]',
].join(', ');

/** Roles whose state a screen reader reads, and the attribute it reads. */
const STATE: Record<string, string> = {
  checkbox: 'aria-checked',
  switch: 'aria-checked',
  radio: 'aria-checked',
  menuitemcheckbox: 'aria-checked',
  menuitemradio: 'aria-checked',
  tab: 'aria-selected',
};

/** Roles that must sit inside another role. */
const CONTEXT: Record<string, string> = {
  tab: '[role=tablist]',
  option: '[role=listbox], datalist, select',
  menuitem: '[role=menu], [role=menubar]',
  menuitemcheckbox: '[role=menu], [role=menubar]',
  menuitemradio: '[role=menu], [role=menubar]',
  radio: '[role=radiogroup]',
};

const REFERENCES = [
  'aria-labelledby',
  'aria-describedby',
  'aria-controls',
  'aria-activedescendant',
  'aria-owns',
  'aria-errormessage',
];

function describe(element: Element) {
  const html = element.outerHTML;
  const open = html.slice(0, html.indexOf('>') + 1);
  return open.length > 120 ? `${open.slice(0, 117)}...` : open;
}

/** Not seen by a screen reader: hidden, inert, or under aria-hidden. */
export function isHidden(element: Element) {
  return (
    element.closest('[hidden], [inert], [aria-hidden=true]') !== null ||
    (element instanceof HTMLDialogElement && !element.open)
  );
}

function roleOf(element: Element) {
  return element.getAttribute('role') ?? '';
}

function textOf(element: Element): string {
  if (isHidden(element) && element.getAttribute('aria-hidden') === 'true') {
    return '';
  }
  return (element.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/**
 * The name a screen reader gives the element, in the order of the rules
 * (accname): aria-labelledby, aria-label, a label, the content, the title.
 * Simplified: enough to tell a named element from a nameless one.
 */
export function accessibleName(element: Element): string {
  const document = element.ownerDocument;
  const labelledby = element.getAttribute('aria-labelledby');
  if (labelledby) {
    const text = labelledby
      .split(/\s+/)
      .map((id) => document.getElementById(id))
      .map((node) => (node ? textOf(node) : ''))
      .join(' ')
      .trim();
    if (text) return text;
  }
  const label = element.getAttribute('aria-label')?.trim();
  if (label) return label;
  if (element.id) {
    const forLabel = document.querySelector(
      `label[for="${CSS.escape(element.id)}"]`,
    );
    if (forLabel && textOf(forLabel)) return textOf(forLabel);
  }
  const wrapping = element.closest('label');
  if (wrapping && textOf(wrapping)) return textOf(wrapping);
  // A field, a list or a dialog takes no name from what is inside it.
  const fromContent =
    !['INPUT', 'SELECT', 'TEXTAREA', 'DIALOG'].includes(element.tagName) &&
    ![
      'listbox',
      'radiogroup',
      'dialog',
      'alertdialog',
      'combobox',
      'textbox',
    ].includes(roleOf(element));
  if (fromContent) {
    // An image with alt text names the element it sits in.
    const alt = [...element.querySelectorAll('img[alt]')]
      .map((img) => img.getAttribute('alt'))
      .join(' ')
      .trim();
    const text = textOf(element) || alt;
    if (text) return text;
  }
  const placeholder = element.getAttribute('placeholder')?.trim();
  if (placeholder) return placeholder;
  return element.getAttribute('title')?.trim() ?? '';
}

/**
 * The field that drives a list with aria-activedescendant (a combobox, a
 * command menu): the focus stays in it, so the list has no Tab stop.
 */
function drivingField(widget: Element) {
  if (widget.hasAttribute('aria-activedescendant')) return widget;
  if (!widget.id) return null;
  return widget.ownerDocument.querySelector(
    // A select-only combobox (a button) moves the focus into its list
    // instead: only a text field drives the list from where it is.
    `input[role=combobox][aria-controls~="${CSS.escape(widget.id)}"], [aria-activedescendant][aria-controls~="${CSS.escape(widget.id)}"]`,
  );
}

function inside(root: ParentNode, selector: string) {
  const own = root instanceof Element && root.matches(selector) ? [root] : [];
  return [...own, ...root.querySelectorAll(selector)].filter(
    (element) => !isHidden(element),
  );
}

/**
 * The rules a screen reader and the Tab key need, on everything inside
 * `root` that is not hidden. An empty list means no problem found.
 */
export function checkA11y(root: ParentNode): Problem[] {
  const problems: Problem[] = [];
  function report(rule: string, element: Element, message: string) {
    problems.push({ rule, message, element: describe(element) });
  }
  const document =
    root instanceof Document ? root : (root as Node).ownerDocument;
  if (!document) return problems;

  for (const element of inside(root, INTERACTIVE)) {
    if (!accessibleName(element)) {
      report('name', element, 'It has no name for a screen reader.');
    }
  }

  for (const element of inside(root, '[id]')) {
    const twins = document.querySelectorAll(`[id="${CSS.escape(element.id)}"]`);
    if (twins.length > 1) {
      report('unique-id', element, `The id "${element.id}" is used twice.`);
    }
  }

  const referring = REFERENCES.map((name) => `[${name}]`).join(', ');
  for (const element of inside(root, `${referring}, label[for]`)) {
    for (const name of [...REFERENCES, 'for']) {
      const value = element.getAttribute(name);
      if (!value) continue;
      for (const id of value.split(/\s+/)) {
        if (!document.getElementById(id)) {
          report(
            'reference',
            element,
            `${name} points to "${id}", which is not on the page.`,
          );
        }
      }
    }
  }

  for (const [role, attribute] of Object.entries(STATE)) {
    for (const element of inside(root, `[role=${role}]`)) {
      if (!element.hasAttribute(attribute)) {
        report('state', element, `A ${role} needs ${attribute}.`);
      }
    }
  }
  for (const list of inside(
    root,
    '[role=listbox][aria-multiselectable=true]',
  )) {
    for (const option of inside(list, '[role=option]')) {
      if (!option.hasAttribute('aria-selected')) {
        report(
          'state',
          option,
          'An option in a list of many needs aria-selected.',
        );
      }
    }
  }

  for (const [role, parent] of Object.entries(CONTEXT)) {
    for (const element of inside(root, `[role=${role}]`)) {
      if (!element.parentElement?.closest(parent)) {
        report('context', element, `A ${role} must be inside ${parent}.`);
      }
    }
  }

  // A composite widget is one Tab stop: its items move with the arrows.
  const composites = [
    ['[role=tablist]', '[role=tab]'],
    ['[role=radiogroup]', '[role=radio]'],
    ['[role=listbox]', '[role=option]'],
    [
      '[role=menu]',
      '[role=menuitem], [role=menuitemcheckbox], [role=menuitemradio]',
    ],
  ] as const;
  for (const [container, item] of composites) {
    for (const widget of inside(root, container)) {
      // A list that keeps the focus on a field (aria-activedescendant)
      // has no Tab stop in it.
      if (drivingField(widget)) continue;
      const items = inside(widget, item).filter(
        (each) =>
          !each.hasAttribute('disabled') &&
          each.getAttribute('aria-disabled') !== 'true',
      );
      if (items.length === 0) continue;
      const stops = items.filter(
        (each) => (each as HTMLElement).tabIndex === 0,
      );
      const noneChecked =
        container === '[role=radiogroup]' &&
        !items.some((each) => each.getAttribute('aria-checked') === 'true');
      // A menu, or a list in a popup, takes the focus when it opens; a
      // radio group with nothing picked lets Tab reach each radio, as
      // native radios do.
      const inPopup =
        container === '[role=menu]' || widget.closest('[popover]') !== null;
      const allowed = inPopup || noneChecked ? 'at most' : 'exactly';
      if (stops.length > 1 && !noneChecked) {
        report(
          'one-tab-stop',
          widget,
          `${stops.length} items are Tab stops; ${allowed} one must be.`,
        );
      }
      if (stops.length === 0 && allowed === 'exactly') {
        report(
          'one-tab-stop',
          widget,
          'No item is a Tab stop: the Tab key skips the widget.',
        );
      }
    }
  }

  for (const trigger of inside(
    root,
    '[aria-haspopup]:not([aria-haspopup=false])',
  )) {
    if (!trigger.hasAttribute('aria-expanded')) {
      report(
        'popup',
        trigger,
        'A button that opens a popup needs aria-expanded.',
      );
    }
  }

  for (const dialog of inside(
    root,
    '[role=dialog], [role=alertdialog], dialog[open]',
  )) {
    if (!accessibleName(dialog)) {
      report(
        'name',
        dialog,
        'A dialog needs a name: its title, through aria-labelledby.',
      );
    }
  }

  // Only on a field: a screen reader reads aria-invalid on nothing else (a
  // one-time code's boxes carry it for their look only).
  const invalid = inside(root, '[aria-invalid=true]').filter((element) =>
    element.matches(INTERACTIVE),
  );
  for (const field of invalid) {
    const explained =
      field.hasAttribute('aria-describedby') ||
      field.hasAttribute('aria-errormessage');
    if (!explained) {
      report(
        'error',
        field,
        'An invalid field needs its error message, through aria-describedby.',
      );
    }
  }

  // The same element can break a rule once only.
  const seen = new Set<string>();
  return problems.filter((problem) => {
    const key = `${problem.rule}|${problem.element}|${problem.message}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

type Act = (run: () => void | Promise<void>) => unknown;

/**
 * Presses the keys of each composite widget (tabs, radios, a list, a
 * menu): the forward arrow must move the focus to another item, and Home
 * to the first. `act` is React's, so the component draws between keys.
 */
export async function checkKeys(
  root: ParentNode,
  { act = (run) => run() }: { act?: Act } = {},
): Promise<Problem[]> {
  const problems: Problem[] = [];
  const widgets = [
    { container: '[role=tablist]', item: '[role=tab]', home: true },
    { container: '[role=radiogroup]', item: '[role=radio]', home: false },
    { container: '[role=listbox]', item: '[role=option]', home: true },
    {
      container: '[role=menu]',
      item: '[role=menuitem], [role=menuitemcheckbox], [role=menuitemradio]',
      home: true,
    },
  ];
  for (const { container, item, home } of widgets) {
    for (const widget of inside(root, container)) {
      const field = drivingField(widget);
      if (field) {
        // The focus stays in the field: Down must point it at an option.
        const input = field as HTMLElement;
        await act(() => input.focus());
        await act(() => {
          input.dispatchEvent(
            new KeyboardEvent('keydown', {
              key: 'ArrowDown',
              bubbles: true,
              cancelable: true,
            }),
          );
        });
        const active = input.getAttribute('aria-activedescendant');
        const option = active
          ? widget.ownerDocument.getElementById(active)
          : null;
        if (!option || !widget.contains(option)) {
          problems.push({
            rule: 'arrow-keys',
            message:
              'ArrowDown in the field does not point aria-activedescendant at an option.',
            element: describe(widget),
          });
        }
        continue;
      }
      const items = inside(widget, item).filter(
        (each) =>
          !each.hasAttribute('disabled') &&
          each.getAttribute('aria-disabled') !== 'true',
      ) as HTMLElement[];
      if (items.length < 2) continue;
      const horizontal =
        widget.getAttribute('aria-orientation') === 'horizontal' ||
        (container === '[role=tablist]' &&
          widget.getAttribute('aria-orientation') !== 'vertical');
      const forward = horizontal ? 'ArrowRight' : 'ArrowDown';
      const start = items.find((each) => each.tabIndex === 0) ?? items[0];
      if (!start) continue;
      await act(() => start.focus());
      await act(() => {
        start.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: forward,
            bubbles: true,
            cancelable: true,
          }),
        );
      });
      const moved = document.activeElement;
      if (moved === start || !items.includes(moved as HTMLElement)) {
        problems.push({
          rule: 'arrow-keys',
          message: `${forward} does not move the focus to another item.`,
          element: describe(widget),
        });
        continue;
      }
      if (!home) continue;
      const from = moved as HTMLElement;
      await act(() => {
        from.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Home',
            bubbles: true,
            cancelable: true,
          }),
        );
      });
      if (document.activeElement !== items[0]) {
        problems.push({
          rule: 'home-end',
          message: 'Home does not move the focus to the first item.',
          element: describe(widget),
        });
      }
    }
  }
  return problems;
}
