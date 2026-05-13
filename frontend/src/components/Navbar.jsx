import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { useState, useEffect } from "react";
import XPAvatar from "./XPAvatar";
import axios from "axios";

const API_BASE = "http://localhost:8000/api";

export default function Navbar() {
  const location = useLocation();
  const { darkMode, toggleTheme } = useTheme();
  const [hovered, setHovered] = useState(null);
  const [userXP, setUserXP] = useState(0);
  const [xpLoading, setXpLoading] = useState(true);

  useEffect(() => {
    const fetchUserXP = async () => {
      try {
        const res = await axios.get(`${API_BASE}/learning/stats`, {
          headers: { Authorization: "Bearer dummy-token" },
        });
        setUserXP(res.data.xp);
      } catch (err) {
        console.error("Failed to fetch XP", err);
      } finally {
        setXpLoading(false);
      }
    };
    fetchUserXP();
  }, []);

  const links = [
    { to: "/", label: "🏠 Home", icon: "🏠" },
    { to: "/arena", label: "🏆 Arena", icon: "🏆" },
    { to: "/playground", label: "💻 Playground", icon: "💻" },
    { to: "/dashboard", label: "📊 Dashboard", icon: "📊" },
    { to: "/interview", label: "🎤 Interview", icon: "🎤" },
    { to: "/pdf-notes", label: "📘 My Notes", icon: "📘" },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 20 }}
      className={`sticky top-4 z-50 mx-auto w-[95%] max-w-7xl rounded-2xl backdrop-blur-xl border shadow-2xl transition-all duration-300 ${
        darkMode
          ? "bg-gray-900/80 border-gray-800 shadow-blue-900/20"
          : "bg-white/80 border-gray-200 shadow-blue-500/10"
      }`}
    >
      <div className="flex justify-between items-center h-16 px-6">
        {/* Logo with 3D tilt on hover */}
        <motion.div
          whileHover={{ rotateX: 5, rotateY: 5, scale: 1.02 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="text-xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent"
        >
          QueryVerse
        </motion.div>

        {/* Navigation Links */}
        <div className="hidden md:flex space-x-1">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onMouseEnter={() => setHovered(link.to)}
              onMouseLeave={() => setHovered(null)}
              className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                location.pathname === link.to
                  ? darkMode
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-blue-500 text-white shadow-md"
                  : darkMode
                    ? "text-gray-300 hover:bg-gray-800/70"
                    : "text-gray-700 hover:bg-gray-100/80"
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="text-lg">{link.icon}</span>
                {link.label}
              </span>
              {hovered === link.to && location.pathname !== link.to && (
                <motion.span
                  layoutId="navbar-hover"
                  className={`absolute inset-0 rounded-xl ${
                    darkMode ? "bg-gray-800/50" : "bg-gray-100/80"
                  } -z-10`}
                  transition={{ duration: 0.2 }}
                />
              )}
            </Link>
          ))}
        </div>

        {/* XP Avatar + Theme Toggle */}
        <div className="flex items-center gap-3">
          {!xpLoading && userXP >= 0 && (
            <div className="w-10 h-10">
              <XPAvatar xp={userXP} size="small" />
            </div>
          )}
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05, rotateZ: 5 }}
            onClick={toggleTheme}
            className={`relative p-2 rounded-full transition-all duration-300 ${
              darkMode
                ? "bg-gray-800 text-yellow-400 hover:bg-gray-700"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            } shadow-md`}
          >
            {darkMode ? (
              <span className="text-xl">☀️</span>
            ) : (
              <span className="text-xl">🌙</span>
            )}
            <span className="sr-only">Toggle theme</span>
          </motion.button>
        </div>
      </div>
    </motion.nav>
  );
}
