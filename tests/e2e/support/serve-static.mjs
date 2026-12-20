/**
 * Serves the static export in out/ the way GitHub Pages does: folders answer with their index.html, a folder asked
 * for without its trailing slash is redirected to it, unknown paths get 404.html, and text files carry a charset.
 * Usage: node tests/e2e/support/serve-static.mjs [port]
 */
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { constant } from "lodash-es";

const SITE_ROOT = resolve("out");
const DEFAULT_PORT = 3200;
const port = Number(process.argv[2] ?? DEFAULT_PORT);

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".xml": "application/xml",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
};
const FALLBACK_CONTENT_TYPE = "application/octet-stream";
const NOT_FOUND_PAGE = join(SITE_ROOT, "404.html");

const contentTypeOf = (filePath) => CONTENT_TYPES[extname(filePath)] ?? FALLBACK_CONTENT_TYPE;

const statisticOrNull = (filePath) => stat(filePath).catch(constant(null));

/** The file a request path names, or null when it would step outside out/. */
const filePathOf = (requestPath) => {
  const decodedPath = decodeURIComponent(requestPath);
  const filePath = resolve(join(SITE_ROOT, decodedPath));
  const isInsideSite = filePath === SITE_ROOT || filePath.startsWith(`${SITE_ROOT}${sep}`);
  return isInsideSite ? filePath : null;
};

const sendFile = (response, statusCode, filePath) => {
  const headers = { "Content-Type": contentTypeOf(filePath) };
  response.writeHead(statusCode, headers);
  createReadStream(filePath).pipe(response);
};

const sendNotFound = (response) => sendFile(response, 404, NOT_FOUND_PAGE);

const redirectToFolder = (response, requestPath) => {
  const headers = { Location: `${requestPath}/` };
  response.writeHead(301, headers);
  response.end();
};

const answer = async (request, response) => {
  const { pathname: requestPath } = new URL(request.url, "http://localhost");
  const filePath = filePathOf(requestPath);
  const fileStatistics = filePath && (await statisticOrNull(filePath));
  const isFolder = Boolean(fileStatistics?.isDirectory());
  const isFolderWithoutSlash = isFolder && !requestPath.endsWith("/");
  const indexPath = isFolder ? join(filePath, "index.html") : null;
  const indexStatistics = indexPath && (await statisticOrNull(indexPath));
  if (isFolderWithoutSlash) return redirectToFolder(response, requestPath);
  if (indexStatistics?.isFile()) return sendFile(response, 200, indexPath);
  if (fileStatistics?.isFile()) return sendFile(response, 200, filePath);
  return sendNotFound(response);
};

const answerRequest = (request, response) => {
  const sendNotFoundForServer = () => sendNotFound(response);
  answer(request, response).catch(sendNotFoundForServer);
};

const server = createServer(answerRequest);

const announceServer = () => console.log(`Serving ${SITE_ROOT} at http://localhost:${port}`);
server.listen(port, announceServer);
