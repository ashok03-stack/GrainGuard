export default function DataTable({ columns, rows, rowKey, onRow, empty = "No records found.", activeId }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-emerald-100 bg-white shadow-xs">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-emerald-100 bg-emerald-50/70 text-forest font-semibold">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="px-4 py-3 font-semibold text-xs tracking-wider uppercase text-emerald-900/80 whitespace-nowrap">
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-emerald-50">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-slate-500">
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const key = row[rowKey];
              const isSelected = activeId != null && key === activeId;
              return (
                <tr
                  key={key}
                  className={`transition-colors ${
                    onRow ? "cursor-pointer hover:bg-emerald-50/60" : ""
                  } ${isSelected ? "bg-emerald-50/90 font-medium" : "bg-white"}`}
                  onClick={onRow ? () => onRow(row) : undefined}
                >
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3 align-middle text-forest">
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
