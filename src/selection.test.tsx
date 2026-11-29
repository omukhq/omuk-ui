// useSelection in a table (a checkbox in each row) and in a list (a
// listbox of ListRows), drawn in happy-dom and driven with presses and keys.

import { afterAll, afterEach, beforeAll, expect, test } from 'bun:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import type { ReactNode } from 'react';
import type { ChangeDetails } from './change';

beforeAll(() => {
  GlobalRegistrator.register();
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
});
afterAll(() => GlobalRegistrator.unregister());

const IDS = ['a', 'b', 'c', 'd'];

// Loaded after the DOM exists: react-dom reads `window` when it loads.
async function kit() {
  const { act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { Checkbox } = await import('./checkbox');
  const { ListRow } = await import('./list-row');
  const { useSelection } = await import('./selection');
  return { act, createRoot, Checkbox, ListRow, useSelection };
}

let unmount: (() => Promise<void>) | null = null;
afterEach(async () => {
  await unmount?.();
  unmount = null;
  document.body.innerHTML = '';
});

async function draw(node: ReactNode) {
  const { act, createRoot } = await kit();
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => root.render(node));
  unmount = () => act(async () => root.unmount());
}

type Listener = (value: string[], details: ChangeDetails) => void;

async function table(onValueChange?: Listener) {
  const { Checkbox, useSelection } = await kit();
  function Demo() {
    const selection = useSelection({ items: IDS, onValueChange });
    return (
      <table>
        <thead>
          <tr>
            <th>
              <Checkbox {...selection.allProps()} />
            </th>
          </tr>
        </thead>
        <tbody>
          {IDS.map((id) => (
            <tr key={id} data-id={id} {...selection.rowProps(id)}>
              <td>
                <Checkbox aria-label={id} {...selection.checkboxProps(id)} />
              </td>
              <td>{id}</td>
            </tr>
          ))}
        </tbody>
        <caption {...selection.statusProps()}>
          {selection.count} selected
        </caption>
      </table>
    );
  }
  await draw(<Demo />);
}

async function list() {
  const { ListRow, useSelection } = await kit();
  function Demo() {
    const selection = useSelection({ items: IDS });
    return (
      <div {...selection.listProps('Docs')}>
        {IDS.map((id) => (
          <ListRow key={id} {...selection.optionProps(id)}>
            {id}
          </ListRow>
        ))}
      </div>
    );
  }
  await draw(<Demo />);
}

/** The ids of the selected rows, from their look. */
function selectedRows() {
  return [...document.querySelectorAll('tr[data-selected]')].map((row) =>
    row.getAttribute('data-id'),
  );
}

function row(id: string) {
  const element = document.querySelector<HTMLElement>(
    `tr[data-id="${id}"] td:last-child`,
  );
  if (!element) throw new Error(`No row ${id}.`);
  return element;
}

function box(id: string) {
  const element = document.querySelector<HTMLElement>(
    `[role=checkbox][aria-label="${id}"]`,
  );
  if (!element) throw new Error(`No checkbox ${id}.`);
  return element;
}

async function press(element: HTMLElement, keys: MouseEventInit = {}) {
  const { act } = await kit();
  await act(async () => {
    element.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1, ...keys }),
    );
  });
}

async function key(element: HTMLElement, name: string, keys = {}) {
  const { act } = await kit();
  await act(async () => {
    element.dispatchEvent(
      new KeyboardEvent('keydown', { key: name, bubbles: true, ...keys }),
    );
  });
}

test('table: a click selects one row, Shift + click a range', async () => {
  await table();
  await press(row('b'));
  expect(selectedRows()).toEqual(['b']);
  await press(row('d'), { shiftKey: true });
  expect(selectedRows()).toEqual(['b', 'c', 'd']);
  await press(row('a'));
  expect(selectedRows()).toEqual(['a']);
});

test('table: Ctrl or Cmd + click adds and removes one row', async () => {
  await table();
  await press(row('a'));
  await press(row('c'), { metaKey: true });
  await press(row('d'), { ctrlKey: true });
  expect(selectedRows()).toEqual(['a', 'c', 'd']);
  await press(row('c'), { metaKey: true });
  expect(selectedRows()).toEqual(['a', 'd']);
});

