// The agent bridge on a settings form made of the kit's components: the
// agent reads the controls, fills the form, picks from lists and menus,
// is refused by the app's rule, and undoes its last change.
// The DOM comes from scripts/test-dom.ts (bunfig.toml, test.preload). This
// file runs without act(), as a browser does.
import { afterAll, afterEach, beforeAll, expect, test } from 'bun:test';
import type { ReactNode } from 'react';
import type { ChangeDetails } from './change';

beforeAll(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: false });
});
afterAll(async () => {
  // React's scheduled work ends before the next file's act() starts.
  await new Promise((resolve) => setTimeout(resolve, 50));
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
});

let unmount: (() => void) | null = null;
afterEach(() => {
  unmount?.();
  unmount = null;
  document.body.innerHTML = '';
});

/**
 * Draws without act(): the bridge runs as in a browser, and waits for
 * React itself between its steps.
 */
async function draw(node: ReactNode) {
  const { createRoot } = await import('react-dom/client');
  const { flushSync } = await import('react-dom');
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  flushSync(() => root.render(node));
  unmount = () => root.unmount();
}

const changes: { what: string; source: string }[] = [];

function note(what: string) {
  return (_value: unknown, details: ChangeDetails) => {
    changes.push({ what, source: details.source });
  };
}

async function settingsForm() {
  const { Button } = await import('./button');
  const { Checkbox } = await import('./checkbox');
  const { Field, FieldLabel } = await import('./field');
  const { Input } = await import('./input');
  const { RadioGroup, RadioGroupItem } = await import('./radio-group');
  const { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } =
    await import('./select');
  const { Switch } = await import('./switch');
  const { Tabs, TabsList, TabsTrigger } = await import('./tabs');
  const {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } = await import('./dropdown-menu');
  const pressed: string[] = [];
  await draw(
    <div>
      <Tabs defaultValue="general" onValueChange={note('tabs')}>
        <TabsList aria-label="Settings">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
        </TabsList>
      </Tabs>
      <Field>
        <FieldLabel htmlFor="name">Project name</FieldLabel>
        <Input id="name" defaultValue="Untitled" />
      </Field>
      <Field>
        <FieldLabel htmlFor="region">Region</FieldLabel>
        <Select
          defaultValue="eu"
          items={{ eu: 'Europe', us: 'United States', ap: 'Asia Pacific' }}
          onValueChange={note('region')}
        >
          <SelectTrigger id="region">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="eu">Europe</SelectItem>
            <SelectItem value="us">United States</SelectItem>
            <SelectItem value="ap">Asia Pacific</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Switch aria-label="Lock production" onCheckedChange={note('lock')} />
      <RadioGroup
        aria-label="Visibility"
        defaultValue="private"
        onValueChange={note('visibility')}
      >
        <RadioGroupItem value="private" aria-label="Private" />
        <RadioGroupItem value="team" aria-label="Team" />
        <RadioGroupItem value="public" aria-label="Public" />
      </RadioGroup>
      <Checkbox aria-label="Weekly summary" onCheckedChange={note('summary')} />
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button>More</Button>} />
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => pressed.push('Duplicate')}>
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => pressed.push('Archive')}>
            Archive
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button onClick={() => pressed.push('Save')}>Save</Button>
    </div>,
  );
  return pressed;
}

async function bridge(options = {}) {
  const { createAgent } = await import('./agent');
  return createAgent(options);
}

test('the snapshot lists each control with its value and actions', async () => {
  await settingsForm();
  const agent = await bridge();
  const controls = agent.snapshot();
  const byRef = Object.fromEntries(controls.map((each) => [each.ref, each]));
  expect(byRef.Settings).toMatchObject({
    role: 'tablist',
    value: 'General',
    options: ['General', 'Members'],
  });
  expect(byRef['Project name']).toMatchObject({
    role: 'textbox',
    value: 'Untitled',
    actions: ['setValue', 'clear'],
  });
  expect(byRef.Region).toMatchObject({
    role: 'combobox',
    value: 'Europe',
    actions: ['choose'],
  });
  expect(byRef['Lock production']).toMatchObject({
    role: 'switch',
    value: false,
  });
  expect(byRef.Visibility).toMatchObject({
    role: 'radiogroup',
    value: 'Private',
    options: ['Private', 'Team', 'Public'],
  });
  expect(byRef.More?.actions).toEqual(['press', 'choose']);
  // The radios and tabs are their group's options, not controls of their own.
  expect(controls.some((each) => each.role === 'radio')).toBe(false);
});

