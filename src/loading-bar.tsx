'use client';

import { useSyncExternalStore } from 'react';
import { cn } from './utils';

// The loading bar: a thin bar across the window's top while a wait the
// person started runs and shows nothing yet: a link to a page the server
// makes, a menu item or a key whose dialog needs code that is not in yet.
// A button that stays on screen shows its own spinner instead (the Button's
// `isLoading`).
//
// It shows how far the wait is, as a guess, as nextjs-toploader does: it
// starts at a tenth and creeps toward nine tenths, slower as it goes. When
// the last wait ends, it fills, stays a moment and fades. A wait that ends
// before the bar shows (it fades in after 150 ms, theme.css) skips the
// fill, so a fast load shows nothing.

let running = 0;
const listeners = new Set<() => void>();

/** How far the bar is (0 to 1), or null when there is no bar. */
let progress: number | null = null;
let startedAt = 0;
let creep: ReturnType<typeof setInterval> | undefined;
let fade: ReturnType<typeof setTimeout> | undefined;

/** The bar fades in after this (theme.css, loading-bar-in). */
const SHOWS_AFTER_MS = 150;
/** How often the bar creeps on. */
const CREEP_MS = 200;
/** How long the full bar stays, then fades (theme.css, loading-bar-out). */
const FADE_MS = 400;
const START = 0.1;
const CEILING = 0.9;
/** The part of the way left to the ceiling that each creep takes. */
const CREEP_STEP = 0.08;

function emit() {
  for (const listener of listeners) listener();
}

function startBar() {
  clearTimeout(fade);
  clearInterval(creep);
  startedAt = Date.now();
  progress = START;
  creep = setInterval(() => {
    const now = progress ?? START;
    progress = now + (CEILING - now) * CREEP_STEP;
    emit();
  }, CREEP_MS);
}

function finishBar() {
  clearInterval(creep);
  if (Date.now() - startedAt < SHOWS_AFTER_MS) {
    progress = null;
    return;
  }
  progress = 1;
  fade = setTimeout(() => {
    progress = null;
    emit();
  }, FADE_MS);
}

/**
 * `work`'s result; the loading bar shows until it settles, also when it
 * fails. Several waits at once share one bar, which ends with the last.
 */
async function whileBusy<T>(work: Promise<T>): Promise<T> {
  running += 1;
  if (running === 1) startBar();
  emit();
  try {
    return await work;
  } finally {
    running -= 1;
    if (running === 0) finishBar();
    emit();
  }
}

/** True while a `whileBusy` wait runs. */
function isBusy(): boolean {
  return running > 0;
}

/** How far the bar is (1: full, fading), or null for none. */
function barProgress(): number | null {
  return progress;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** How far the loading bar is (1: full, fading), or null when there is none. */
function useLoadingBar(): number | null {
  return useSyncExternalStore(subscribe, barProgress, () => null);
}

/**
 * The bar itself: one in each layout. Fixed at the window's top, so it
 * moves nothing; it draws only while a `whileBusy` wait runs.
 */
function LoadingBar({
  className,
  label = 'Loading',
}: {
  className?: string;
  /** Its name for a screen reader. */
  label?: string;
}) {
  const value = useLoadingBar();
  if (value === null) return null;
  return (
    <progress
      data-slot="loading-bar"
      aria-label={label}
      className={cn('loading-bar', className)}
      value={value}
      max={1}
      data-done={value === 1 || undefined}
    />
  );
}

export { barProgress, isBusy, LoadingBar, useLoadingBar, whileBusy };
