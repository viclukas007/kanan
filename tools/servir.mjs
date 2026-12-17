// Servidor estático para revisar dist/ con URLs limpias y 404 por idioma (igual que nginx en producción).
// Uso: node tools/servir.mjs [puerto=4320]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const raiz = path.resolve(import.meta.dirname, "../dist");
const puerto = Number(process.argv[2] || 4320);
const tipos = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".rtf": "application/rtf" };

http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let archivo = path.join(raiz, url);
  if (!archivo.startsWith(raiz)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(archivo) && fs.statSync(archivo).isDirectory()) {
    if (!url.endsWith("/")) { res.writeHead(301, { Location: url + "/" }); return res.end(); }
    archivo = path.join(archivo, "index.html");
  }
  if (!fs.existsSync(archivo)) {
    res.writeHead(404, { "Content-Type": tipos[".html"] });
    return res.end(fs.readFileSync(path.join(raiz, url.startsWith("/en/") ? "en/404.html" : "404.html")));
  }
  res.writeHead(200, { "Content-Type": tipos[path.extname(archivo)] || "application/octet-stream" });
  fs.createReadStream(archivo).pipe(res);
}).listen(puerto, "127.0.0.1", () => console.log(`http://127.0.0.1:${puerto}/`));
