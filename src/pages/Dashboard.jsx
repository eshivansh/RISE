import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { CONFIG } from "../config.js";
import { loadQuote } from "../store/marketSlice.js";
import { completeStep } from "../store/lessonSlice.js";
import RiskModal from "../components/dashboard/RiskModal.jsx";
import DashHeader from "../components/dashboard/DashHeader.jsx";
import LessonBar from "../components/dashboard/LessonBar.jsx";
import Watchlist from "../components/dashboard/Watchlist.jsx";
import TradeCard from "../components/dashboard/TradeCard.jsx";
import Portfolio from "../components/dashboard/Portfolio.jsx";
import StockTable from "../components/dashboard/StockTable.jsx";
import OrderHistory from "../components/dashboard/OrderHistory.jsx";
import Tabs from "../components/ui/Tabs.jsx";
import InfoTip from "../components/ui/InfoTip.jsx";
import CoachPanel from "../components/dashboard/CoachPanel.jsx";
import "../styles/dashboardpage.css";

const lowerTabs = [
  { id: "portfolio", label: "My stocks", hint: "The shares you own now, what you paid and how much you are up or down." },
  { id: "orders", label: "My trades", hint: "Every buy and sell you made, newest first. Add a note to remember why." },
  { id: "explore", label: "Find a stock", hint: "Browse the stocks in RISE. Sort by price or by today's move, then add one to your watchlist." },
];

const mobileTabs = [
  { id: "trade", label: "Trade", icon: "bi-graph-up-arrow" },
  { id: "coach", label: "Coach", icon: "bi-mortarboard" },
  { id: "portfolio", label: "My stocks", icon: "bi-wallet2" },
  { id: "explore", label: "Find", icon: "bi-search" },
];

export default function Dashboard() {
  const dispatch = useDispatch();
  const location = useLocation();
  const messageCount = useSelector((state) => state.coach.messages.length);

  const [picked, setPicked] = useState(location.state?.symbol || "AAPL");
  const riskAccepted = useSelector((state) => state.settings.riskAcceptedOn !== "");
  const [showRisk, setShowRisk] = useState(!riskAccepted);
  const [lowerTab, setLowerTab] = useState("portfolio");
  const [mobileTab, setMobileTab] = useState("trade");
  const [seenMessages, setSeenMessages] = useState(messageCount);

  useEffect(function () {
    let retryTimer = null;

    function refresh(canRetry) {
      dispatch(loadQuote(picked)).then(function (result) {
        if (!result.payload && canRetry) {
          retryTimer = setTimeout(() => refresh(false), 1500);
        }
      });
    }

    refresh(true);
    const timer = setInterval(() => refresh(true), CONFIG.autoRefreshSeconds * 1000);
    return function () {
      clearInterval(timer);
      clearTimeout(retryTimer);
    };
  }, [picked, dispatch]);

  function pickStock(symbol) {
    setPicked(symbol);
    setMobileTab("trade");
    dispatch(completeStep("pick"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openMobileTab(id) {
    setMobileTab(id);
    if (id === "portfolio") {
      setLowerTab(lowerTab === "orders" ? "orders" : "portfolio");
    }
    if (id === "explore") {
      setLowerTab("explore");
    }
    if (id === "coach") {
      setSeenMessages(messageCount);
    }
  }

  function mobileClass(base, ids) {
    return ids.includes(mobileTab) ? base + " is-mobile-active" : base;
  }

  const coachHasNew = mobileTab !== "coach" && messageCount > seenMessages;

  return (
    <div className="app-shell dash-page">
      {showRisk && <RiskModal onClose={() => setShowRisk(false)} />}

      <DashHeader onPick={pickStock} onRiskInfo={() => setShowRisk(true)} />

      <main className="dash-grid">
        <aside className={mobileClass("dash-watch", ["trade"])}>
          <Watchlist picked={picked} onPick={pickStock} />
        </aside>

        <div className="dash-center">
          <div className={mobileClass("dash-lesson", ["trade"])}>
            <LessonBar />
          </div>

          <div className={mobileClass("dash-trade", ["trade"])}>
            <TradeCard key={picked} symbol={picked} />
          </div>

          <section className={mobileClass("dash-tabs", ["portfolio", "explore"])}>
            <div className="dash-tabs-head">
              <Tabs tabs={lowerTabs} value={lowerTab} onChange={setLowerTab} label="My stocks, my trades and stock list" />
              <InfoTip text={lowerTabs.find((t) => t.id === lowerTab).hint} />
            </div>
            <div role="tabpanel">
              {lowerTab === "portfolio" && <Portfolio onPick={pickStock} />}
              {lowerTab === "orders" && <OrderHistory onPick={pickStock} />}
              {lowerTab === "explore" && <StockTable onPick={pickStock} />}
            </div>
          </section>
        </div>

        <div className={mobileClass("dash-coach", ["coach"])}>
          <CoachPanel symbol={picked} />
        </div>
      </main>

      <footer className="app-footer">
        Educational demo trading only. No real money is involved and nothing here is financial advice.
      </footer>

      <nav className="mobile-tabs" aria-label="Dashboard sections">
        {mobileTabs.map((t) => (
          <button
            type="button"
            key={t.id}
            className={mobileTab === t.id ? "mobile-tab is-active" : "mobile-tab"}
            aria-current={mobileTab === t.id ? "page" : undefined}
            onClick={() => openMobileTab(t.id)}
          >
            <i className={"bi " + t.icon} aria-hidden="true"></i>
            {t.label}
            {t.id === "coach" && coachHasNew && <span className="new-dot" aria-label="new message"></span>}
          </button>
        ))}
      </nav>
    </div>
  );
}
