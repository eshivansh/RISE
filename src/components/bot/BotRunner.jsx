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
