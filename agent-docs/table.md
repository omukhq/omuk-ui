# Table

Rows and columns with the right edges, heights and number alignment.

```ts
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@omuk/ui/table';
```

Source: `src/table.tsx`. Page: https://ui.omuk.dev/docs/table

## Rows with an action

Numbers sit on the right, in mono at the extra-small size, so the digits line up. A row’s actions go in a menu behind an extra-small ghost button at the row’s end.

```tsx
import { Badge } from '@omuk/ui/badge';
import { Button } from '@omuk/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@omuk/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@omuk/ui/table';
import { MoreHorizontalIcon } from 'lucide-react';

const INVOICES = [
  {
    id: 'INV-1042',
    customer: 'Northwind Trading',
    status: 'Paid',
    amount: 1250,
  },
  { id: 'INV-1043', customer: 'Contoso Ltd', status: 'Due', amount: 830.5 },
  { id: 'INV-1044', customer: 'Fabrikam', status: 'Overdue', amount: 12400 },
  { id: 'INV-1045', customer: 'Tailspin Toys', status: 'Paid', amount: 96 },
];

const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export default function TableInvoices() {
  return (
    <Table containerClassName="rounded-lg inset-ring inset-ring-border">
      <TableHeader>
        <TableRow>
          <TableHead className="pl-4">Invoice</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead className="w-0 pr-4">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {INVOICES.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell className="pl-4 font-medium">{invoice.id}</TableCell>
            <TableCell>{invoice.customer}</TableCell>
            <TableCell>
              <Badge
                variant={
                  invoice.status === 'Overdue' ? 'destructive' : 'default'
                }
              >
                {invoice.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right font-mono text-xs tabular-nums">
              {money.format(invoice.amount)}
            </TableCell>
            <TableCell className="pr-4">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`Actions for ${invoice.id}`}
                    >
                      <MoreHorizontalIcon strokeWidth={1.5} aria-hidden />
                    </Button>
                  }
                />
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem>Download PDF</DropdownMenuItem>
                  <DropdownMenuItem>Send a reminder</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive">
                    Void
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

## A footer and a caption

TableFooter holds the totals on the panel fill. TableCaption says what the table shows; it sits under the table.

```tsx
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@omuk/ui/table';

const USAGE = [
  { service: 'Web app', requests: 1284330, errors: 212 },
  { service: 'Public API', requests: 902118, errors: 1045 },
  { service: 'Webhooks', requests: 48210, errors: 3 },
];

const count = new Intl.NumberFormat('en-US');