test('the agent fills the form in one call, as the agent', async () => {
  changes.length = 0;
  const pressed = await settingsForm();
  const agent = await bridge();
  const { results, ok } = await agent.act({
    steps: [
      { ref: 'Project name', action: 'setValue', args: ['Atlas'] },
      { ref: 'Region', action: 'choose', args: ['United States'] },
      { ref: 'Lock production', action: 'setChecked', args: [true] },
      { ref: 'Visibility', action: 'setValue', args: ['Team'] },
      { ref: 'Weekly summary', action: 'toggle' },
      { ref: 'Settings', action: 'setValue', args: ['Members'] },
      { ref: 'More', action: 'choose', args: ['Archive'] },
      { ref: 'Save', action: 'press' },
    ],
  });
  expect(results.filter((result) => !result.ok)).toEqual([]);
  expect(ok).toBe(true);
  const byRef = Object.fromEntries(
    agent.snapshot().map((each) => [each.ref, each.value]),
  );
  expect(byRef).toMatchObject({
    'Project name': 'Atlas',
    Region: 'United States',
    'Lock production': true,
    Visibility: 'Team',
    'Weekly summary': true,
    Settings: 'Members',
  });
  expect(pressed).toEqual(['Archive', 'Save']);
  // Each change callback saw the agent as the source.
  expect(changes.length).toBeGreaterThanOrEqual(5);
  expect(changes.every((change) => change.source === 'agent')).toBe(true);
});

test('the app’s rule refuses a step, and the run stops there', async () => {
  const pressed = await settingsForm();
  const agent = await bridge({
    allow: (step: { action: string; ref: string }) =>
      !(step.action === 'press' && step.ref === 'Save'),
  });
  const { results, ok } = await agent.act({
    steps: [
      { ref: 'Save', action: 'press' },
      { ref: 'Project name', action: 'setValue', args: ['Never'] },
    ],
  });
  expect(ok).toBe(false);
  expect(results).toHaveLength(1);
  expect(results[0]?.error).toBe('refused by the app');
  expect(pressed).toEqual([]);
});

test('a wrong ref or action says what is possible', async () => {
  await settingsForm();
  const agent = await bridge();
  const { results } = await agent.act({
    steps: [{ ref: 'Visibility', action: 'press' }],
  });
  expect(results[0]?.error).toBe('"Visibility" cannot press; it can setValue');
  const missing = await agent.act({
    steps: [{ ref: 'Nowhere', action: 'press' }],
  });
  expect(missing.results[0]?.error).toBe('no control "Nowhere"');
});

test('undo puts back the agent’s last changes, newest first', async () => {
  await settingsForm();
  const agent = await bridge();
  await agent.act({
    steps: [
      { ref: 'Project name', action: 'setValue', args: ['Atlas'] },
      { ref: 'Visibility', action: 'setValue', args: ['Public'] },
      { ref: 'Region', action: 'choose', args: ['Asia Pacific'] },
    ],
  });
  expect(agent.history).toHaveLength(3);
  await agent.undo();
  await agent.undo();
  const byRef = Object.fromEntries(
    agent.snapshot().map((each) => [each.ref, each.value]),
  );
  expect(byRef.Region).toBe('Europe');
  expect(byRef.Visibility).toBe('Private');
  expect(byRef['Project name']).toBe('Atlas');
  expect(agent.history).toHaveLength(1);
});

test('a list of many, from useSelection', async () => {
  const { ListRow } = await import('./list-row');
  const { useSelection } = await import('./selection');
  const IDS = ['plan', 'notes', 'spec'];
  function Docs() {
    const selection = useSelection({ items: IDS });
    return (
      <div {...selection.listProps('Documents')}>
        {IDS.map((id) => (
          <ListRow key={id} {...selection.optionProps(id)}>
            {id}
          </ListRow>
        ))}
      </div>
    );
  }
  await draw(<Docs />);
  const agent = await bridge();
  await agent.act({
    steps: [{ ref: 'Documents', action: 'setValue', args: [['plan', 'spec']] }],
  });
  expect(agent.snapshot()[0]?.value).toEqual(['plan', 'spec']);
  await agent.act({
    steps: [{ ref: 'Documents', action: 'toggle', args: ['notes'] }],
  });
  expect(agent.snapshot()[0]?.value).toEqual(['plan', 'notes', 'spec']);
});
