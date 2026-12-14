import { ListRow, ListRowMeta } from '@omuk/ui/list-row';
import { useSelection } from '@omuk/ui/selection';
import { FileTextIcon } from 'lucide-react';

const DOCS = [
  { id: 'plan', title: 'Release plan', changed: '2h' },
  { id: 'notes', title: 'Meeting notes', changed: '1d' },
  { id: 'spec', title: 'Search spec', changed: '3d' },
  { id: 'retro', title: 'Retro, November', changed: '1w' },
  { id: 'faq', title: 'Support FAQ', changed: '2w' },
];

export default function ListRowSelectMany() {
  const selection = useSelection({ items: DOCS.map((doc) => doc.id) });
  return (
    <div className="flex w-full max-w-64 flex-col gap-2">
      <div
        className="flex flex-col gap-0.5"
        {...selection.listProps('Documents')}
      >
        {DOCS.map((doc) => (
          <ListRow key={doc.id} {...selection.optionProps(doc.id)}>
            <FileTextIcon strokeWidth={1.5} aria-hidden />
            {doc.title}
            <ListRowMeta>{doc.changed}</ListRowMeta>
          </ListRow>
        ))}
      </div>
      <p {...selection.statusProps()} className="px-3 text-xs text-muted">
        {selection.count} selected
      </p>
    </div>
  );
}
