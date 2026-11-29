// Every change callback gets the same details (src/change.ts), and a
// cancelled change keeps an uncontrolled component's value. The tests draw
// each component in happy-dom, press it, cancel in the callback, and check
// that nothing moved.

import { afterAll, afterEach, beforeAll, expect, test } from 'bun:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import type { ReactNode } from 'react';
import type { ChangeDetails } from './change';

beforeAll(() => {
  GlobalRegistrator.register();
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  stubPopover();
});
afterAll(() => GlobalRegistrator.unregister());

/**
 * happy-dom has no popover API. The stub keeps an "open" mark on the
 * element and answers `:popover-open` from it, which is all popup.tsx asks.
 */
function stubPopover() {
  const open = new WeakSet<Element>();
  const proto = HTMLElement.prototype as HTMLElement & Record<string, unknown>;
  proto.showPopover = function showPopover(this: HTMLElement) {
    open.add(this);
  };
  proto.hidePopover = function hidePopover(this: HTMLElement) {
    open.delete(this);
  };
  const matches = Element.prototype.matches;
  function patched(this: Element, selector: string): boolean {
    if (selector === ':popover-open') return open.has(this);
    return matches.call(this, selector);
  }
  Object.assign(Element.prototype, { matches: patched });
  if (!('getAnimations' in Element.prototype)) {
    Object.assign(Element.prototype, { getAnimations: () => [] });
  }
}

// Loaded after the DOM exists: react-dom reads `window` when it loads.
async function react() {
  const { act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  return { act, createRoot };
}

let unmount: (() => Promise<void>) | null = null;
afterEach(async () => {
  await unmount?.();
  unmount = null;
  document.body.innerHTML = '';
});

async function draw(node: ReactNode) {
  const { act, createRoot } = await react();
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => root.render(node));
  unmount = () => act(async () => root.unmount());
  return host;
}

function find(selector: string) {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`No element for ${selector}.`);
  return element;
}

async function press(selector: string) {
  const { act } = await react();
  const element = find(selector);
  await act(async () => element.click());
}

async function key(selector: string, name: string) {
  const { act } = await react();
  const element = find(selector);
  await act(async () => {
    element.dispatchEvent(
      new KeyboardEvent('keydown', { key: name, bubbles: true }),
    );
  });
}

/** A callback that keeps each change's details and cancels it. */
function refuse() {
  const seen: ChangeDetails[] = [];
  function callback(_value: unknown, details: ChangeDetails) {
    seen.push(details);
    details.cancel();
  }
  return { seen, callback };
}

test('the details name the reason, the event and the source', async () => {
  const { changeDetails, withSource } = await import('./change');
  const event = new Event('click');
  const fromUser = changeDetails('item-press', event);
  expect(fromUser.reason).toBe('item-press');
  expect(fromUser.event).toBe(event);
  expect(fromUser.source).toBe('user');
  expect(changeDetails('none', undefined).source).toBe('code');
  const fromAgent = withSource('agent', () => changeDetails('none', event));
  expect(fromAgent.source).toBe('agent');
  // The mark ends with the call, also when the call throws.
  expect(() =>
    withSource('agent', () => {
      throw new Error('stop');
    }),
  ).toThrow('stop');
  expect(changeDetails('none', event).source).toBe('user');
});

test('cancel() marks the details as cancelled', async () => {
  const { changeDetails } = await import('./change');
  const details = changeDetails('none', undefined);
  expect(details.isCanceled).toBe(false);
  details.cancel();
  expect(details.isCanceled).toBe(true);
});

test('Switch: a cancelled change stays off', async () => {
  const { Switch } = await import('./switch');
  const { seen, callback } = refuse();
  await draw(<Switch aria-label="Wi-Fi" onCheckedChange={callback} />);
  await press('[role=switch]');
  expect(seen[0]?.source).toBe('user');
  expect(find('[role=switch]').getAttribute('aria-checked')).toBe('false');
});

