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
