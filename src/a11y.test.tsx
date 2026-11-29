// The checks of a11y.ts on every component that a person acts on: drawn in
// happy-dom as an app would use it, closed and open, then read as a screen
// reader would and driven with its keys. A component that loses a name, a
// link between its parts or a key fails here.

import { afterAll, afterEach, beforeAll, expect, test } from 'bun:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import type { ReactNode } from 'react';

beforeAll(() => {
  GlobalRegistrator.register();
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  stubPopover();
});
afterAll(() => GlobalRegistrator.unregister());

/** happy-dom has no popover API: an "open" mark and `:popover-open`. */
function stubPopover() {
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
}

let unmount: (() => Promise<void>) | null = null;
afterEach(async () => {
  await unmount?.();
  unmount = null;
  document.body.innerHTML = '';
});

/** Draws `node`, then runs both checks on the whole page (portals too). */
async function audit(node: ReactNode) {
  const { act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { checkA11y, checkKeys } = await import('./a11y');
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => root.render(node));
  unmount = () => act(async () => root.unmount());
  const problems = checkA11y(document.body);
  const keys = await checkKeys(document.body, {
    act: (run) => act(async () => run()),
  });
  return [...problems, ...keys];
}

// Loaded after the DOM exists: react-dom reads `window` when it loads.
async function kit() {
  return {
    ...(await import('./button')),
    ...(await import('./checkbox')),
    ...(await import('./checkbox-group')),
    ...(await import('./switch')),
    ...(await import('./radio-group')),
    ...(await import('./segmented')),
    ...(await import('./tabs')),
    ...(await import('./select')),
    ...(await import('./combobox')),
    ...(await import('./dropdown-menu')),
    ...(await import('./popover')),
    ...(await import('./tooltip')),
    ...(await import('./dialog')),
    ...(await import('./alert-dialog')),
    ...(await import('./drawer')),
    ...(await import('./field')),
    ...(await import('./input')),
    ...(await import('./textarea')),
    ...(await import('./sortable')),
    ...(await import('./pagination')),
    ...(await import('./list-row')),
    ...(await import('./table')),
    ...(await import('./selection')),
    ...(await import('./command')),
    ...(await import('./calendar')),
    ...(await import('./date-picker')),
  };
}

test('the checks find a nameless button and a broken reference', async () => {
  const problems = await audit(
    <div>
      <button type="button" />
      <input aria-describedby="nowhere" aria-label="Name" />
    </div>,
  );
  expect(problems.map((problem) => problem.rule).sort()).toEqual([
    'name',
    'reference',
  ]);
});

test('the checks find two Tab stops in one tab list', async () => {
  const problems = await audit(
    <div role="tablist">
      <button type="button" role="tab" aria-selected="true">
        One
      </button>
      <button type="button" role="tab" aria-selected="false">
        Two
      </button>
    </div>,
  );
  expect(problems.map((problem) => problem.rule)).toContain('one-tab-stop');
});

test('the checks find arrow keys that do nothing', async () => {
  const problems = await audit(
    <div role="radiogroup" aria-label="Size">
      <button type="button" role="radio" aria-checked="true">
        S
      </button>
      <button type="button" role="radio" aria-checked="false" tabIndex={-1}>
        M
      </button>
    </div>,
  );
  expect(problems.map((problem) => problem.rule)).toEqual(['arrow-keys']);
});

test('Button, Switch, Checkbox and CheckboxGroup', async () => {
  const k = await kit();
  expect(
    await audit(
      <div>
        <k.Button>Save</k.Button>
        <k.Button size="icon" aria-label="Close">
          ×
        </k.Button>
        <k.Switch aria-label="Wi-Fi" />
        <k.Checkbox aria-label="Terms" />
        <k.CheckboxGroup
          aria-label="Alerts"
          allValues={['mentions', 'deploys']}
        >
          <k.Checkbox parent aria-label="All alerts" />
          <k.Checkbox value="mentions" aria-label="Mentions" />
          <k.Checkbox value="deploys" aria-label="Deploys" />
        </k.CheckboxGroup>
      </div>,
    ),
  ).toEqual([]);
});

test('RadioGroup and Segmented', async () => {
  const k = await kit();
  expect(
    await audit(
      <div>
        <k.RadioGroup aria-label="Size" defaultValue="m">
          <k.RadioGroupItem value="s" aria-label="Small" />
          <k.RadioGroupItem value="m" aria-label="Medium" />
          <k.RadioGroupItem value="l" aria-label="Large" />
        </k.RadioGroup>
        <k.Segmented aria-label="View" defaultValue="list">
          <k.SegmentedItem value="list">List</k.SegmentedItem>
          <k.SegmentedItem value="grid">Grid</k.SegmentedItem>
        </k.Segmented>
      </div>,
    ),
  ).toEqual([]);
});