test('Checkbox: a cancelled change stays unchecked', async () => {
  const { Checkbox } = await import('./checkbox');
  const { seen, callback } = refuse();
  await draw(<Checkbox aria-label="Terms" onCheckedChange={callback} />);
  await press('[role=checkbox]');
  expect(seen).toHaveLength(1);
  expect(find('[role=checkbox]').getAttribute('aria-checked')).toBe('false');
});

test('CheckboxGroup: a cancelled change keeps the group value', async () => {
  const { Checkbox } = await import('./checkbox');
  const { CheckboxGroup } = await import('./checkbox-group');
  const { seen, callback } = refuse();
  await draw(
    <CheckboxGroup aria-label="Alerts" onValueChange={callback}>
      <Checkbox value="mentions" aria-label="Mentions" />
    </CheckboxGroup>,
  );
  await press('[role=checkbox]');
  expect(seen[0]?.event).toBeDefined();
  expect(find('[role=checkbox]').getAttribute('aria-checked')).toBe('false');
});

test('Tabs: a cancelled change keeps the first tab', async () => {
  const { Tabs, TabsList, TabsTrigger } = await import('./tabs');
  const { seen, callback } = refuse();
  await draw(
    <Tabs defaultValue="one" onValueChange={callback}>
      <TabsList>
        <TabsTrigger value="one">One</TabsTrigger>
        <TabsTrigger value="two">Two</TabsTrigger>
      </TabsList>
    </Tabs>,
  );
  const tabs = document.querySelectorAll<HTMLElement>('[role=tab]');
  const { act } = await react();
  await act(async () => tabs[1]?.click());
  expect(seen).toHaveLength(1);
  expect(tabs[0]?.getAttribute('aria-selected')).toBe('true');
  expect(tabs[1]?.getAttribute('aria-selected')).toBe('false');
});

test('RadioGroup: a cancelled change picks nothing', async () => {
  const { RadioGroup, RadioGroupItem } = await import('./radio-group');
  const { seen, callback } = refuse();
  await draw(
    <RadioGroup aria-label="Size" onValueChange={callback}>
      <RadioGroupItem value="s" aria-label="Small" />
    </RadioGroup>,
  );
  await press('[role=radio]');
  expect(seen[0]?.reason).toBe('none');
  expect(find('[role=radio]').getAttribute('aria-checked')).toBe('false');
});

test('Segmented: a cancelled change picks nothing', async () => {
  const { Segmented, SegmentedItem } = await import('./segmented');
  const { seen, callback } = refuse();
  await draw(
    <Segmented aria-label="View" onValueChange={callback}>
      <SegmentedItem value="list">List</SegmentedItem>
    </Segmented>,
  );
  await press('[role=radio]');
  expect(seen).toHaveLength(1);
  expect(find('[role=radio]').getAttribute('aria-checked')).toBe('false');
});

test('Popover: a cancelled open stays closed', async () => {
  const { Popover, PopoverContent, PopoverTrigger } = await import('./popover');
  const { seen, callback } = refuse();
  await draw(
    <Popover onOpenChange={callback}>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent>Body</PopoverContent>
    </Popover>,
  );
  await press('[data-slot=popover-trigger]');
  expect(seen[0]?.reason).toBeString();
  expect(seen[0]?.source).toBe('user');
  expect(document.body.textContent).not.toContain('Body');
});

test('Drawer: a cancelled open stays closed', async () => {
  const { Drawer, DrawerContent, DrawerTrigger } = await import('./drawer');
  const { seen, callback } = refuse();
  await draw(
    <Drawer onOpenChange={callback}>
      <DrawerTrigger>Open</DrawerTrigger>
      <DrawerContent>Body</DrawerContent>
    </Drawer>,
  );
  await press('[data-slot=drawer-trigger]');
  expect(seen).toHaveLength(1);
  expect(document.body.textContent).not.toContain('Body');
});

