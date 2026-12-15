/**
 * File: src/App.jsx
 * All page routes. Public: Home, Login. Behind login: Welcome (sidebar layout), Dashboard, Bot, Missions, Stock page (full screen).
 * Used by: main.jsx
 */
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Welcome from "./pages/Welcome.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Bot from "./pages/Bot.jsx";
import Missions from "./pages/Missions.jsx";
import StockDetail from "./pages/StockDetail.jsx";
import NotFound from "./pages/NotFound.jsx";
import ProtectedRoutes from "./components/layout/ProtectedRoutes.jsx";
import Layout from "./components/layout/Layout.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoutes />}>
        <Route element={<Layout />}>
          <Route
            path="/welcome"
            element={<Welcome />}
          />
        </Route>

        {/* These pages are full screen with their own header, so no sidebar layout */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/bot" element={<Bot />} />
        <Route path="/missions" element={<Missions />} />
        <Route path="/stock/:symbol" element={<StockDetail />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}