/**
 * File: src/context/ToastContext.js
 * React context for short pop-up messages ("toasts"), e.g. "Bought 2 AAPL".
 * Used by: context/ToastProvider.jsx, context/useToast.js
 */
import { createContext } from "react";

export const ToastContext = createContext(() => {});
