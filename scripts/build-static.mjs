import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const projectDir = resolve(import.meta.dirname, "..");
const sourcePath = resolve(projectDir, "public", "index.html");
const outputDir = resolve(projectDir, "dist", "server");
const outputPath = resolve(outputDir, "index.js");
const html = await readFile(sourcePath, "utf8");

const worker = `const html = ${JSON.stringify(html)};

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/index.html" || url.pathname === "/integration-explorer.html") {
      return new Response(html, {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-cache"
        }
      });
    }
    return new Response("Not Found", { status: 404 });
  }
};
`;

await mkdir(outputDir, { recursive: true });
await writeFile(outputPath, worker, "utf8");
console.log(`Built ${outputPath}`);
