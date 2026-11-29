// The details that every change callback gets as its second argument
// (Base UI's `eventDetails`): why the value changed, the event behind it,
// who made the change, and a way to stop it. One shape for every component.

/**
 * Who made a change. 'user': a change with an event behind it (a press, a
 * key, a swipe). 'code': a change with no event, from the page's own code.
 * 'agent': an AI agent, through `withSource('agent', …)`.
 *
 * Not `event.isTrusted`: the arrow keys in a radio group or a tab list move
 * by calling `.click()`, and that click is never trusted.
 */
export type ChangeSource = 'user' | 'code' | 'agent';

export type ChangeDetails = {
  /** Why the value changed, for example 'item-press' or 'escape-key'. */
  reason: string;
  /** The DOM event behind the change, if there is one. */
  event: Event | undefined;
  source: ChangeSource;
  /** Stops the change: an uncontrolled component keeps its value. */
  cancel: () => void;
  readonly isCanceled: boolean;
};

let current: ChangeSource | null = null;

/**
 * Runs `run` with every change in it marked as made by `source`. An agent
 * bridge calls `withSource('agent', () => …)` around the actions it runs.
 */
export function withSource<T>(source: ChangeSource, run: () => T): T {
  const before = current;
  current = source;
  try {
    return run();
  } finally {
    current = before;
  }
}

function sourceOf(event: Event | undefined): ChangeSource {
  if (current) return current;
  return event ? 'user' : 'code';
}

/** Makes the details for one change. */
export function changeDetails(
  reason: string,
  event: Event | undefined,
): ChangeDetails {
  let canceled = false;
  return {
    reason,
    event,
    source: sourceOf(event),
    cancel() {
      canceled = true;
    },
    get isCanceled() {
      return canceled;
    },
  };
}
