import { useEffect, useState } from "react";
import axios from "axios";
import Editor from "@monaco-editor/react";
import SchemaInfo from "../components/SchemaInfo";
import Background3D from "../components/Background3D";
import { useTheme } from "../context/ThemeContext";

const API_BASE = "http://localhost:8000/api";

export default function Arena() {
  const { darkMode } = useTheme();
  const [challenges, setChallenges] = useState([]);
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [sql, setSql] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchChallenges();
  }, []);

  const fetchChallenges = async () => {
    try {
      const res = await axios.get(`${API_BASE}/learning/challenges`, {
        headers: { Authorization: "Bearer dummy-token" },
      });
      setChallenges(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async () => {
    if (!selectedChallenge) return;
    setLoading(true);
    setResult(null);
    try {
      const response = await axios.post(
        `${API_BASE}/learning/complete-challenge/${selectedChallenge.id}`,
        { sql_query: sql },
        { headers: { Authorization: "Bearer dummy-token" } },
      );
      setResult({ success: true, data: response.data });
    } catch (err) {
      setResult({
        success: false,
        error: err.response?.data?.detail || err.message,
      });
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
          Learning Arena
        </h1>
        <SchemaInfo />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8 mt-6">
          {challenges.map((ch) => (
            <div
              key={ch.id}
              onClick={() => {
                setSelectedChallenge(ch);
                setSql(ch.sql_check_query || "");
                setResult(null);
              }}
              className={`cursor-pointer p-4 rounded-xl border transition-all shadow-sm ${
                selectedChallenge?.id === ch.id
                  ? darkMode
                    ? "border-blue-500 ring-2 ring-blue-400 bg-gray-800"
                    : "border-blue-500 ring-2 ring-blue-200 bg-white"
                  : darkMode
                    ? "border-gray-700 bg-gray-800/50 hover:bg-gray-800"
                    : "border-gray-200 bg-white hover:shadow-md"
              }`}
            >
              <h3
                className={`text-xl font-bold ${darkMode ? "text-white" : "text-gray-800"}`}
              >
                {ch.title}
              </h3>
              <p
                className={`text-sm mt-1 ${darkMode ? "text-gray-300" : "text-gray-600"}`}
              >
                {ch.description}
              </p>
              <div className="flex justify-between mt-3 text-xs">
                <span className="text-yellow-600">⭐ {ch.xp_reward} XP</span>
                <span className="text-purple-600">📊 {ch.difficulty}</span>
              </div>
            </div>
          ))}
        </div>
        {selectedChallenge && (
          <div
            className={`rounded-xl shadow-md p-4 border ${
              darkMode
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >
            <h2
              className={`text-2xl font-semibold mb-2 ${darkMode ? "text-white" : "text-gray-800"}`}
            >
              {selectedChallenge.title}
            </h2>
            <Editor
              height="200px"
              language="sql"
              theme={darkMode ? "vs-dark" : "vs-light"}
              value={sql}
              onChange={(value) => setSql(value)}
              options={{ fontSize: 14, minimap: { enabled: false } }}
            />
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="mt-4 px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition"
            >
              {loading ? "Running..." : "Run Query"}
            </button>
            {result && (
              <div
                className={`mt-4 p-3 rounded ${
                  result.success
                    ? darkMode
                      ? "bg-green-900 text-green-200"
                      : "bg-green-100 text-green-800"
                    : darkMode
                      ? "bg-red-900 text-red-200"
                      : "bg-red-100 text-red-800"
                }`}
              >
                {result.success ? (
                  <div>
                    <p>✅ {result.data.message}</p>
                    <p>XP gained: {result.data.xp_gained}</p>
                    <p>Total XP: {result.data.total_xp}</p>
                    <p>Streak: {result.data.streak}</p>
                    {result.data.new_badges.length > 0 && (
                      <p>🏅 New badges: {result.data.new_badges.join(", ")}</p>
                    )}
                  </div>
                ) : (
                  <p>❌ Error: {result.error}</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
