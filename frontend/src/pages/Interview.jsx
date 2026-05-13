import { useState, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import axios from "axios";
import SchemaInfo from "../components/SchemaInfo";
import Background3D from "../components/Background3D";
import { useTheme } from "../context/ThemeContext";

const API_BASE = "http://localhost:8000/api";

export default function Interview() {
  const { darkMode } = useTheme();
  const [question, setQuestion] = useState(null);
  const [sql, setSql] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const timerRef = useRef(null);

  const fetchQuestion = async (difficulty = "") => {
    const url = difficulty
      ? `${API_BASE}/interview/question?difficulty=${difficulty}`
      : `${API_BASE}/interview/question`;
    try {
      const res = await axios.get(url, {
        headers: { Authorization: "Bearer dummy-token" },
      });
      setQuestion(res.data);
      setTimeLeft(res.data.time_limit);
      setSql("");
      setFeedback(null);
      setSubmitted(false);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleTimeOut();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTimeOut = () => {
    setFeedback({
      correct: false,
      feedback: "⏰ Time's up! Click 'New Question' to try another.",
    });
    setSubmitted(true);
  };

  const handleSubmit = async () => {
    if (submitted) return;
    setLoading(true);
    try {
      const res = await axios.post(
        `${API_BASE}/interview/submit`,
        { question_id: question.id, user_sql: sql },
        { headers: { Authorization: "Bearer dummy-token" } },
      );
      setFeedback(res.data);
      setSubmitted(true);
      if (timerRef.current) clearInterval(timerRef.current);
    } catch (err) {
      setFeedback({
        correct: false,
        feedback: err.response?.data?.detail || "Submission error",
      });
    } finally {
      setLoading(false);
    }
  };

  const newQuestion = () => fetchQuestion();

  useEffect(() => {
    fetchQuestion();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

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
        <h1 className="text-4xl font-bold text-blue-600 mb-4">
          🗣️ Interview Mode
        </h1>
        <SchemaInfo />
        {question ? (
          <>
            <div
              className={`rounded-xl shadow-md p-4 mb-6 border ${
                darkMode
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-gray-200"
              }`}
            >
              <div className="flex justify-between items-start flex-wrap">
                <div>
                  <h2
                    className={`text-2xl font-bold ${darkMode ? "text-white" : "text-gray-800"}`}
                  >
                    {question.title}
                  </h2>
                  <p
                    className={`mt-1 ${darkMode ? "text-gray-300" : "text-gray-600"}`}
                  >
                    {question.description}
                  </p>
                  <div className="flex gap-2 mt-2">
                    <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs font-medium">
                      {question.difficulty}
                    </span>
                    <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-medium">
                      ⏱️ {timeLeft}s left
                    </span>
                  </div>
                  {question.hint && (
                    <p className="text-sm text-blue-600 mt-2">
                      💡 Hint: {question.hint}
                    </p>
                  )}
                </div>
                <button
                  onClick={newQuestion}
                  className="bg-gray-200 text-gray-700 px-3 py-1 rounded-md hover:bg-gray-300 transition"
                >
                  New Question
                </button>
              </div>
            </div>

            <div
              className={`rounded-xl shadow-md p-4 border ${
                darkMode
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-gray-200"
              }`}
            >
              <Editor
                height="250px"
                language="sql"
                theme={darkMode ? "vs-dark" : "vs-light"}
                value={sql}
                onChange={setSql}
              />
              <div className="flex justify-between mt-4">
                <button
                  onClick={handleSubmit}
                  disabled={loading || submitted}
                  className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {loading ? "Checking..." : "Submit Answer"}
                </button>
                {!submitted && (
                  <button
                    onClick={newQuestion}
                    className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  >
                    Skip / New
                  </button>
                )}
              </div>
            </div>

            {feedback && (
              <div
                className={`mt-4 p-4 rounded-xl ${
                  feedback.correct
                    ? darkMode
                      ? "bg-green-900 text-green-200"
                      : "bg-green-100 text-green-800"
                    : darkMode
                      ? "bg-red-900 text-red-200"
                      : "bg-red-100 text-red-800"
                } border`}
              >
                <p>{feedback.feedback}</p>
                {feedback.xp_gained && <p>✨ +{feedback.xp_gained} XP</p>}
              </div>
            )}
          </>
        ) : (
          <p className="text-gray-600 mt-4">Loading interview question...</p>
        )}
      </div>
    </>
  );
}
