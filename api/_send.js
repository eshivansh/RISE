export function send(res, status, body, cacheSeconds = 60) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", status === 200 ? "s-maxage=" + cacheSeconds + ", stale-while-revalidate=86400" : "no-store");
  res.end(JSON.stringify(body));
}
