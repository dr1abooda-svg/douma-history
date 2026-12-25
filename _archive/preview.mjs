import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const prefix = "/douma-history/";
const port = Number(process.argv[2] ?? 8417);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
};

createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
    if (pathname === "/" || pathname === prefix.slice(0, -1)) {
      response.writeHead(302, { Location: prefix }).end();
      return;
    }
    if (!pathname.startsWith(prefix)) throw new Error("Unknown route");
    const file = resolve(root, pathname.slice(prefix.length) || "index.html");
    if (!file.startsWith(resolve(root) + sep) || !Object.hasOwn(types, extname(file))) {
      throw new Error("Unknown file");
    }
    if (!(await stat(file)).isFile()) throw new Error("Unknown file");
    const content = await readFile(file);
    response.writeHead(200, { "Content-Type": types[extname(file)] }).end(content);
  } catch {
    response.writeHead(404).end("Not found");
  }
}).listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}${prefix}`));
