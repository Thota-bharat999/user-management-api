const url  = require("url");
const { matchPath, sendJSON, error } = require("./utils/helpers");
const ctrl = require("./controllers/userController");

// Route table: [ method, pattern, handler ]
const routes = [
  ["GET",    "/users",      ctrl.getUsers],
  ["GET",    "/users/:id",  ctrl.getUserById],
  ["POST",   "/users",      ctrl.createUser],
  ["PUT",    "/users/:id",  ctrl.updateUser],
  ["DELETE", "/users/:id",  ctrl.deleteUser],
];

function handleRequest(req, res) {
  const { pathname } = url.parse(req.url);
  const method = req.method.toUpperCase();

  // Log every incoming request
  const ts = new Date().toISOString();
  console.log(`[${ts}] ${method} ${req.url}`);

  // CORS headers (permissive for local dev / assessment)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  // Health-check endpoint
  if (method === "GET" && pathname === "/health") {
    return sendJSON(res, 200, { status: "ok", timestamp: new Date().toISOString() });
  }

  // Match route
  for (const [routeMethod, pattern, handler] of routes) {
    if (method !== routeMethod) continue;
    const params = matchPath(pattern, pathname);
    if (params !== null) {
      req.params = params;
      return handler(req, res, params);
    }
  }

  // 404 — no route matched
  sendJSON(res, 404, error(`Cannot ${method} ${pathname}`));
}

module.exports = { handleRequest };
