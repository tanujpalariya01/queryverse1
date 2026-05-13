import { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import DatabaseGraph from "../components/ThreeScene/DatabaseGraph";
import axios from "axios";
import AIAssistant from "../components/AIAssistant";
import SchemaInfo from "../components/SchemaInfo";
import SchemaTableView from "../components/SchemaTableView";
import Background3D from "../components/Background3D";
import ExecutionPlan from "../components/ExecutionPlan";
import { useTheme } from "../context/ThemeContext";

const API_BASE = "http://localhost:8000/api";

export default function Playground() {
  const { darkMode } = useTheme();
  const [sql, setSql] = useState("SELECT * FROM employees LIMIT 10;");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tables, setTables] = useState([]);
  const [relationships, setRelationships] = useState([]);
  const [plan, setPlan] = useState(null);
  const [viewMode, setViewMode] = useState("3d"); // "3d" or "table"

  useEffect(() => {
    const fetchSchema = async () => {
      try {
        const res = await axios.get(`${API_BASE}/tables/schema`, {
          headers: { Authorization: "Bearer dummy-token" },
        });
        const tableNames = res.data.tables.map((t) => ({ name: t.name }));
        const rels = res.data.relationships.map((rel) => ({
          from: rel.from_table,
          to: rel.to_table,
        }));
        setTables(tableNames);
        setRelationships(rels);
      } catch (err) {
        console.error("Failed to fetch schema", err);
        // fallback mock data
        setTables([{ name: "employees" }, { name: "departments" }]);
        setRelationships([{ from: "employees", to: "departments" }]);
      }
    };
    fetchSchema();
  }, []);

  const handleExecute = async () => {
    setLoading(true);
    setPlan(null);
    try {
      const res = await axios.post(
        `${API_BASE}/query/execute`,
        { sql_query: sql },
        { headers: { Authorization: "Bearer dummy-token" } },
      );
      setResults(res.data);
    } catch (err) {
      setResults({ error: err.response?.data?.detail || err.message });
    } finally {
      setLoading(false);
    }
  };

  const fetchPlan = async () => {
    setLoading(true);
    setPlan(null);
    try {
      const res = await axios.post(
        `${API_BASE}/query/explain`,
        { sql_query: sql },
        { headers: { Authorization: "Bearer dummy-token" } },
      );
      setPlan(res.data);
    } catch (err) {
      console.error("Explain error", err);
      setPlan({ error: err.response?.data?.detail || err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Background3D />
      <div
        className={`relative z-10 min-h-screen p-6 transition-colors duration-300 ${
          darkMode
            ? "bg-gray-900/80 backdrop-blur-sm text-white"
            : "bg-white/80 backdrop-blur-sm text-gray-900"
        }`}
      >
        <h1 className="text-4xl font-bold text-blue-600 mb-8">
          SQL Playground
        </h1>
        <SchemaInfo />

        {/* Toggle Buttons */}
        <div className="flex gap-3 mb-4">
          <button
            onClick={() => setViewMode("3d")}
            className={`px-5 py-2 rounded-lg font-medium transition-all ${
              viewMode === "3d"
                ? "bg-blue-600 text-white shadow-md"
                : darkMode
                  ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            🧊 3D Graph
          </button>
          <button
            onClick={() => setViewMode("table")}
            className={`px-5 py-2 rounded-lg font-medium transition-all ${
              viewMode === "table"
                ? "bg-blue-600 text-white shadow-md"
                : darkMode
                  ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            📋 Table View
          </button>
        </div>

        {/* Schema Display (3D or Table) */}
        <div className="mb-6">
          {viewMode === "3d" ? (
            <div className="h-[500px] bg-gray-900 rounded-xl overflow-hidden shadow-md">
              <DatabaseGraph
                tables={tables}
                relationships={relationships}
                onTableClick={(t) =>
                  setSql(`SELECT * FROM ${t.name} LIMIT 10;`)
                }
              />
            </div>
          ) : (
            <SchemaTableView darkMode={darkMode} />
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left side – already used above, so we need to adjust layout? Actually we already placed the schema above.
          We'll keep the query editor and results on the full width below the toggle. */}

          {/* For better UX, we can keep the editor and results below the schema */}
          <div className="lg:col-span-2 space-y-4">
            <Editor
              height="300px"
              language="sql"
              theme={darkMode ? "vs-dark" : "vs-light"}
              value={sql}
              onChange={setSql}
              options={{ fontSize: 14 }}
            />
            <AIAssistant onSqlGenerated={(sql) => setSql(sql)} />
            <div className="flex gap-2">
              <button
                onClick={handleExecute}
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                {loading ? "Running..." : "▶ Run Query"}
              </button>
              <button
                onClick={fetchPlan}
                disabled={loading}
                className="px-6 py-2 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
              >
                {loading ? "Fetching..." : "📊 Explain"}
              </button>
            </div>
            {results && (
              <div
                className={`p-4 rounded-xl shadow-md border overflow-auto max-h-96 ${
                  darkMode
                    ? "bg-gray-800 border-gray-700 text-gray-200"
                    : "bg-white border-gray-200 text-gray-800"
                }`}
              >
                {results.error ? (
                  <pre className="text-red-600">{results.error}</pre>
                ) : (
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr>
                        {results.data?.[0] &&
                          Object.keys(results.data[0]).map((key) => (
                            <th
                              key={key}
                              className={`border p-2 ${
                                darkMode
                                  ? "border-gray-700 bg-gray-700 text-gray-200"
                                  : "border-gray-300 bg-gray-100 text-gray-800"
                              }`}
                            >
                              {key}
                            </th>
                          ))}
                      </tr>
                    </thead>
                    <tbody>
                      {results.data?.map((row, i) => (
                        <tr key={i}>
                          {Object.values(row).map((val, j) => (
                            <td
                              key={j}
                              className={`border p-2 ${
                                darkMode ? "border-gray-700" : "border-gray-300"
                              }`}
                            >
                              {val}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
            {plan && <ExecutionPlan planData={plan} />}
          </div>
        </div>
      </div>
    </>
  );
}
