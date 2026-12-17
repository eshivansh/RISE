export async function askCoach(question) {
  let res;
  try {
    res = await fetch("/api/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
  } catch {
    return "The coach is offline. Check your internet connection and try again.";
  }
  if (res.status === 503) {
    return "The coach is not set up on this server yet.";
  }
  if (res.status === 429) {
    return "The coach is getting too many questions right now. Wait a minute and ask again.";
  }
  const data = await res.json().catch(() => ({}));
  return data.text || "The coach could not answer right now. Please try again.";
}
