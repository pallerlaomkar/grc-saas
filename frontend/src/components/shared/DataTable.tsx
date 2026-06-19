import { ReactNode } from 'react';

interface Column<T> {
  key: string;
  header: string;
  render?: (item: T) => ReactNode;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (item: T) => void;
}

export default function DataTable<T extends Record<string, any>>({ columns, data, onRowClick }: Props<T>) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line-200">
            {columns.map((c) => (
              <th key={c.key} className="text-left py-3 px-3 font-mono text-xs text-ink-700 uppercase tracking-wider">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="py-12 text-center text-ink-700 text-sm">
                No records found.
              </td>
            </tr>
          ) : (
            data.map((item, i) => (
              <tr
                key={item.id || i}
                onClick={() => onRowClick?.(item)}
                className={`border-b border-line-200/60 transition-colors ${onRowClick ? 'cursor-pointer hover:bg-paper-100' : ''}`}
              >
                {columns.map((c) => (
                  <td key={c.key} className="py-2.5 px-3">
                    {c.render ? c.render(item) : String(item[c.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
