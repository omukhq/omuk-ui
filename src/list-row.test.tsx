// ListRow's loading state: the label stays, the icon gives its place to a
// spinner, a click does nothing. Drawn in happy-dom (scripts/test-dom.ts).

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
  return host;
}

test('a loading row keeps its label, shows a named spinner and blocks the click', async () => {
  const { ListRow } = await import('./list-row');
  let clicks = 0;
  const host = await draw(
    <ListRow isLoading loadingLabel="Opening Trash" onClick={() => clicks++}>
      <svg data-icon="trash" />
      Trash
    </ListRow>,
  );
  const row = host.querySelector('button');
  expect(row?.textContent).toBe('Trash');
  expect(row?.getAttribute('aria-busy')).toBe('true');
  expect(row?.hasAttribute('data-loading')).toBe(true);
  expect(row?.hasAttribute('disabled')).toBe(false);
  const spinner = row?.querySelector('[data-slot=spinner]');
  expect(spinner?.getAttribute('aria-label')).toBe('Opening Trash');
  expect(spinner?.getAttribute('role')).toBe('img');
  row?.click();
  expect(clicks).toBe(0);
});

test('a row that is not loading has no spinner and takes the click', async () => {
  const { ListRow } = await import('./list-row');
  let clicks = 0;
  const host = await draw(<ListRow onClick={() => clicks++}>Trash</ListRow>);
  const row = host.querySelector('button');
  expect(row?.hasAttribute('aria-busy')).toBe(false);
  expect(row?.querySelector('[data-slot=spinner]')).toBeNull();
  row?.click();
  expect(clicks).toBe(1);
});