test('table: a checkbox adds one row; with Shift, a range', async () => {
  await table();
  await press(box('a'));
  await press(box('c'));
  expect(selectedRows()).toEqual(['a', 'c']);
  expect(box('c').getAttribute('aria-checked')).toBe('true');
  await press(box('d'), { shiftKey: true });
  expect(selectedRows()).toEqual(['a', 'c', 'd']);
});

test('table: the head checkbox selects all, then none', async () => {
  await table();
  const all = document.querySelector<HTMLElement>('[aria-label="Select all"]');
  if (!all) throw new Error('No head checkbox.');
  await press(row('b'));
  expect(all.getAttribute('aria-checked')).toBe('mixed');
  await press(all);
  expect(selectedRows()).toEqual(IDS);
  await press(all);
  expect(selectedRows()).toEqual([]);
});

test('table: the arrows move between checkboxes, one Tab stop', async () => {
  await table();
  const stops = () =>
    IDS.filter((id) => box(id).getAttribute('tabindex') === '0');
  expect(stops()).toEqual(['a']);
  const { act } = await kit();
  await act(async () => box('a').focus());
  await key(box('a'), 'ArrowDown');
  expect(document.activeElement).toBe(box('b'));
  expect(stops()).toEqual(['b']);
  expect(selectedRows()).toEqual([]);
});

test('table: Shift + arrows grow and shrink the range', async () => {
  await table();
  const { act } = await kit();
  await act(async () => box('b').focus());
  await key(box('b'), 'ArrowDown', { shiftKey: true });
  await key(box('c'), 'ArrowDown', { shiftKey: true });
  expect(selectedRows()).toEqual(['b', 'c', 'd']);
  await key(box('d'), 'ArrowUp', { shiftKey: true });
  expect(selectedRows()).toEqual(['b', 'c']);
});

test('table: Ctrl or Cmd + A selects all', async () => {
  await table();
  await key(box('a'), 'a', { metaKey: true });
  expect(selectedRows()).toEqual(IDS);
});

test('table: a press on a control in the row is not a pick', async () => {
  await table();
  const { act } = await kit();
  const button = document.createElement('button');
  row('b').append(button);
  await act(async () => button.click());
  expect(selectedRows()).toEqual([]);
});

test('the callback gets details, and cancel() keeps the selection', async () => {
  const seen: ChangeDetails[] = [];
  await table((_value, details) => {
    seen.push(details);
    details.cancel();
  });
  await press(row('c'));
  expect(seen[0]?.reason).toBe('row-press');
  expect(seen[0]?.source).toBe('user');
  expect(selectedRows()).toEqual([]);
});

test('the status region says how many are selected', async () => {
  await table();
  await press(row('a'));
  await press(row('c'), { shiftKey: true });
  const status = document.querySelector('[role=status]');
  expect(status?.getAttribute('aria-live')).toBe('polite');
  expect(status?.textContent).toBe('3 selected');
});

test('list: a listbox of many, with selected options', async () => {
  await list();
  const box = document.querySelector('[role=listbox]');
  expect(box?.getAttribute('aria-multiselectable')).toBe('true');
  expect(box?.getAttribute('aria-label')).toBe('Docs');
  const options = [...document.querySelectorAll<HTMLElement>('[role=option]')];
  await press(options[0] as HTMLElement);
  await press(options[2] as HTMLElement, { shiftKey: true });
  expect(options.map((option) => option.getAttribute('aria-selected'))).toEqual(
    ['true', 'true', 'true', 'false'],
  );
});

test('list: Space (a click with no presses) adds or removes one', async () => {
  await list();
  const options = [...document.querySelectorAll<HTMLElement>('[role=option]')];
  await press(options[1] as HTMLElement);
  await press(options[3] as HTMLElement, { detail: 0 });
  expect(options.map((option) => option.getAttribute('aria-selected'))).toEqual(
    ['false', 'true', 'false', 'true'],
  );
});
