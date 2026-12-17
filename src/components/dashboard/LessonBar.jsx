import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { lessonSteps } from "../../store/lessonSlice.js";
import InfoTip from "../ui/InfoTip.jsx";

export default function LessonBar() {
  const done = useSelector((state) => state.lesson.done);

  let doneCount = 0;
  for (const step of lessonSteps) {
    if (done[step.id]) {
      doneCount = doneCount + 1;
    }
  }
  if (doneCount === lessonSteps.length) {
    return null;
  }

  return (
    <section className="lesson-bar" aria-label="Your first trade">
      <div className="lesson-title">
        <strong>
          Your first trade
          <InfoTip text="Four small steps for your first trade. This box goes away once they are done." />
        </strong>
        <span>{doneCount} of {lessonSteps.length}</span>
      </div>

      <ol className="lesson-steps">
        {lessonSteps.map((step) => (
          <li key={step.id} className={done[step.id] ? "lesson-step is-done" : "lesson-step"}>
            <i className={done[step.id] ? "bi bi-check-circle-fill" : "bi bi-circle"} aria-hidden="true"></i>
            {step.to && !done[step.id] ? <Link to={step.to}>{step.label}</Link> : step.label}
            <span className="visually-hidden">{done[step.id] ? " (done)" : " (not done yet)"}</span>
          </li>
        ))}
      </ol>

    </section>
  );
}
