// The loading bar's store: the bar must go when its wait ends, also when the
// wait fails, and stay while another wait still runs: else it sticks on the
// page, or goes early. A wait shorter than the bar's fade-in shows no fill.
import { expect, setSystemTime, test } from 'bun:test';
import { barProgress, isBusy, whileBusy } from './loading-bar';

test('busy while a wait runs, not after; the result comes through', async () => {
  let finish = (_value: number) => {};
  const wait = whileBusy(
    new Promise<number>((resolve) => {
      finish = resolve;
    }),
  );
  expect(isBusy()).toBe(true);
  expect(barProgress()).toBe(0.1);
  finish(3);
  expect(await wait).toBe(3);
  expect(isBusy()).toBe(false);
});

test('a failed wait ends too, and its error passes on', async () => {
  await expect(whileBusy(Promise.reject(new Error('no')))).rejects.toThrow(
    'no',
  );
  expect(isBusy()).toBe(false);
});

test('two waits: busy until the last one ends', async () => {
  let finishFirst = () => {};
  const first = whileBusy(
    new Promise<void>((resolve) => {
      finishFirst = resolve;
    }),
  );
  let finishSecond = () => {};
  const second = whileBusy(
    new Promise<void>((resolve) => {
      finishSecond = resolve;
    }),
  );
  finishFirst();
  await first;
  expect(isBusy()).toBe(true);
  finishSecond();
  await second;
  expect(isBusy()).toBe(false);
});

test('a fast wait leaves no bar; a slow one fills it', async () => {
  await whileBusy(Promise.resolve());
  expect(barProgress()).toBeNull();

  const start = Date.now();
  let finish = () => {};
  const slow = whileBusy(
    new Promise<void>((resolve) => {
      finish = resolve;
    }),
  );
  setSystemTime(new Date(start + 500));
  finish();
  await slow;
  setSystemTime();
  expect(barProgress()).toBe(1);
});