test('Tabs', async () => {
  const k = await kit();
  expect(
    await audit(
      <k.Tabs defaultValue="one">
        <k.TabsList aria-label="Sections">
          <k.TabsTrigger value="one">One</k.TabsTrigger>
          <k.TabsTrigger value="two">Two</k.TabsTrigger>
          <k.TabsTrigger value="three">Three</k.TabsTrigger>
        </k.TabsList>
        <k.TabsContent value="one">First</k.TabsContent>
        <k.TabsContent value="two">Second</k.TabsContent>
        <k.TabsContent value="three">Third</k.TabsContent>
      </k.Tabs>,
    ),
  ).toEqual([]);
});

test('Select, closed and open', async () => {
  const k = await kit();
  function Fruit({ open }: { open: boolean }) {
    return (
      <k.Field>
        <k.FieldLabel htmlFor="fruit">Fruit</k.FieldLabel>
        <k.Select
          defaultValue="apple"
          defaultOpen={open}
          items={{ apple: 'Apple', pear: 'Pear', plum: 'Plum' }}
        >
          <k.SelectTrigger id="fruit">
            <k.SelectValue />
          </k.SelectTrigger>
          <k.SelectContent>
            <k.SelectItem value="apple">Apple</k.SelectItem>
            <k.SelectItem value="pear">Pear</k.SelectItem>
            <k.SelectItem value="plum">Plum</k.SelectItem>
          </k.SelectContent>
        </k.Select>
      </k.Field>
    );
  }
  expect(await audit(<Fruit open={false} />)).toEqual([]);
  await unmount?.();
  document.body.innerHTML = '';
  expect(await audit(<Fruit open />)).toEqual([]);
});

test('Combobox, open', async () => {
  const k = await kit();
  expect(
    await audit(
      <k.Combobox items={['Apple', 'Pear', 'Plum']} defaultOpen>
        <k.ComboboxInput aria-label="Fruit" />
        <k.ComboboxContent>
          <k.ComboboxList>
            {(item: string) => (
              <k.ComboboxItem key={item} value={item}>
                {item}
              </k.ComboboxItem>
            )}
          </k.ComboboxList>
        </k.ComboboxContent>
      </k.Combobox>,
    ),
  ).toEqual([]);
});

test('Dropdown menu, open, with checkbox and radio items', async () => {
  const k = await kit();
  expect(
    await audit(
      <k.DropdownMenu defaultOpen>
        <k.DropdownMenuTrigger render={<k.Button>Options</k.Button>} />
        <k.DropdownMenuContent>
          <k.DropdownMenuItem>Rename</k.DropdownMenuItem>
          <k.DropdownMenuItem>Duplicate</k.DropdownMenuItem>
          <k.DropdownMenuCheckboxItem>Bold</k.DropdownMenuCheckboxItem>
          <k.DropdownMenuRadioGroup defaultValue="a">
            <k.DropdownMenuRadioItem value="a">A</k.DropdownMenuRadioItem>
            <k.DropdownMenuRadioItem value="b">B</k.DropdownMenuRadioItem>
          </k.DropdownMenuRadioGroup>
        </k.DropdownMenuContent>
      </k.DropdownMenu>,
    ),
  ).toEqual([]);
});

test('Popover and Tooltip, open', async () => {
  const k = await kit();
  expect(
    await audit(
      <div>
        <k.Popover defaultOpen>
          <k.PopoverTrigger render={<k.Button>Share</k.Button>} />
          <k.PopoverContent>
            <k.PopoverTitle>Share</k.PopoverTitle>
            <k.Button>Copy link</k.Button>
          </k.PopoverContent>
        </k.Popover>
        <k.Tooltip defaultOpen>
          <k.TooltipTrigger
            render={
              <k.Button size="icon" aria-label="Settings">
                ⚙
              </k.Button>
            }
          />
          <k.TooltipContent>Settings</k.TooltipContent>
        </k.Tooltip>
      </div>,
    ),
  ).toEqual([]);
});

