# Feature gap plan: ideas from UI SDK

This plan lists the features that Omuk UI can adopt from UI SDK. It is about behaviour, not about new
components. The date of this plan is 2026-11-30.

UI SDK is a behaviour library from Vercel Labs (version 0.1.0-beta.20, Apache-2.0). Omuk UI does not add it as a
package. The project rules do not allow a headless library, and the size check below shows the cost. Omuk UI
takes the ideas and builds them on native HTML and CSS.

## Why we do not add the package

The table shows the compressed size (gzip) of one component, JavaScript and CSS together.

| Component | Omuk UI | UI SDK | UI SDK is larger by |
|---|---|---|---|
| Button | 18 KB | 29 KB | 1.6 × |
| Dialog | 23 KB | 68 KB | 3.0 × |
| Select | 25 KB | 90 KB | 3.6 × |
| Combobox | 29 KB | 93 KB | 3.2 × |
| Five components together | 31 KB | 106 KB | 3.5 × |

React is not in these numbers. Each new feature in this plan must keep Omuk UI near these sizes.

## Rules for every feature

- A feature must not make a component larger when the app does not use the feature.
- A feature that only some apps use must load with `import()` when the app asks for it.
- A feature that uses a browser feature with limited support must be a progressive enhancement only.
- Each feature must keep the current props. A new prop must be optional.
- Each pull request must give the compressed size before and after the change.
- Each feature must pass the checks in "How to check a component" in the [component guide](design-guide.md).

## Summary

| No. | Feature | What it gives | Priority |
|---|---|---|---|
| 1 | One shared form for change details | The same details in every change callback | High |
| 2 | Shared keyboard behaviours | Less repeated code, the same keys in every list | High |
| 3 | Docs in the package for agents | Agents read docs that match the installed version | High |
| 4 | Range selection with Shift and Ctrl | File-manager selection in tables and lists | Medium |
| 5 | Checks for keyboard and screen reader | Apps and the kit test the same rules | Medium |
| 6 | Agent bridge | An agent reads and changes the UI without screenshots | Medium |
| 7 | Browser tools for agents (WebMCP) | The browser gives the agent the same actions | Low |
| 8 | Find in page opens hidden content | The browser's find opens a closed section | Low |

## 1. One shared form for change details

**Now.** Select, Combobox, Tabs, Menu and other components give change details to their callbacks. Each file makes
the details in its own code. Select and Combobox can cancel a change. Tabs cannot cancel a change.

**From UI SDK.** Every change gives the same details: the reason, the event, the source of the change, and a way to
cancel it. The source tells the app if a person, the app or an agent made the change.

**Steps.**

1. Write one shared function that makes the change details.
2. Add the source to the details. The values are "user", "code" and "agent".
3. Change each component to use the shared function.
4. Add the cancel action to each component that has no cancel action now.
5. Write a test for each component: a cancelled change must not change the value.
6. Document the details in the component guide.

**Done when.** Every change callback gives the same details, and the tests pass.

## 2. Shared keyboard behaviours

**Now.** Menu and Select each have their own "type to find" code. Several components have their own code for arrow
keys, Home and End.

**From UI SDK.** Small, shared behaviours do this work: move the focus in a list, find an item from typed letters,
and select items.

**Steps.**

1. Find each place that moves the focus with the arrow keys, Home and End.
2. Find each place that finds an item from typed letters.
3. Write one shared behaviour for focus movement in a list.
4. Write one shared behaviour for "type to find".
5. Change Menu, Select, Combobox, Tabs and Calendar to use the shared behaviours.
6. Measure the size of each component before and after the change.
7. Test each component with the keyboard only and with VoiceOver.

**Done when.** The keys work the same in every list, and the lists together are not larger than before. One
component alone can grow a little (up to about 150 bytes, compressed), because the shared code is more general.

## 3. Docs in the package for agents

**Now.** The package contains the source files, the change log and the command-line tool. It contains no docs for
agents.

