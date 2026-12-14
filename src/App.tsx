import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { MotionConfig } from "framer-motion";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { sideOf } from "./lib/side";

// Pages
import Contact from "./Pages/Contact";

// Academy Pages
import AcademyHome from "./Pages/AcademyHome";
import AcademyAbout from "./Pages/AcademyAbout";
import AcademyContact from "./Pages/AcademyContact";
import Courses from "./Pages/Courses";
import Workshops from "./Pages/Workshops";
import Builds from "./Pages/Builds";
import StudentShowcase from "./Pages/StudentShowcase";

// Studio Pages
import StudioHome from "./Pages/StudioHome";
import StudioAbout from "./Pages/StudioAbout";
import StudioContact from "./Pages/StudioContact";
import Services from "./Pages/Services";
import Portfolio from "./Pages/Portfolio";
import Stack from "./Pages/Stack";
import Process from "./Pages/Process";

// Kept out of the main bundle: the admin dashboard and the welcome gateway.
const Admin = lazy(() => import("./Pages/Admin/Admin"));
const Gateway = lazy(() => import("./components/Gateway"));

/** New page: start at the top. Link with a #anchor: scroll to it once the page has rendered. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const timer = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 150);
    return () => clearTimeout(timer);
  }, [pathname, hash]);
  return null;
}

function AppContent() {
  const { pathname } = useLocation();
  const bare = pathname.startsWith("/admin") || pathname === "/" || pathname === "/gateway";
  const side = sideOf(pathname);
  const studio = side === "studio";

  /* The Studio palette and card style, on every Studio page. Academy pages set their own theme. */
  useEffect(() => {
    if (!studio) return;
    document.documentElement.dataset.theme = "studio";
    return () => { delete document.documentElement.dataset.theme; };
  }, [studio]);

  return (
    <div className={`isolate flex min-h-screen flex-col font-body ${bare ? "bg-night" : "bg-paper text-night"}`}>
      {!bare && (
        <a href="#main" className="sr-only z-[60] rounded-lg bg-white px-4 py-2 text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
      )}
      {side !== "main" && <div aria-hidden className={`side-shade side-shade-${side}`} />}
      {!bare && <Navbar />}
      <main id="main" className="flex-1">
        <Suspense fallback={<div className="min-h-screen" />}>
          <Routes>
            <Route path="/" element={<Navigate to="/gateway" replace />} />
            <Route path="/gateway" element={<Gateway />} />

            {/* Global Shared Pages */}
            <Route path="/contact" element={<Contact />} />

            {/* Academy Route Group */}
            <Route path="/academy" element={<AcademyHome />} />
            <Route path="/academy/about" element={<AcademyAbout />} />
            <Route path="/academy/contact" element={<AcademyContact />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/workshops" element={<Workshops />} />
            <Route path="/builds" element={<Builds />} />
            <Route path="/student-showcase" element={<StudentShowcase />} />

            {/* Development (Studio) Route Group */}
            <Route path="/studio" element={<StudioHome />} />
            <Route path="/studio/about" element={<StudioAbout />} />
            <Route path="/studio/contact" element={<StudioContact />} />
            <Route path="/services" element={<Services />} />
            <Route path="/stack" element={<Stack />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/process" element={<Process />} />

            {/* Admin dashboard */}
            <Route path="/admin" element={<Admin />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      {!bare && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <ScrollManager />
        <AppContent />
      </MotionConfig>
    </BrowserRouter>
  );
}
