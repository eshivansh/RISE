export default function JournalEntry({ entry, onEdit, onDelete }) {
  function handleDelete() {
    if (window.confirm("Delete this journal note?")) {
      onDelete(entry.id);
    }
  }

  const dateText = new Date(entry.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <article id={"entry-" + entry.id} className="card journal-entry">
      <div className="journal-entry-head">
        <div className="journal-entry-meta">
          <strong>{entry.symbol}</strong>
          {entry.side && (
            <span className={entry.side === "BUY" ? "chip is-up" : "chip is-dn"}>
              {entry.side === "BUY" ? "Buy" : "Sell"}
            </span>
          )}
          <span className="journal-feeling">{entry.feeling}</span>
          <span className="muted-sm">{dateText}</span>
        </div>

        <div className="journal-entry-actions">
          <button type="button" className="btn btn-secondary" onClick={() => onEdit(entry)}>
            Edit
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      <p>{entry.reason}</p>

      {entry.lesson && (
        <div className="journal-lesson">
          <span className="muted-sm">Lesson: </span>
          {entry.lesson}
        </div>
      )}
    </article>
  );
}