**From UI SDK.** The package contains short docs for agents. Each version of the package has docs that match it.

**Steps.**

1. Write one short index file that lists each component, its import and its main props.
2. Write one short file for each component: its parts, its keys and an example.
3. Add the docs folder to the files that the package publishes.
4. Make the command-line tool print a note that the app can add to its agent instructions.
5. Add a test that fails when a component has no docs file.
6. Add a test that fails when a docs file names a prop that does not exist.

**Done when.** A new app can install Omuk UI, and an agent can build a form from the docs in the package only.

## 4. Range selection with Shift and Ctrl

**Now.** No component lets the user select a range of items. Select cannot select more than one item. Combobox can
select more than one item, but only one at a time.

**From UI SDK.** Selection works as in a file manager:

- Click selects one item.
- Shift and click selects all items from the last item to this item.
- Ctrl and click (Command and click on macOS) adds or removes one item.
- Shift and an arrow key grows the selection.
- Ctrl and A selects all items.

**Steps.**

1. Write one shared selection behaviour with the rules above.
2. Add optional row selection to Table with the shared behaviour.
3. Add optional multiple selection to List row groups with the shared behaviour.
4. Tell the screen reader how many items are selected.
5. Test the behaviour with a mouse, the keyboard, touch and VoiceOver.

**Done when.** A user can select a range in a table with the mouse and with the keyboard.

## 5. Checks for keyboard and screen reader

**Now.** The kit checks each component by hand (the component guide, "How to check a component").

**From UI SDK.** A test kit checks the keys, the links between parts (for example, a button and its list) and the
attributes after server rendering.

**Steps.**

1. List the rules that each kind of component must follow: popup, list, tabs, field.
2. Write one check for each rule.
3. Run the checks on every component in the kit's tests.
4. Export the checks, so an app can test its own composed parts.
5. Keep the manual VoiceOver check. The checks do not replace it.

**Done when.** A test fails when a component loses a key or a link between its parts.

## 6. Agent bridge

**Now.** An agent uses Omuk UI only through the screen: it takes screenshots and clicks.

**From UI SDK.** An agent reads a list of the controls on the page: the name, the value and the actions of each one.
The agent then calls an action directly. The app decides which actions the agent can call. UI SDK says that this
uses many fewer steps and much less money than screenshots.

**Steps.**

1. Do feature 1 first. The bridge uses the source "agent" in the change details.
2. Let each component tell the bridge its name, its value and its actions.
3. Write the bridge: one call reads the list, and one call runs a list of actions.
4. Add an "allow" rule that the app gives. The bridge must refuse each action that the rule does not allow.
5. Load the bridge only when the app asks for it. It must not be in the main bundle.
6. Keep a record of the agent's changes, so the user can undo them.
7. Measure the time and the steps of one agent task with and without the bridge.

**Done when.** An agent fills and saves a settings form through the bridge, and the components that do not use the
bridge are not larger.

## 7. Browser tools for agents (WebMCP)

**Now.** No support.

**From UI SDK.** In a browser that supports it, the page gives its actions to the browser's agent as tools.

**Steps.**

1. Do feature 6 first.
2. Check the browser support of WebMCP at the start of the work.
3. Give the bridge's actions to the browser only when the browser supports it.
4. Do nothing in a browser that does not support it.

**Done when.** The tools show in a browser that supports WebMCP, and nothing changes in other browsers.

## 8. Find in page opens hidden content

**Now.** The browser's find does not see the text in a closed section.

**From UI SDK.** A closed section uses a hidden state that the browser's find can open.

**Steps.**

1. Check the browser support of this hidden state at the start of the work.
2. Use it for closed sections when the browser supports it.
3. Keep the current behaviour in other browsers.
4. Make the component's open state follow when the browser opens a section.

**Done when.** The browser's find opens a closed section in a browser that supports it.

## Features we do not adopt now

