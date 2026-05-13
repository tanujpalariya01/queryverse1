import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ThemeProvider } from "./context/ThemeContext";
import Background3D from "./components/Background3D";
import Landing from "./pages/Landing";
import Arena from "./pages/Arena";
import Playground from "./pages/Playground";
import Dashboard from "./pages/Dashboard";
import Interview from "./pages/Interview";
import Navbar from "./components/Navbar";
import AnimatedPage from "./components/AnimatedPage";
import PDFNotes from "./pages/PDFNotes";

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <AnimatedPage>
              <Landing />
            </AnimatedPage>
          }
        />
        <Route
          path="/arena"
          element={
            <AnimatedPage>
              <Arena />
            </AnimatedPage>
          }
        />
        <Route
          path="/playground"
          element={
            <AnimatedPage>
              <Playground />
            </AnimatedPage>
          }
        />
        <Route
          path="/dashboard"
          element={
            <AnimatedPage>
              <Dashboard />
            </AnimatedPage>
          }
        />
        <Route
          path="/interview"
          element={
            <AnimatedPage>
              <Interview />
            </AnimatedPage>
          }
        />
        <Route
          path="/pdf-notes"
          element={
            <AnimatedPage>
              <PDFNotes />
            </AnimatedPage>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="min-h-screen transition-colors duration-300 dark:bg-gray-900 bg-gray-50">
          <Background3D />
          <Navbar />
          <AnimatedRoutes />
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
