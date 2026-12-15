/**
 * File: src/components/layout/ProtectedRoutes.jsx
 * Sends logged-out users to Login and remembers where they were going. Logs today's visit for the streak and keeps the bot running.
 * Used by: App.jsx
 */
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import { checkIn } from "../../store/progressSlice.js";
import BotRunner from "../bot/BotRunner.jsx";

export default function ProtectedRoutes() {
  const { user } = useAuth();
  const location = useLocation();
  const dispatch = useDispatch();

  // Counts today's visit for the day streak on the Missions page.
  useEffect(function () {
    if (user) {
      dispatch(checkIn());
    }
  }, [user, dispatch]);

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // BotRunner sits here, above every logged-in page, so the bot keeps running between pages.
  return (
    <>
      <BotRunner />
      <Outlet />
    </>
  );
}
