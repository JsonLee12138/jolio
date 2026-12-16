import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "../storybook-static");
const host = "127.0.0.1";
const port = Number(process.env.PORT ?? "6007");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

if (!fs.existsSync(rootDir)) {
  process.stderr.write(`Static directory does not exist: ${rootDir}\n`);
  process.exit(1);
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");

    return;
  }

  let pathname = "/";

  try {
    pathname = decodeURIComponent(new URL(req.url ?? "/", `http://${host}:${port}`).pathname);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad Request");

    return;
  }

  const relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  let targetPath = path.resolve(rootDir, relativePath);

  if (targetPath !== rootDir && !targetPath.startsWith(rootDir + path.sep)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");

    return;
  }

  let stat;

  try {
    stat = fs.statSync(targetPath);

    if (stat.isDirectory()) {
      targetPath = path.join(targetPath, "index.html");
      stat = fs.statSync(targetPath);
    }
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");

    return;
  }

  if (!stat.isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");

    return;
  }

  const ext = path.extname(targetPath).toLowerCase();
  const contentType = MIME_TYPES[ext] ?? "application/octet-stream";

  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": stat.size,
  });

  if (req.method === "HEAD") {
    res.end();

    return;
  }

  fs.createReadStream(targetPath).pipe(res);
});

server.listen(port, host, () => {
  process.stdout.write(`Serving ${rootDir} at http://${host}:${port}\n`);
});

function shutdown() {
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);

process.on("SIGTERM", shutdown);
