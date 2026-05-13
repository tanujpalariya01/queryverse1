import { useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8000/api";

export default function AIAssistant({ onSqlGenerated }) {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await axios.post(
        `${API_BASE}/ai/translate`,
        { prompt },
        { headers: { Authorization: "Bearer dummy-token" } },
      );
      setResult(res.data);
      if (onSqlGenerated) onSqlGenerated(res.data.sql);
    } catch (err) {
      setResult({ error: err.response?.data?.detail || err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
      <h3 className="text-xl font-bold text-blue-600 mb-2 flex items-center gap-2">
        🤖 AI SQL Assistant
      </h3>
      <textarea
        className="w-full bg-gray-50 text-gray-900 p-2 rounded-lg border border-gray-300 focus:ring-1 focus:ring-blue-400 focus:outline-none"
        rows="3"
        placeholder="Ask in plain English… e.g., 'Show top 5 highest salary employees'"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />
      <button
        onClick={handleAsk}
        disabled={loading}
        className="mt-2 px-4 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
      >
        {loading ? "Thinking..." : "Generate SQL"}
      </button>
      {result && (
        <div className="mt-3">
          {result.error ? (
            <div className="text-red-600 text-sm">{result.error}</div>
          ) : (
            <>
              <pre className="bg-gray-100 p-2 rounded text-green-700 text-sm overflow-auto border border-gray-200">
                {result.sql}
              </pre>
              <p className="text-gray-600 text-sm mt-1">{result.explanation}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
