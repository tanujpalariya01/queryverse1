import { useState } from "react";

const SCHEMA = {
  tables: [
    {
      name: "employees",
      columns: [
        "id (INT)",
        "name (VARCHAR)",
        "department (VARCHAR)",
        "dept_id (INT)",
        "salary (INT)",
      ],
      sample: [
        { id: 1, name: "Alice", department: "IT", dept_id: 1, salary: 85000 },
        { id: 2, name: "Bob", department: "HR", dept_id: 2, salary: 52000 },
        { id: 3, name: "Charlie", department: "IT", dept_id: 1, salary: 95000 },
      ],
    },
    {
      name: "departments",
      columns: ["id (INT)", "department_name (VARCHAR)"],
      sample: [
        { id: 1, department_name: "IT" },
        { id: 2, department_name: "HR" },
        { id: 3, department_name: "Sales" },
      ],
    },
  ],
};

export default function SchemaInfo() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-6 transition">
      <div
        className="flex justify-between items-center cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <h3 className="text-blue-600 font-bold text-lg flex items-center gap-2">
          📊 Database Schema
        </h3>
        <span className="text-gray-500 text-xl">{expanded ? "▲" : "▼"}</span>
      </div>
      {expanded && (
        <div className="mt-3 space-y-4">
          {SCHEMA.tables.map((table) => (
            <div key={table.name} className="border-t border-gray-100 pt-3">
              <h4 className="text-gray-800 font-semibold">📌 {table.name}</h4>
              <ul className="list-disc list-inside text-sm text-gray-600 ml-2 mt-1">
                {table.columns.map((col) => (
                  <li key={col}>{col}</li>
                ))}
              </ul>
              <div className="mt-2 text-xs text-gray-500 font-mono">
                <span className="font-semibold">Sample rows:</span>
                <pre className="bg-gray-50 p-2 rounded mt-1 overflow-auto text-gray-700">
                  {JSON.stringify(table.sample, null, 2)}
                </pre>
              </div>
            </div>
          ))}
          <p className="text-xs text-blue-500 mt-3">
            💡 Use these tables and columns in your SQL queries.
          </p>
        </div>
      )}
    </div>
  );
}
