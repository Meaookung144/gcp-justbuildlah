// Tiny Cloud Run service that 301-redirects every request to the canonical CartLah domain,
// keeping the path and query. Deploy it over an old Cloud Run service to retire its URL.
const http = require("node:http");

const TARGET = (process.env.REDIRECT_TO || "https://cartlah.cloud.run").replace(/\/+$/, "");

http
  .createServer((req, res) => {
    res.writeHead(301, { Location: TARGET + req.url, "Cache-Control": "public, max-age=3600" });
    res.end();
  })
  .listen(Number(process.env.PORT) || 8080);
