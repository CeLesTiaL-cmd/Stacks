/** Run `fn(req, body)` AFTER a route has answered successfully — used to send notifications without touching the route's own code. */
export const afterJson = (fn) => (req, res, next) => {
  const original = res.json.bind(res);
  res.json = (body) => {
    const out = original(body);
    if (res.statusCode < 300) setImmediate(() => Promise.resolve().then(() => fn(req, body)).catch((e) => console.warn("[notify]", e.message))); // errors (even synchronous ones) can never crash the server
    return out;
  };
  next();
};
