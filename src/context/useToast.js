/**
 * File: src/context/useToast.js
 * Hook that returns showToast(text, tone). tone: "info" (default), "gain" or "loss".
 * Used by: components that confirm an action, e.g. dashboard/TradeCard.jsx
 */
import { useContext } from "react";
import { ToastContext } from "./ToastContext.js";

export function useToast() {
  return useContext(ToastContext);
}
