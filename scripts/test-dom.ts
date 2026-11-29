// One DOM (happy-dom) for the whole test run, loaded before every test file
// (bunfig.toml, test.preload). Once, not per file: react-dom's scheduler
// keeps the window it found when it first loaded, so a second window would
// never run its scheduled work. Not in src/, so the package does not ship it.
import { GlobalRegistrator } from '@happy-dom/global-registrator';

GlobalRegistrator.register();
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

// happy-dom has no popover API: popup.tsx needs showPopover, hidePopover
// and `:popover-open`. The stub keeps an "open" mark on the element.
const open = new WeakSet<Element>();
Object.assign(HTMLElement.prototype, {
  showPopover(this: HTMLElement) {
    open.add(this);
  },
  hidePopover(this: HTMLElement) {
    open.delete(this);
  },
});
const matches = Element.prototype.matches;
function patched(this: Element, selector: string): boolean {
  if (selector === ':popover-open') return open.has(this);
  return matches.call(this, selector);
}
Object.assign(Element.prototype, { matches: patched });
if (!('getAnimations' in Element.prototype)) {
  Object.assign(Element.prototype, { getAnimations: () => [] });
}
