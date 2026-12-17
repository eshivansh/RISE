import { send } from "./_send.js";

const MODEL = "gemini-3.1-flash-lite-preview";
const SYSTEM = "You are a short, friendly stock trading coach for beginners. This is a demo with virtual money; never give personal financial advice. Answer in plain text without markdown, in under 120 words.";

async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return JSON.parse(raw || "{}");
}

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "post_only" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return send(res, 503, { error: "missing_key" });

  let question;
  try {
    question = String((await readJson(req)).question || "").slice(0, 3000);
  } catch {
    return send(res, 400, { error: "bad_json" });
  }
  if (!question) return send(res, 400, { error: "empty_question" });

  try {
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM }] },
        contents: [{ parts: [{ text: question }] }],
      }),
    });
    if (!upstream.ok) return send(res, upstream.status === 429 ? 429 : 502, { error: "upstream_" + upstream.status });
    const data = await upstream.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    send(res, text ? 200 : 502, text ? { text } : { error: "empty_answer" });
  } catch {
    send(res, 502, { error: "upstream_failed" });
  }
}
