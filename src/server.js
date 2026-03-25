const http = require("http");
const { handleRequest } = require("./router");
const { PORT } = require("./config");

const server = http.createServer((req, res) => {
  let body = "";

  req.on("data", (chunk) => {
    body += chunk.toString();
  });

  req.on("end", () => {
    req.body = body ? (() => { try { return JSON.parse(body); } catch { return {}; } })() : {};
    handleRequest(req, res);
  });
});

server.listen(PORT, () => {
  console.log(`\n🚀  User Management API running on http://localhost:${PORT}`);
  // console.log(`📋  Available endpoints:`);
  // console.log(`     GET    /users`);
  // console.log(`     GET    /users/:id`);
  // console.log(`     POST   /users`);
  // console.log(`     PUT    /users/:id`);
  // console.log(`     DELETE /users/:id\n`);
});

module.exports = server;
