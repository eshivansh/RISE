/**
 * File: src/components/bot/BotRunner.jsx
 * Invisible part that runs the bot's checks on a timer. It sits above the pages, so the bot keeps working while the user moves between pages.
 * Used by: components/layout/ProtectedRoutes.jsx
 */
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { botTick, BOT_CHECK_SECONDS } from "../../store/botSlice.js";

export default function BotRunner() {
  const dispatch = useDispatch();
  const running = useSelector((state) => state.bot.running);

  useEffect(function () {
    if (!running) {
      return;
    }
    dispatch(botTick());
    const timer = setInterval(() => dispatch(botTick()), BOT_CHECK_SECONDS * 1000);
    return function () {
      clearInterval(timer);
    };
  }, [running, dispatch]);

  return null;
}
