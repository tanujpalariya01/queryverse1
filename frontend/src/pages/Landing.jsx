import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { TypeAnimation } from "react-type-animation";

export default function Landing() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.3], [1, 0.9]);

  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div ref={containerRef} className="relative z-10 overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated gradient orbs */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-blue-500/20 blur-3xl animate-pulse"
            style={{
              transform: `translate(${mousePosition.x * 50}px, ${mousePosition.y * 30}px)`,
            }}
          />
          <div
            className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-purple-500/20 blur-3xl animate-pulse delay-1000"
            style={{
              transform: `translate(${-mousePosition.x * 40}px, ${-mousePosition.y * 20}px)`,
            }}
          />
        </div>

        <motion.div
          style={{ opacity, scale }}
          className="text-center px-4 z-10"
        >
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, type: "spring" }}
          >
            <h1 className="text-7xl md:text-9xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
              QueryVerse
            </h1>
          </motion.div>

          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-6 text-2xl md:text-3xl text-gray-300"
          >
            <TypeAnimation
              sequence={[
                "Master SQL with AI",
                2000,
                "Learn through 3D worlds",
                2000,
                "Earn XP & badges",
                2000,
                "Ace your interview",
                2000,
              ]}
              wrapper="span"
              speed={50}
              repeat={Infinity}
              className="border-r-2 border-blue-500 pr-2"
            />
          </motion.div>

          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mt-8 flex gap-4 justify-center"
          >
            <Link
              to="/arena"
              className="group relative px-8 py-4 bg-blue-600 rounded-full font-semibold text-lg overflow-hidden shadow-2xl hover:shadow-blue-500/50 transition-all"
            >
              <span className="relative z-10">Start Learning 🚀</span>
              <span className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </Link>
            <a
              href="#features"
              className="px-8 py-4 border-2 border-blue-500 text-blue-400 rounded-full font-semibold text-lg hover:bg-blue-500/10 transition backdrop-blur-sm"
            >
              Explore Features
            </a>
          </motion.div>

          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2 cursor-pointer"
            onClick={() =>
              document
                .getElementById("features")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            <svg
              className="w-8 h-8 text-blue-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section with 3D cards */}
      <section
        id="features"
        className="py-24 px-4 bg-black/30 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
            Why QueryVerse?
          </h2>
          <p className="text-gray-300 mt-4 text-xl max-w-2xl mx-auto">
            Experience SQL learning like never before
          </p>
        </motion.div>

        <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              title: "3D Database View",
              desc: "Explore tables as floating interactive nodes with animated relationships.",
              icon: "🌌",
              gradient: "from-blue-500 to-cyan-500",
              delay: 0,
            },
            {
              title: "AI SQL Assistant",
              desc: "Type natural language, get SQL queries + clear explanations instantly.",
              icon: "🧠",
              gradient: "from-purple-500 to-pink-500",
              delay: 0.1,
            },
            {
              title: "Gamified Learning",
              desc: "Earn XP, maintain streaks, unlock badges, and level up.",
              icon: "🏆",
              gradient: "from-yellow-500 to-orange-500",
              delay: 0.2,
            },
            {
              title: "Interview Mode",
              desc: "Practice timed SQL questions with real‑time AI feedback.",
              icon: "🎤",
              gradient: "from-green-500 to-teal-500",
              delay: 0.3,
            },
          ].map((feat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 50, rotateY: 15 }}
              whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
              transition={{ delay: feat.delay, duration: 0.5, type: "spring" }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.05, rotateY: 5 }}
              className="group perspective-1000"
            >
              <div
                className={`relative bg-gradient-to-br ${feat.gradient} p-[2px] rounded-2xl shadow-2xl overflow-hidden`}
              >
                <div className="bg-black/60 backdrop-blur-md rounded-2xl p-6 h-full transition-all group-hover:bg-black/40">
                  <div className="text-6xl mb-4">{feat.icon}</div>
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-gray-300">{feat.desc}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Live Demo Preview */}
      <section className="py-24 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto"
        >
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">
              See the Magic in Action
            </h2>
            <p className="text-gray-300 text-lg">
              Interact with your database in real‑time 3D
            </p>
          </div>
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur-xl opacity-50 group-hover:opacity-100 transition duration-500" />
            <div className="relative bg-gray-900/80 backdrop-blur-sm rounded-2xl p-2">
              <img
                src="https://placehold.co/1200x600/1e293b/00f3ff?text=3D+SQL+Playground+Demo"
                alt="QueryVerse Demo"
                className="rounded-xl w-full shadow-2xl border border-gray-700"
              />
            </div>
          </div>
          <div className="mt-8 text-center">
            <Link
              to="/playground"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 rounded-full font-semibold hover:bg-blue-700 transition transform hover:scale-105"
            >
              Try the Playground 💻
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Stats Counter Section */}
      <section className="py-20 px-4 bg-black/40 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          {[
            { value: 500, label: "Active Learners", suffix: "+" },
            { value: 50, label: "Interactive Challenges", suffix: "+" },
            { value: 24, label: "Hours of Content", suffix: "/7" },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.2, duration: 0.5 }}
              viewport={{ once: true }}
              className="bg-white/5 rounded-2xl p-6 backdrop-blur-sm border border-white/10"
            >
              <div className="text-5xl font-bold text-blue-400">
                {stat.value}
                <span className="text-2xl">{stat.suffix}</span>
              </div>
              <div className="text-gray-300 mt-2 text-lg">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials Carousel */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-12">
            What Our Users Say
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Alex Johnson",
                role: "Data Analyst",
                text: "The 3D visualisation finally made JOINs click for me!",
                avatar: "👨‍💻",
              },
              {
                name: "Maria Garcia",
                role: "CS Student",
                text: "AI assistant is a lifesaver – I learned SQL twice as fast.",
                avatar: "👩‍🎓",
              },
              {
                name: "David Kim",
                role: "Software Engineer",
                text: "Interview mode prepared me for real technical screenings.",
                avatar: "👨‍🔧",
              },
            ].map((testimonial, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.2 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                className="bg-white/5 rounded-2xl p-6 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition"
              >
                <div className="text-5xl mb-4">{testimonial.avatar}</div>
                <p className="text-gray-200 italic">“{testimonial.text}”</p>
                <div className="mt-4 font-bold text-blue-400">
                  {testimonial.name}
                </div>
                <div className="text-sm text-gray-400">{testimonial.role}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-4">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="max-w-4xl mx-auto text-center bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 shadow-2xl"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Master SQL?
          </h2>
          <p className="text-white/90 text-xl mb-8">
            Join thousands of learners building real‑world query skills.
          </p>
          <Link
            to="/arena"
            className="inline-block px-8 py-4 bg-white text-blue-600 rounded-full font-bold text-lg shadow-xl hover:bg-gray-100 transition transform hover:scale-105"
          >
            Start Your Journey 🚀
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-gray-500 text-sm border-t border-gray-800">
        © 2026 QueryVerse. All rights reserved. Made with 💙 for SQL learners.
      </footer>
    </div>
  );
}
