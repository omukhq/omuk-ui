import { DocSection, Example, KeysTable, Notes, PropsTable } from '../blocks';
import Invoices from '../examples/table/invoices';
import invoicesSource from '../examples/table/invoices.tsx?raw';
import TablePlayground from '../examples/table/playground';
import SelectRows from '../examples/table/select-rows';
import selectRowsSource from '../examples/table/select-rows.tsx?raw';
import Totals from '../examples/table/totals';
import totalsSource from '../examples/table/totals.tsx?raw';

export default function TablePage() {
  return (
    <>
      <DocSection
        title="Playground"
        description="Change the props on the right. The table and its code follow."
      >
        <TablePlayground />
      </DocSection>
      <DocSection
        title="Rows with an action"
        description="Numbers sit on the right, in mono at the extra-small size, so the digits line up. A row’s actions go in a menu behind an extra-small ghost button at the row’s end."
      >
        <Example source={invoicesSource} align="start">
          <Invoices />
        </Example>
      </DocSection>
      <DocSection
        title="A footer and a caption"
        description="TableFooter holds the totals on the panel fill. TableCaption says what the table shows; it sits under the table."
      >
        <Example source={totalsSource} align="start">
          <Totals />
        </Example>
      </DocSection>
      <DocSection
        title="Select rows"
        description="useSelection selects as a file manager does: a click picks one row, Shift + click a range, Ctrl or Cmd + click one more. Each row’s checkbox adds or removes it, and Shift + click on a checkbox fills the range. The status line is read out as it changes."
      >
        <Example source={selectRowsSource} align="start">
          <SelectRows />
        </Example>
      </DocSection>
      <DocSection
        title="Props"
        description="The parts are the table’s own elements: Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell and TableCaption. Each takes the props of its element."
      >
        <PropsTable
          rows={[
            {
              name: 'containerClassName',
              type: 'string',
              description:
                'Table: classes for the box that scrolls around the table, such as a frame and a radius. className goes on the <table>.',
            },
            {
              name: 'data-selected',
              type: 'boolean',
              description:
                'TableRow: marks a picked row with the selected fill. A row with an open menu in it takes the hover fill.',
            },
            {
              name: 'className',
              type: 'string',
              description:
                'TableHead and TableCell: text-right for numbers, w-0 for a column as narrow as its content.',
            },
          ]}
        />
      </DocSection>
      <DocSection
        title="useSelection"
        description="From @omuk/ui/selection. It takes the props below and returns props to spread: rowProps(id) on a TableRow, checkboxProps(id) on its Checkbox, allProps() on the head’s Checkbox, statusProps() on the line that counts. It also returns value, count, isSelected(id), selectAll() and clear()."
      >
        <PropsTable
          rows={[
            {
              name: 'items',
              type: 'string[]',
              description: 'Every row’s id, in the order shown.',
            },
            {
              name: 'value',
              type: 'string[]',
              description:
                'The selected ids, when the parent keeps them; with onValueChange.',
            },
            {
              name: 'defaultValue',
              type: 'string[]',
              default: '[]',
              description:
                'The selected ids at first, when the hook keeps them.',
            },
            {
              name: 'onValueChange',
              type: '(value: string[], details) => void',
              description:
                'Called with the new ids, in the items’ order. details.reason is row-press, checkbox, arrow-key, select-all or clear; details.cancel() keeps the old ones.',
            },
          ]}
        />
      </DocSection>
      <DocSection title="Keyboard">
        <KeysTable
          rows={[
            ['Arrow Down + Arrow Up', 'Move between the rows’ checkboxes.'],
            ['Space', 'Selects or clears the row of the checkbox.'],
            [
              'Shift + Arrow Down',
              'Grows the range from the last row picked; Shift + Arrow Up shrinks it.',
            ],
            ['Home + End', 'Go to the first or the last row.'],
            ['Ctrl + A', 'Selects every row (Cmd + A on a Mac).'],
          ]}
        />
      </DocSection>
      <DocSection title="Notes">
        <Notes
          items={[
            'The header row is 36 tall and the body rows 48. The lines between rows are drawn on the cells, so they never change a row’s height.',
            'A wide table scrolls sideways inside its box; the page does not.',
            'For a list that people search, sort and page through, build on these parts and on Pagination, and let the server do the work.',
          ]}
        />
      </DocSection>
    </>
  );
}
