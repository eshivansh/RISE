import { useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import AppHeader from "../components/layout/AppHeader.jsx";
import Panel from "../components/ui/Panel.jsx";
import { basics, termGroups } from "../data/terms.js";
import { askCoachAbout } from "../store/coachSlice.js";
import { completeStep } from "../store/lessonSlice.js";

export default function Learn() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const groups = useMemo(() => {
    const text = search.trim().toLowerCase();
    return termGroups
      .map((g) => ({ ...g, terms: g.terms.filter((t) => (t.word + " " + t.plain).toLowerCase().includes(text)) }))
      .filter((g) => g.terms.length > 0);
  }, [search]);

  function askCoach(word) {
    dispatch(askCoachAbout({ question: 'What does "' + word + '" mean? Explain it simply for a beginner, with one example.' }));
    navigate("/dashboard");
  }

  return (
    <div className="appshell-page">
      <AppHeader />
      <main className="appshell-main page-stack">
        <header>
          <p className="muted-sm">No jargon, just plain words</p>
          <h1 className="page-title">Words to know</h1>
        </header>

        <Panel title="Start here: 5 words" className="learn-basics">
          <ol>
            {basics.map((t) => (
              <li key={t.word}>
                <strong>{t.word}</strong>
                <span>{t.plain}</span>
              </li>
            ))}
          </ol>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              dispatch(completeStep("term"));
              navigate("/dashboard");
            }}
          >
            Got it, make my first trade
          </button>
        </Panel>

        <h2 className="learn-more">More words, when you need them</h2>
        <input
          type="search"
          className="learn-search"
          placeholder="Search a word, like dip or portfolio"
          aria-label="Search words"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {groups.length === 0 && <p className="muted-sm">No word matches "{search}". Ask the coach on the Trade page instead.</p>}

        <div className="grid-2">
          {groups.map((g) => (
            <Panel key={g.title} title={g.title}>
              {g.terms.map((t) => (
                <details key={t.word} className="learn-term" onToggle={(e) => e.currentTarget.open && dispatch(completeStep("term"))}>
                  <summary>{t.word}</summary>
                  <p>{t.plain}</p>
                  {t.example && <p className="muted-sm">Example: {t.example}</p>}
                  <button type="button" className="text-link" onClick={() => askCoach(t.word)}>Ask the coach about this</button>
                </details>
              ))}
            </Panel>
          ))}
        </div>
      </main>
    </div>
  );
}
