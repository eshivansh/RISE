/**
 * File: src/api/coachApi.js
 * Sends a question to Gemini and returns the coach's plain-text answer.
 * Used by: store/coachSlice.js
 */
import { CONFIG } from "../config.js";

export async function askCoach(question) {
  if (!CONFIG.geminiApiKey) {
    return "Add VITE_GEMINI_API_KEY to .env to talk to the coach.";
  }
  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    CONFIG.geminiModel +
    ":generateContent?key=" +
    CONFIG.geminiApiKey;

  let res;
  try {
    res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: "You are a short, friendly stock trading coach for beginners. This is a demo with virtual money; never give personal financial advice. Answer in plain text without markdown, in under 120 words." }] },
      contents: [{ parts: [{ text: question }] }],
    }),
    });
  } catch {
    return "The coach is offline. Check your internet connection and try again.";
  }
  // 429 means too many questions in a short time on the free key.
  if (res.status === 429) {
    return "The coach is getting too many questions right now. Wait a minute and ask again.";
  }
  if (!res.ok) {
    return "The coach could not answer right now. Please try again.";
  }
  const data = await res.json();
  if (data.candidates && data.candidates[0] && data.candidates[0].content) {
    return data.candidates[0].content.parts[0].text;
  }
  return "The coach could not answer right now. Please try again.";
}
