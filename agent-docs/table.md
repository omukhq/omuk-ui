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
} from 'omuk-ui/table';
```

Source: `src/table.tsx`. Page: https://ui.omuk.dev/docs/table

## Rows with an action

Numbers sit on the right, in mono at the extra-small size, so the digits line up. A row’s actions go in a menu behind an extra-small ghost button at the row’s end.

```tsx
import { MoreHorizontalIcon } from 'lucide-react';
import { Badge } from 'omuk-ui/badge';
import { Button } from 'omuk-ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'omuk-ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'omuk-ui/table';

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
} from 'omuk-ui/table';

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

## Props

The parts are the table’s own elements: Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell and TableCaption. Each takes the props of its element.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `containerClassName` | `string` |  | Table: classes for the box that scrolls around the table, such as a frame and a radius. className goes on the <table>. |
| `data-selected` | `boolean` |  | TableRow: marks a picked row with the selected fill. A row with an open menu in it takes the hover fill. |
| `className` | `string` |  | TableHead and TableCell: text-right for numbers, w-0 for a column as narrow as its content. |

## Notes

- The header row is 36 tall and the body rows 48. The lines between rows are drawn on the cells, so they never change a row’s height.
- A wide table scrolls sideways inside its box; the page does not.
- For a list that people search, sort and page through, build on these parts and on Pagination, and let the server do the work.