| Feature | Reason |
|---|---|
| The UI SDK package | The project rules do not allow a headless library. It is 3 to 4 times larger. |
| One style sheet for all components | Omuk UI makes only the CSS that each component uses. |
| Virtual lists | No app has a list that needs it now. |
| Pan and zoom canvas | No app needs it now. |
| Ports to Vue, Svelte and Solid | Omuk UI is for React only. |

## Order of work

1. Do features 1, 2 and 3 first. They make the code smaller and help agents at once.
2. Do features 4 and 5 next.
3. Do feature 6 after feature 1 is done.
4. Do features 7 and 8 last, as progressive enhancements.

## Status

All eight features are done. They are in `main` since 2026-11-30, through pull request 12.

| No. | Feature | Done in |
|---|---|---|
| 1 | One shared form for change details | `omuk-ui/change` |
| 2 | Shared keyboard behaviours | `src/keys.ts` |
| 3 | Docs in the package for agents | `agent-docs/`, `/llms.txt` |
| 4 | Range selection with Shift and Ctrl | `omuk-ui/selection` |
| 5 | Checks for keyboard and screen reader | `omuk-ui/a11y` |
| 6 | Agent bridge | `omuk-ui/agent` |
| 7 | Browser tools for agents (WebMCP) | `exposeAgent` in `omuk-ui/agent` |
| 8 | Find in page opens hidden content | TabsContent `hiddenUntilFound` |

The website ui.omuk.dev shows these features. Cloudflare hosts the website since 2026-11-30 (pull request 14).
Each push to `main` builds and deploys the website. The website also gives the docs for agents at `/llms.txt`
and `/agent-docs/`.

These checks are still open:

- Test the selection, the Combobox list and the tab panels with VoiceOver.
- Test the touch changes on the second phone (the vivo).
- Test WebMCP in Chrome with the `#enable-webmcp-testing` flag on.

## Technical note

- Sizes: `bun build --minify` with React external; each entry imports the whole component file. The CSS for Omuk UI
  is Tailwind 4 with `theme.css` and `@source` on the component's import graph, minified with Lightning CSS. The
  CSS for UI SDK is `@ui-sdk/core/web.css` (12.6 KB gzip, one file for all components). The measure scripts are
  in the session scratchpad, not in the repo.
- Feature 1: the `details()` function is repeated in `src/select.tsx` and `src/combobox.tsx`. `src/tabs.tsx` has a
  `ValueChangeDetails` type without `cancel()`. UI SDK's version is `createChange` with `source: "agent"`.
- Feature 2: "type to find" is in `src/menu.tsx` (a buffer with `TYPEAHEAD_RESET`) and `src/select.tsx`
  (`event.key.length === 1`). UI SDK's versions are `createRovingFocus` and `createTypeahead`.
- Feature 3: UI SDK ships `docs/llms.txt` and `docs/core.md` in the package. In Omuk UI, add the folder to
  `files` in `package.json`. The note goes in the app's `AGENTS.md`.
- Feature 4: UI SDK's version is `createSelection`.
- Feature 6: UI SDK's version is `createAgent()` from `@ui-sdk/react/agent`, with `snapshot()`, `act({ steps })`
  and an `allow` callback. Its JS alone is 24 KB gzip. Put Omuk UI's bridge in its own export (`omuk-ui/agent`).
  UI SDK's benchmark (its own numbers, Claude Code with Sonnet): 2 tool calls and 21.8k tokens with the bridge,
  17 tool calls and 291k tokens with Base UI and browser tools.
- Feature 7: WebMCP is `navigator.modelContext`. It has limited availability, so it is a progressive enhancement
  only (the Baseline rule in `CLAUDE.md`).
- Feature 8: the hidden state is `hidden="until-found"` with the `beforematch` event. Check its Baseline status
  before the work.
- Website: Cloudflare Workers static assets (`site/wrangler.jsonc`, custom domain `ui.omuk.dev`). Workers Builds
  runs `bun run build` and `npx wrangler deploy` in `site/` on each push to `main`. The first build (commit
  `e9702af`) deployed version `9a058a95`.
