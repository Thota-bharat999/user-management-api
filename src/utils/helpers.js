const crypto = require("crypto");

/** Generate a UUID v4. */
function generateId() {
  return crypto.randomUUID();
}

/** Current ISO timestamp. */
function getNow() {
  return new Date().toISOString();
}

/** Parse URL query string into an object. */
function parseQuery(url) {
  const idx = url.indexOf("?");
  if (idx === -1) return {};
  const qs = url.slice(idx + 1);
  const result = {};
  qs.split("&").forEach((pair) => {
    const [key, val] = pair.split("=");
    if (key) result[decodeURIComponent(key)] = val ? decodeURIComponent(val) : "";
  });
  return result;
}

/** Extract named params from a pattern.
 *  e.g. matchPath('/users/:id', '/users/abc') → { id: 'abc' }
 *  Returns null on no match.
 */
function matchPath(pattern, pathname) {
  const patParts = pattern.split("/").filter(Boolean);
  const urlParts = pathname.split("/").filter(Boolean);

  if (patParts.length !== urlParts.length) return null;

  const params = {};
  for (let i = 0; i < patParts.length; i++) {
    if (patParts[i].startsWith(":")) {
      params[patParts[i].slice(1)] = urlParts[i];
    } else if (patParts[i] !== urlParts[i]) {
      return null;
    }
  }
  return params;
}

/** Send a JSON response. */
function sendJSON(res, statusCode, data) {
  const body = JSON.stringify(data, null, 2);
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(body),
    "X-Powered-By": "BuyerForeSight API",
  });
  res.end(body);
}

/** Build a standard success envelope. */
function success(data, meta = {}) {
  return { success: true, ...meta, data };
}

/** Build a standard error envelope. */
function error(message, details = null) {
  const body = { success: false, error: { message } };
  if (details) body.error.details = details;
  return body;
}

module.exports = { generateId, getNow, parseQuery, matchPath, sendJSON, success, error };
