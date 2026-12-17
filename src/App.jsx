import { lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import ProtectedRoutes from "./components/layout/ProtectedRoutes.jsx";
import ErrorBoundary from "./components/ui/ErrorBoundary.jsx";

const Home = lazy(() => import("./pages/Home.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Welcome = lazy(() => import("./pages/Welcome.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const Bot = lazy(() => import("./pages/Bot.jsx"));
const Arena = lazy(() => import("./pages/Arena.jsx"));
const Missions = lazy(() => import("./pages/Missions.jsx"));
const Journal = lazy(() => import("./pages/Journal.jsx"));
const Learn = lazy(() => import("./pages/Learn.jsx"));
const StockDetail = lazy(() => import("./pages/StockDetail.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));

function PageLoading() {
  return (
    <div className="page-state" role="status" aria-live="polite">
      <span className="page-spinner" aria-hidden="true"></span>
      <p>Loading…</p>
    </div>
  );
}

function SkipLink() {
  function handleClick(e) {
    e.preventDefault();
    const main = document.querySelector("main");
    if (!main) return;
    main.tabIndex = -1;
    main.focus();
  }

  return (
    <a href="#main" className="skip-link" onClick={handleClick}>
      Skip to main content
    </a>
  );
}

export default function App() {
  const location = useLocation();
  return (
    <>
      <SkipLink />
      <ErrorBoundary key={location.pathname}>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoutes />}>
            <Route path="/welcome" element={<Welcome />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/bot" element={<Bot />} />
            <Route path="/arena" element={<Arena />} />
            <Route path="/missions" element={<Missions />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/stock/:symbol" element={<StockDetail />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
    </>
  );
}