test('Dialog, AlertDialog and Drawer, open', async () => {
  const k = await kit();
  expect(
    await audit(
      <div>
        <k.Dialog defaultOpen>
          <k.DialogContent>
            <k.DialogTitle>Rename</k.DialogTitle>
            <k.DialogDescription>Give the file a new name.</k.DialogDescription>
            <k.Input aria-label="Name" />
          </k.DialogContent>
        </k.Dialog>
      </div>,
    ),
  ).toEqual([]);
  await unmount?.();
  document.body.innerHTML = '';
  expect(
    await audit(
      <k.AlertDialog defaultOpen>
        <k.AlertDialogContent>
          <k.AlertDialogTitle>Delete the file?</k.AlertDialogTitle>
          <k.AlertDialogDescription>
            It cannot come back.
          </k.AlertDialogDescription>
          <k.AlertDialogCancel>Cancel</k.AlertDialogCancel>
          <k.AlertDialogAction>Delete</k.AlertDialogAction>
        </k.AlertDialogContent>
      </k.AlertDialog>,
    ),
  ).toEqual([]);
  await unmount?.();
  document.body.innerHTML = '';
  expect(
    await audit(
      <k.Drawer defaultOpen>
        <k.DrawerContent>
          <k.DrawerTitle>Filters</k.DrawerTitle>
          <k.DrawerClose render={<k.Button>Done</k.Button>} />
        </k.DrawerContent>
      </k.Drawer>,
    ),
  ).toEqual([]);
});

test('Field with an error, Input and Textarea', async () => {
  const k = await kit();
  expect(
    await audit(
      <k.Field data-invalid>
        <k.FieldLabel htmlFor="email">Email</k.FieldLabel>
        <k.Input id="email" aria-invalid aria-describedby="email-error" />
        <k.FieldError id="email-error">Enter an email.</k.FieldError>
        <k.FieldLabel htmlFor="bio">Bio</k.FieldLabel>
        <k.Textarea id="bio" />
      </k.Field>,
    ),
  ).toEqual([]);
});

test('Sortable', async () => {
  const k = await kit();
  expect(
    await audit(
      <k.Sortable defaultValue={['a', 'b']}>
        <k.SortableItem value="a" label="Lint">
          <k.SortableHandle />
          Lint
        </k.SortableItem>
        <k.SortableItem value="b" label="Test">
          <k.SortableHandle />
          Test
        </k.SortableItem>
      </k.Sortable>,
    ),
  ).toEqual([]);
});

test('Pagination', async () => {
  const k = await kit();
  expect(
    await audit(
      <k.Pagination>
        <k.PaginationContent>
          <k.PaginationItem>
            <k.PaginationPrevious href="#1" />
          </k.PaginationItem>
          <k.PaginationItem>
            <k.PaginationLink href="#1">1</k.PaginationLink>
          </k.PaginationItem>
          <k.PaginationItem>
            <k.PaginationLink href="#2" isActive>
              2
            </k.PaginationLink>
          </k.PaginationItem>
          <k.PaginationItem>
            <k.PaginationEllipsis />
          </k.PaginationItem>
          <k.PaginationItem>
            <k.PaginationNext href="#3" />
          </k.PaginationItem>
        </k.PaginationContent>
      </k.Pagination>,
    ),
  ).toEqual([]);
});

test('useSelection: a table with checkboxes and a list of ListRows', async () => {
  const k = await kit();
  const IDS = ['a', 'b', 'c'];
  function Demo() {
    const rows = k.useSelection({ items: IDS });
    const list = k.useSelection({ items: IDS });
    return (
      <div>
        <k.Table>
          <k.TableHeader>
            <k.TableRow>
              <k.TableHead>
                <k.Checkbox {...rows.allProps()} />
              </k.TableHead>
              <k.TableHead>Name</k.TableHead>
            </k.TableRow>
          </k.TableHeader>
          <k.TableBody>
            {IDS.map((id) => (
              <k.TableRow key={id} {...rows.rowProps(id)}>
                <k.TableCell>
                  <k.Checkbox
                    aria-label={`Select ${id}`}
                    {...rows.checkboxProps(id)}
                  />
                </k.TableCell>
                <k.TableCell>{id}</k.TableCell>
              </k.TableRow>
            ))}
          </k.TableBody>
        </k.Table>
        <div {...list.listProps('Files')}>
          {IDS.map((id) => (
            <k.ListRow key={id} {...list.optionProps(id)}>
              {id}
            </k.ListRow>
          ))}
        </div>
      </div>
    );
  }
  expect(await audit(<Demo />)).toEqual([]);
});

test('Command', async () => {
  const k = await kit();
  const items = ['Projects', 'Tokens', 'Settings'].map((label) => ({
    id: label,
    label,
    onSelect() {},
  }));
  expect(
    await audit(<k.Command items={items} placeholder="Search commands" />),
  ).toEqual([]);
});

test('Calendar and DatePicker, open', async () => {
  const k = await kit();
  expect(
    await audit(<k.Calendar aria-label="Day" defaultValue="2026-11-18" />),
  ).toEqual([]);
  await unmount?.();
  document.body.innerHTML = '';
  expect(
    await audit(
      <k.DatePicker aria-label="Due" defaultValue="2026-11-18" defaultOpen />,
    ),
  ).toEqual([]);
});
