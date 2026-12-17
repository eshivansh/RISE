import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import AppHeader from "../components/layout/AppHeader.jsx";
import Modal from "../components/ui/Modal.jsx";
import Tabs from "../components/ui/Tabs.jsx";
import JournalForm from "../components/journal/JournalForm.jsx";
import JournalEntry from "../components/journal/JournalEntry.jsx";
import { addEntry, deleteEntry, updateEntry } from "../store/journalSlice.js";
import { useToast } from "../context/useToast.js";
import "../styles/journal.css";

const FEELING_TABS = [
  { id: "all", label: "All" },
  { id: "calm", label: "Calm" },
  { id: "excited", label: "Excited" },
  { id: "nervous", label: "Nervous" },
  { id: "unsure", label: "Unsure" },
];

export default function Journal() {
  const dispatch = useDispatch();
  const showToast = useToast();
  const entries = useSelector((state) => state.journal.entries);
  const orders = useSelector((state) => state.orders.list);
  const [searchParams, setSearchParams] = useSearchParams();

  const [feelingFilter, setFeelingFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [modalState, setModalState] = useState(null);

  const orderParam = searchParams.get("order");
  const existingForOrder = orderParam ? entries.find((e) => e.orderTime === orderParam) : null;
  const matchedOrder = orderParam && !existingForOrder ? orders.find((o) => o.time === orderParam) : null;

  useEffect(() => {
    if (!existingForOrder) {
      return;
    }
    const el = document.getElementById("entry-" + existingForOrder.id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [existingForOrder]);

  let activeModal = modalState;
  if (!activeModal && existingForOrder) {
    activeModal = { mode: "edit", entry: existingForOrder };
  } else if (!activeModal && matchedOrder) {
    activeModal = {
      mode: "new",
      entry: {
        symbol: matchedOrder.symbol,
        side: matchedOrder.side,
        orderTime: matchedOrder.time,
        feeling: "",
        reason: "",
        lesson: "",
      },
    };
  }

  const filtered = useMemo(() => {
    const query = search.trim().toUpperCase();
    const list = entries.filter((e) => {
      if (feelingFilter !== "all" && e.feeling !== feelingFilter) {
        return false;
      }
      if (query && !e.symbol.toUpperCase().includes(query)) {
        return false;
      }
      return true;
    });
    return list.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, [entries, feelingFilter, search]);

  function closeModal() {
    setModalState(null);
    if (orderParam) {
      setSearchParams({}, { replace: true });
    }
  }

  function openNew() {
    setModalState({
      mode: "new",
      entry: { symbol: "", side: "", orderTime: "", feeling: "", reason: "", lesson: "" },
    });
  }

  function handleSave(fields) {
    if (activeModal && activeModal.mode === "edit") {
      dispatch(updateEntry({ id: activeModal.entry.id, ...fields }));
    } else {
      dispatch(addEntry(fields));
    }
    showToast("Note saved", "info");
    closeModal();
  }

  function handleDelete(id) {
    dispatch(deleteEntry(id));
    showToast("Note deleted", "info");
  }

  return (
    <div className="appshell-page">
      <AppHeader />
      <main className="appshell-main page-stack">
        <header className="journal-head">
          <div>
            <h1 className="page-title">Trading journal</h1>
            <p className="muted-sm">Write down why you bought or sold. Reading it back later shows what works for you.</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openNew}>
            New note
          </button>
        </header>

        <div className="journal-controls">
          <Tabs
            tabs={FEELING_TABS}
            value={feelingFilter}
            onChange={setFeelingFilter}
            label="Filter notes by feeling"
          />
          <input
            type="search"
            className="journal-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search a stock, like AAPL"
            aria-label="Search symbol"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="card journal-empty">
            <i className="bi bi-journal-text" aria-hidden="true"></i>
            <h2>{entries.length === 0 ? "No notes yet" : "No notes match"}</h2>
            <p className="muted-sm">
              {entries.length === 0
                ? "After a trade, open My trades on the Trade page and press Write note, or start a free note now."
                : "Try another feeling or clear the search."}
            </p>
            {entries.length === 0 && (
              <button type="button" className="btn btn-primary" onClick={openNew}>Write your first note</button>
            )}
          </div>
        ) : (
          <div className="journal-list">
            {filtered.map((entry) => (
              <JournalEntry
                key={entry.id}
                entry={entry}
                onEdit={(item) => setModalState({ mode: "edit", entry: item })}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {activeModal && (
          <Modal title={activeModal.mode === "edit" ? "Edit note" : "New note"}>
            <JournalForm
              key={activeModal.entry.id || activeModal.entry.orderTime || "new"}
              initial={activeModal.entry}
              onSave={handleSave}
              onCancel={closeModal}
            />
          </Modal>
        )}
      </main>
    </div>
  );
}
