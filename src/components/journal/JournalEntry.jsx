import { StockLogo } from "../ui/StockRow.jsx";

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
      <header className="journal-entry-head">
        <StockLogo symbol={entry.symbol} />
        <div className="journal-entry-meta">
          <strong>{entry.symbol}</strong>
          <span className="muted-sm">{dateText}</span>
        </div>
        <div className="journal-entry-tags">
          {entry.side && (
            <span className={entry.side === "BUY" ? "chip is-up" : "chip is-dn"}>{entry.side === "BUY" ? "Bought" : "Sold"}</span>
          )}
          <span className="journal-feeling">Felt {entry.feeling}</span>
        </div>
      </header>

      <div className="journal-entry-body">
        <span className="journal-label">Why</span>
        <p>{entry.reason}</p>
        {entry.lesson && (
          <>
            <span className="journal-label">Next time</span>
            <p>{entry.lesson}</p>
          </>
        )}
      </div>

      <footer className="journal-entry-actions">
        <button type="button" className="text-link" onClick={() => onEdit(entry)}>Edit</button>
        <button type="button" className="text-link is-danger" onClick={handleDelete}>Delete</button>
      </footer>
    </article>
  );
}
