/**
 * File: src/components/layout/Layout.jsx
 * Sidebar layout used by the Welcome page.
 * Used by: App.jsx
 */
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";

export default function Layout() {
  return (
    <>
      <Sidebar />

      <main className="main-content">
        <Outlet />
      </main>
    </>
  );
}
