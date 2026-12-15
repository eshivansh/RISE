import { useSelector } from "react-redux";
import AppHeader from "../components/layout/AppHeader.jsx";
import TodayMissions from "../components/welcome/TodayMissions.jsx";
import PlayerCard from "../components/ui/PlayerCard.jsx";
import ProgressBar from "../components/ui/ProgressBar.jsx";
import Panel from "../components/ui/Panel.jsx";
import { missions, XP_PER_LEVEL } from "../store/progressSlice.js";
import { lessonSteps } from "../store/lessonSlice.js";

export default function Missions() {
  const { xp, streak, today } = useSelector((state) => state.progress);
  const lessonDone = useSelector((state) => state.lesson.done);

  const levelXp = xp % XP_PER_LEVEL;
  const doneToday = missions.filter((m) => today.done.includes(m.id));
  const xpToday = doneToday.reduce((sum, m) => sum + m.xp, 0);
  const lessonCount = lessonSteps.filter((s) => lessonDone[s.id]).length;

  return (
    <div className="appshell-page">
      <AppHeader title="Missions" />
      <main className="appshell-main page-stack">
        <header>
          <p className="muted-sm">Learn a little every day</p>
          <h1 className="page-title">Missions</h1>
        </header>

        <div className="grid-3">
          <PlayerCard kind="coach" name="Your level" value={"Level " + (Math.floor(xp / XP_PER_LEVEL) + 1)} meta={levelXp + " / " + XP_PER_LEVEL + " XP to the next level"}>
            <ProgressBar value={levelXp} max={XP_PER_LEVEL} label="XP to next level" tone="coach" />
          </PlayerCard>
          <div className="card stat-tile">
            <span>Day streak</span>
            <strong>{streak} {streak === 1 ? "day" : "days"}</strong>
            <p className="muted-sm">Come back tomorrow to keep it going.</p>
          </div>
          <div className="card stat-tile">
            <span>Today</span>
            <strong>{xpToday} XP</strong>
            <p className="muted-sm">{doneToday.length} of {missions.length} missions done</p>
          </div>
        </div>

        <div className="grid-2">
          <TodayMissions />
          <Panel title="Your first lesson" action={<span className="muted-sm">{lessonCount} of {lessonSteps.length}</span>}>
            <ul className="checklist">
              {lessonSteps.map((s) => (
                <li key={s.id} className={lessonDone[s.id] ? "check-row is-done" : "check-row"}>
                  <i className={lessonDone[s.id] ? "bi bi-check-circle-fill" : "bi bi-circle"} aria-hidden="true"></i>
                  <span>{s.label}</span>
                </li>
              ))}
            </ul>
            <p className="muted-sm">Do these on the Trade page. The bar above the chart ticks them off.</p>
          </Panel>
        </div>

        <Panel title="How XP works">
          <p className="muted-sm">Each mission gives its XP once a day. Every {XP_PER_LEVEL} XP is a new level. Missions start fresh each morning, and visiting on back-to-back days grows your streak.</p>
        </Panel>
      </main>
    </div>
  );
}
