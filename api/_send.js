export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", status === 200 ? "s-maxage=60" : "no-store");
  res.end(JSON.stringify(body));
}