export default function TableTotals() {
  const requests = USAGE.reduce((sum, row) => sum + row.requests, 0);
  const errors = USAGE.reduce((sum, row) => sum + row.errors, 0);
  return (
    <Table containerClassName="rounded-lg inset-ring inset-ring-border">
      <TableCaption className="mb-4">Requests in November 2026.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-4">Service</TableHead>
          <TableHead className="text-right">Requests</TableHead>
          <TableHead className="pr-4 text-right">Errors</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {USAGE.map((row) => (
          <TableRow key={row.service}>
            <TableCell className="pl-4">{row.service}</TableCell>
            <TableCell className="text-right font-mono text-xs tabular-nums">
              {count.format(row.requests)}
            </TableCell>
            <TableCell className="pr-4 text-right font-mono text-xs tabular-nums">
              {count.format(row.errors)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell className="pl-4">Total</TableCell>
          <TableCell className="text-right font-mono text-xs tabular-nums">
            {count.format(requests)}
          </TableCell>
          <TableCell className="pr-4 text-right font-mono text-xs tabular-nums">
            {count.format(errors)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
```

## Select rows

useSelection selects as a file manager does: a click picks one row, Shift + click a range, Ctrl or Cmd + click one more. Each row’s checkbox adds or removes it, and Shift + click on a checkbox fills the range. The status line is read out as it changes.

```tsx
import { Button } from '@omuk/ui/button';
import { Checkbox } from '@omuk/ui/checkbox';
import { useSelection } from '@omuk/ui/selection';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@omuk/ui/table';

const FILES = [
  { id: 'brief', name: 'Brief.pdf', size: '240 KB', changed: 'Today' },
  { id: 'budget', name: 'Budget.xlsx', size: '88 KB', changed: 'Yesterday' },
  { id: 'logo', name: 'Logo.svg', size: '12 KB', changed: '21 Nov' },
  { id: 'notes', name: 'Notes.md', size: '4 KB', changed: '18 Nov' },
  { id: 'photo', name: 'Photo.jpg', size: '3.1 MB', changed: '2 Nov' },
];

export default function TableSelectRows() {
  const selection = useSelection({ items: FILES.map((file) => file.id) });
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex h-8 items-center gap-3">
        <p {...selection.statusProps()} className="text-sm text-muted">
          {selection.count} of {FILES.length} selected
        </p>
        {selection.count > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={(event) => selection.clear(event.nativeEvent)}
          >
            Clear
          </Button>
        )}
      </div>
      <Table containerClassName="rounded-lg inset-ring inset-ring-border">
        <TableHeader>
          <TableRow>
            <TableHead className="w-0 pl-4">
              <Checkbox {...selection.allProps()} />
            </TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="text-right">Size</TableHead>
            <TableHead className="pr-4">Changed</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {FILES.map((file) => (
            <TableRow
              key={file.id}
              className="cursor-default select-none"
              {...selection.rowProps(file.id)}
            >
              <TableCell className="pl-4">
                <Checkbox
                  aria-label={`Select ${file.name}`}
                  {...selection.checkboxProps(file.id)}
                />
              </TableCell>
              <TableCell className="font-medium">{file.name}</TableCell>
              <TableCell className="text-right font-mono text-xs tabular-nums">
                {file.size}
              </TableCell>
              <TableCell className="pr-4 text-muted">{file.changed}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
```

## Props

The parts are the table’s own elements: Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell and TableCaption. Each takes the props of its element.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `containerClassName` | `string` |  | Table: classes for the box that scrolls around the table, such as a frame and a radius. className goes on the <table>. |
| `data-selected` | `boolean` |  | TableRow: marks a picked row with the selected fill. A row with an open menu in it takes the hover fill. |
| `className` | `string` |  | TableHead and TableCell: text-right for numbers, w-0 for a column as narrow as its content. |

## useSelection

From @omuk/ui/selection. It takes the props below and returns props to spread: rowProps(id) on a TableRow, checkboxProps(id) on its Checkbox, allProps() on the head’s Checkbox, statusProps() on the line that counts. It also returns value, count, isSelected(id), selectAll() and clear().

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `string[]` |  | Every row’s id, in the order shown. |
| `value` | `string[]` |  | The selected ids, when the parent keeps them; with onValueChange. |
| `defaultValue` | `string[]` | `[]` | The selected ids at first, when the hook keeps them. |
| `onValueChange` | `(value: string[], details) => void` |  | Called with the new ids, in the items’ order. details.reason is row-press, checkbox, arrow-key, select-all or clear; details.cancel() keeps the old ones. |

## Keyboard

- `Arrow Down` + `Arrow Up`: Move between the rows’ checkboxes.
- `Space`: Selects or clears the row of the checkbox.
- `Shift` + `Arrow Down`: Grows the range from the last row picked; Shift + Arrow Up shrinks it.
- `Home` + `End`: Go to the first or the last row.
- `Ctrl` + `A`: Selects every row (Cmd + A on a Mac).

## Notes

- The header row is 36 tall and the body rows 48. The lines between rows are drawn on the cells, so they never change a row’s height.
- A wide table scrolls sideways inside its box; the page does not.
- For a list that people search, sort and page through, build on these parts and on Pagination, and let the server do the work.