test('Select: a cancelled change keeps the value', async () => {
  const { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } =
    await import('./select');
  const { seen, callback } = refuse();
  await draw(
    <Select
      defaultValue="apple"
      defaultOpen
      items={{ apple: 'Apple', pear: 'Pear' }}
      onValueChange={callback}
    >
      <SelectTrigger aria-label="Fruit">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="pear">Pear</SelectItem>
      </SelectContent>
    </Select>,
  );
  const pear = [
    ...document.querySelectorAll<HTMLElement>('[role=option]'),
  ].find((option) => option.textContent?.includes('Pear'));
  const { act } = await react();
  await act(async () => pear?.click());
  expect(seen[0]?.reason).toBe('item-press');
  expect(find('[data-slot=select-value]').textContent).toBe('Apple');
});

test('Combobox: a cancelled input change keeps the text', async () => {
  const { Combobox, ComboboxInput } = await import('./combobox');
  const { seen, callback } = refuse();
  await draw(
    <Combobox items={['Apple', 'Pear']} onInputValueChange={callback}>
      <ComboboxInput aria-label="Fruit" />
    </Combobox>,
  );
  const input = find('input') as HTMLInputElement;
  const { act } = await react();
  await act(async () => {
    // React reads the value through the native setter, as a real key would.
    const set = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )?.set;
    set?.call(input, 'Pe');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect(seen[0]?.reason).toBe('input-change');
  expect(input.value).toBe('');
});

test('Menu: a cancelled checkbox item stays unchecked', async () => {
  const { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent } =
    await import('./dropdown-menu');
  const { seen, callback } = refuse();
  await draw(
    <DropdownMenu defaultOpen>
      <DropdownMenuContent>
        <DropdownMenuCheckboxItem onCheckedChange={callback}>
          Bold
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  await press('[role=menuitemcheckbox]');
  expect(seen[0]?.reason).toBe('item-press');
  expect(find('[role=menuitemcheckbox]').getAttribute('aria-checked')).toBe(
    'false',
  );
});

test('Menu: a cancelled radio item keeps the value', async () => {
  const {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
  } = await import('./dropdown-menu');
  const { seen, callback } = refuse();
  await draw(
    <DropdownMenu defaultOpen>
      <DropdownMenuContent>
        <DropdownMenuRadioGroup defaultValue="a" onValueChange={callback}>
          <DropdownMenuRadioItem value="a">A</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="b">B</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  const items = document.querySelectorAll<HTMLElement>('[role=menuitemradio]');
  const { act } = await react();
  await act(async () => items[1]?.click());
  expect(seen).toHaveLength(1);
  expect(items[0]?.getAttribute('aria-checked')).toBe('true');
});

test('Sortable: a cancelled move keeps the order', async () => {
  const { Sortable, SortableHandle, SortableItem } = await import('./sortable');
  const { seen, callback } = refuse();
  await draw(
    <Sortable defaultValue={['a', 'b']} onValueChange={callback}>
      <SortableItem value="a" label="A">
        <SortableHandle />A
      </SortableItem>
      <SortableItem value="b" label="B">
        <SortableHandle />B
      </SortableItem>
    </Sortable>,
  );
  // Space on the handle is a click with no presses (detail 0): it picks
  // the item up. Then the Down arrow moves it.
  await press('[data-slot=sortable-handle]');
  await key('[data-slot=sortable-handle]', 'ArrowDown');
  expect(seen[0]?.reason).toBe('arrow-key');
  // The app draws the items, so the order shows in the next move: "a" is
  // still first, and Down can move it again. Had it moved, it would be
  // last, and Down would do nothing.
  await key('[data-slot=sortable-handle]', 'ArrowDown');
  expect(seen).toHaveLength(2);
});

test('DatePicker: the open change has details and can be cancelled', async () => {
  const { DatePicker } = await import('./date-picker');
  const { seen, callback } = refuse();
  await draw(<DatePicker aria-label="Day" onOpenChange={callback} />);
  const trigger = [...document.querySelectorAll<HTMLElement>('button')].find(
    (button) => button.getAttribute('aria-haspopup'),
  );
  const { act } = await react();
  await act(async () => trigger?.click());
  expect(seen[0]?.source).toBe('user');
  expect(trigger?.getAttribute('aria-expanded')).not.toBe('true');
});
