import { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8000/api";

export default function SchemaTableView({ darkMode }) {
  const [schema, setSchema] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTable, setSelectedTable] = useState(null);
  const [tableData, setTableData] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);

  useEffect(() => {
    const fetchSchema = async () => {
      try {
        const res = await axios.get(`${API_BASE}/tables/schema`, {
          headers: { Authorization: "Bearer dummy-token" },
        });
        setSchema(res.data);
      } catch (err) {
        console.error("Failed to fetch schema", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSchema();
  }, []);

  const fetchTableData = async (tableName) => {
    setDataLoading(true);
    setTableData(null);
    try {
      // Fetch first 100 rows from the selected table
      const res = await axios.post(
        `${API_BASE}/query/execute`,
        { sql_query: `SELECT * FROM ${tableName} LIMIT 100` },
        { headers: { Authorization: "Bearer dummy-token" } },
      );
      setTableData(res.data);
    } catch (err) {
      console.error(err);
      setTableData({ error: err.response?.data?.detail || err.message });
    } finally {
      setDataLoading(false);
    }
  };

  const handleTableClick = (tableName) => {
    setSelectedTable(tableName);
    fetchTableData(tableName);
  };

  if (loading) return <div className="text-center py-8">Loading schema...</div>;
  if (!schema)
    return (
      <div className="text-center py-8 text-red-500">
        Failed to load schema.
      </div>
    );

  return (
    <div
      className={`rounded-xl shadow-md ${darkMode ? "bg-gray-800" : "bg-white"}`}
    >
      {/* Table list sidebar + data display */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Left: Table List */}
        <div
          className={`border-r ${darkMode ? "border-gray-700" : "border-gray-200"} p-3`}
        >
          <h3 className="font-bold mb-3 text-lg">📁 Tables</h3>
          <ul className="space-y-1">
            {schema.tables.map((table) => (
              <li key={table.name}>
                <button
                  onClick={() => handleTableClick(table.name)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition ${
                    selectedTable === table.name
                      ? darkMode
                        ? "bg-blue-600 text-white"
                        : "bg-blue-100 text-blue-800"
                      : darkMode
                        ? "hover:bg-gray-700 text-gray-200"
                        : "hover:bg-gray-100 text-gray-700"
                  }`}
                >
                  📋 {table.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Table Data */}
        <div className="md:col-span-2 p-3">
          {selectedTable ? (
            <>
              <h3 className="font-bold mb-3 text-lg flex items-center gap-2">
                📊 Data from{" "}
                <span className="font-mono bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                  {selectedTable}
                </span>
              </h3>
              {dataLoading ? (
                <div className="text-center py-8">Loading data...</div>
              ) : tableData?.error ? (
                <div className="text-red-500 p-4">{tableData.error}</div>
              ) : tableData?.data ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm border-collapse">
                    <thead>
                      <tr className={darkMode ? "bg-gray-700" : "bg-gray-100"}>
                        {tableData.data[0] &&
                          Object.keys(tableData.data[0]).map((key) => (
                            <th
                              key={key}
                              className={`border p-2 text-left ${darkMode ? "border-gray-600" : "border-gray-300"}`}
                            >
                              {key}
                            </th>
                          ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.data.map((row, idx) => (
                        <tr
                          key={idx}
                          className={
                            idx % 2 === 0
                              ? darkMode
                                ? "bg-gray-800"
                                : "bg-white"
                              : darkMode
                                ? "bg-gray-750"
                                : "bg-gray-50"
                          }
                        >
                          {Object.values(row).map((val, i) => (
                            <td
                              key={i}
                              className={`border p-2 ${darkMode ? "border-gray-700" : "border-gray-200"}`}
                            >
                              {val === null ? (
                                <span className="text-gray-400 italic">
                                  NULL
                                </span>
                              ) : (
                                String(val)
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {tableData.data.length === 0 && (
                    <div className="text-center py-4">No rows found.</div>
                  )}
                </div>
              ) : null}
            </>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Select a table to view its data
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
