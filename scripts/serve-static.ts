/**
 * Preview server for the static export. It applies the same security headers and
 * cache rules as infrastructure/openresty so tests see production behaviour.
 */
import "./load-env.ts";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { createGzip } from "node:zlib";
import { securityHeaders } from "../src/lib/security/headers.ts";

const root = resolve(process.env.STATIC_DIR ?? "out");
const port = Number(process.env.PORT ?? 4173);
const base = process.env.BASE_PATH ?? "";

const TYPES: Record<string, string> = {
  ".avif": "image/avif",
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webm": "video/webm",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};
const COMPRESSIBLE = new Set([".css", ".html", ".js", ".json", ".svg", ".txt", ".xml"]);

const isFile = (path: string) => existsSync(path) && statSync(path).isFile();

createServer((request, response) => {
  for (const { key, value } of securityHeaders({ https: false, development: false })) {
    response.setHeader(key, value);
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  let path: string;
  try {
    path = decodeURIComponent(new URL(request.url ?? "/", "http://local").pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  if (base && path.startsWith(base)) path = path.slice(base.length) || "/";

  let file = normalize(join(root, path));
  let status = 200;
  if (file !== root && !file.startsWith(root + sep)) file = root;

  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith("/")) {
      response.writeHead(301, { Location: `${base}${encodeURI(path)}/` }).end();
      return;
    }
    file = join(file, "index.html");
  }
  if (!isFile(file)) {
    status = 404;
    file = join(root, "404.html");
  }

  const extension = extname(file);
  response.setHeader("Content-Type", TYPES[extension] ?? "application/octet-stream");
  response.setHeader(
    "Cache-Control",
    path.startsWith("/_next/static/")
      ? "public, max-age=31536000, immutable"
      : "public, max-age=0, must-revalidate",
  );
  const gzip =
    COMPRESSIBLE.has(extension) &&
    /\bgzip\b/.test(String(request.headers["accept-encoding"] ?? ""));
  if (gzip) {
    response.setHeader("Content-Encoding", "gzip");
    response.setHeader("Vary", "Accept-Encoding");
  }
  response.writeHead(status);
  if (request.method === "HEAD") response.end();
  else if (gzip) createReadStream(file).pipe(createGzip()).pipe(response);
  else createReadStream(file).pipe(response);
}).listen(port, "127.0.0.1", () => {
  console.log(`serving ${root} on http://127.0.0.1:${port}${base}/`);
});
