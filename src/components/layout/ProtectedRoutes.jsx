import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import { checkIn } from "../../store/progressSlice.js";
import BotRunner from "../bot/BotRunner.jsx";
import AlertWatcher from "../alerts/AlertWatcher.jsx";
import Onboarding from "./Onboarding.jsx";

export default function ProtectedRoutes() {
  const { user, tourOpen } = useAuth();
  const location = useLocation();
  const dispatch = useDispatch();

  useEffect(function () {
    if (user) {
      dispatch(checkIn());
    }
  }, [user, dispatch]);

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <>
      <BotRunner />
      <AlertWatcher />
      <Outlet />
      {tourOpen && <Onboarding />}
    </>
  );
}
