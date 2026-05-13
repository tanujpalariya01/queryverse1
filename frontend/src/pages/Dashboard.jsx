import { useState, useEffect } from "react";
import axios from "axios";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Background3D from "../components/Background3D";
import { useTheme } from "../context/ThemeContext";

const API_BASE = "http://localhost:8000/api";

export default function Dashboard() {
  const { darkMode } = useTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(`${API_BASE}/learning/stats`, {
          headers: { Authorization: "Bearer dummy-token" },
        });
        setStats(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading)
    return <div className="p-6 text-gray-700">Loading dashboard...</div>;
  if (!stats)
    return <div className="p-6 text-red-600">Failed to load stats.</div>;

  const completionPercent =
    (stats.completed_challenges / stats.total_challenges) * 100;
  const nextBadgeXP = stats.xp < 500 ? 500 : stats.xp < 2000 ? 2000 : null;
  const xpToNextBadge = nextBadgeXP ? nextBadgeXP - stats.xp : 0;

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
        <h1 className="text-4xl font-bold text-blue-600 mb-8">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* XP Circle */}
          <div
            className={`rounded-xl shadow-md p-4 text-center border ${
              darkMode
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >
            <h2 className="text-xl font-semibold mb-2">Total XP</h2>
            <div className="w-32 h-32 mx-auto">
              <CircularProgressbar
                value={stats.xp}
                maxValue={nextBadgeXP || stats.xp}
                text={`${stats.xp}`}
                styles={buildStyles({
                  textColor: darkMode ? "#60a5fa" : "#2563eb",
                  pathColor: darkMode ? "#60a5fa" : "#2563eb",
                  trailColor: darkMode ? "#374151" : "#e2e8f0",
                })}
              />
            </div>
            {nextBadgeXP && (
              <p className="text-sm text-gray-500 mt-2">
                {xpToNextBadge} XP to next badge
              </p>
            )}
          </div>

          {/* Streak */}
          <div
            className={`rounded-xl shadow-md p-4 text-center border ${
              darkMode
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >
            <h2 className="text-xl font-semibold mb-2">🔥 Current Streak</h2>
            <p className="text-5xl font-bold text-blue-600">{stats.streak}</p>
            <p className="text-sm text-gray-500 mt-2">days in a row</p>
          </div>

          {/* Badges */}
          <div
            className={`rounded-xl shadow-md p-4 border ${
              darkMode
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >
            <h2 className="text-xl font-semibold mb-2">🏅 Badges Earned</h2>
            {stats.badges.length === 0 ? (
              <p className="text-gray-500">No badges yet. Keep learning!</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {stats.badges.map((badge, i) => (
                  <span
                    key={i}
                    className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* XP History Chart */}
          <div
            className={`rounded-xl shadow-md p-4 border ${
              darkMode
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >
            <h2 className="text-xl font-semibold mb-4">
              XP Progress (Last 7 Days)
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.xp_history}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={darkMode ? "#4b5563" : "#cbd5e1"}
                />
                <XAxis
                  dataKey="date"
                  stroke={darkMode ? "#9ca3af" : "#64748b"}
                />
                <YAxis stroke={darkMode ? "#9ca3af" : "#64748b"} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: darkMode ? "#1f2937" : "#ffffff",
                    borderColor: darkMode ? "#374151" : "#cbd5e1",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="xp"
                  stroke="#3b82f6"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Challenge Completion Progress */}
          <div
            className={`rounded-xl shadow-md p-4 text-center border ${
              darkMode
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >
            <h2 className="text-xl font-semibold mb-4">Challenge Completion</h2>
            <div className="w-40 h-40 mx-auto">
              <CircularProgressbar
                value={completionPercent}
                text={`${stats.completed_challenges}/${stats.total_challenges}`}
                styles={buildStyles({
                  textColor: darkMode ? "#60a5fa" : "#2563eb",
                  pathColor: darkMode ? "#60a5fa" : "#2563eb",
                  trailColor: darkMode ? "#374151" : "#e2e8f0",
                })}
              />
            </div>
            <p className="mt-4 text-gray-600">
              You've completed {stats.completed_challenges} out of{" "}
              {stats.total_challenges} challenges.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
