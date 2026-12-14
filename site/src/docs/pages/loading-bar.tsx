import { CodeView, DocSection, Example, Notes, PropsTable } from '../blocks';
import MenuItem from '../examples/loading-bar/menu-item';
import menuItemSource from '../examples/loading-bar/menu-item.tsx?raw';

// An app's Link, as text: it wraps the router's own Link, which this site
// does not have. `pageShown()` stands for the router's word that the new
// page shows.
const LINK_SOURCE = `import { whileBusy } from '@omuk/ui/loading-bar';

// In Next.js: a promise the next page's commit resolves.
// In TanStack Router: router.load().
declare function pageShown(): Promise<void>;

function isPlainClick(event: React.MouseEvent<HTMLAnchorElement>) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

export function Link({ onClick, ...props }: RouterLinkProps) {
  return (
    <RouterLink
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (isPlainClick(event) && props.target !== '_blank') {
          void whileBusy(pageShown());
        }
      }}
    />
  );
}
`;

export default function LoadingBarPage() {
  return (
    <>
      <DocSection
        title="A wait with no place of its own"
        description="Press a button and watch the window's top. The bar starts at a tenth, creeps toward nine tenths, then fills and fades when the wait ends. A wait under 150 ms shows nothing."
      >
        <Example source={menuItemSource}>
          <MenuItem />
        </Example>
      </DocSection>
      <DocSection
        title="On every link"
        description="The app's Link starts the bar on a plain click. The bar ends when the router says the new page shows. A click with a key held (a new tab) starts nothing."
      >
        <CodeView code={LINK_SOURCE} />
      </DocSection>
      <DocSection title="Props">
        <PropsTable
          rows={[
            {
              name: 'label',
              type: 'string',
              default: "'Loading'",
              description: 'What a screen reader hears.',
            },
            {
              name: 'className',
              type: 'string',
              description: 'Classes added to the bar (a z-index, say).',
            },
          ]}
        />
      </DocSection>
      <DocSection title="Notes">
        <Notes
          items={[
            'whileBusy(promise) gives the promise’s result back, and ends the bar also when the promise fails.',
            'Several waits at once share one bar: it ends with the last one.',
            'Use it for a click whose trigger goes away: a link, a menu item, a key. A button that stays on screen shows its own spinner (Button isLoading).',
            'It is a <progress> with a value: a screen reader hears it. Fixed at the top, it moves nothing on the page.',
          ]}
        />
      </DocSection>
    </>
  );
}
