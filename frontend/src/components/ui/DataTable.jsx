import { EmptyState } from "./EmptyState";

export const DataTable = ({ columns, data, emptyTitle, emptyDescription, actions }) => {
  if (!data.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="card-panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-orange-50 text-muted">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-5 py-4 font-semibold">
                  {column.label}
                </th>
              ))}
              {actions ? <th className="px-5 py-4 font-semibold">Actions</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-orange-100">
            {data.map((row) => (
              <tr key={row._id} className="bg-white/80">
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-4 align-top text-ink">
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
                {actions ? <td className="px-5 py-4">{actions(row)}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
