export default function DataTable({ columns, rows }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-indigo-50 text-indigo-800">
          <tr>
            {columns.map((c) => (
              <th key={c.header || "actions"} className="px-4 py-3 font-semibold">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id} className="border-t border-indigo-100">
              {columns.map((c) => (
                <td key={c.header || "actions"} className="px-4 py-3.5">
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}