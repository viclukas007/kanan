// Revisión automática contra el servidor local: enlaces internos rotos, errores de JS, desborde horizontal y capturas.
// Uso: node tools/revisar.mjs [base=http://127.0.0.1:4320] [solo=/ruta/]
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";

const base = process.argv[2] || "http://127.0.0.1:4320";
const solo = process.argv[3];
const raiz = path.resolve(import.meta.dirname, "..");
const dist = path.join(raiz, "dist");
const salida = path.join(raiz, "revision");
fs.mkdirSync(salida, { recursive: true });

// Todas las páginas generadas
const paginas = [];
(function recorrer(d, rel = "/") {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.isDirectory() && !["assets", "img", "fonts"].includes(e.name)) recorrer(path.join(d, e.name), rel + e.name + "/");
    else if (e.name === "index.html") paginas.push(rel);
  }
})(dist);

// 1) Enlaces internos y recursos que no existen
const existe = (u) => {
  const p = decodeURIComponent(u.split(/[?#]/)[0]);
  const f = path.join(dist, p);
  return fs.existsSync(p.endsWith("/") ? path.join(f, "index.html") : f);
};
const rotos = new Set();
for (const p of paginas) {
  const html = fs.readFileSync(path.join(dist, p, "index.html"), "utf8");
  for (const [, u] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) if (!existe(u)) rotos.add(`${p} → ${u}`);
  for (const [, lista] of html.matchAll(/srcset="([^"]+)"/g)) for (const s of lista.split(",")) { const u = s.trim().split(" ")[0]; if (!existe(u)) rotos.add(`${p} → ${u}`); }
  if (/href="#"/.test(html)) rotos.add(`${p} → enlace vacío "#"`);
}

// 2) Navegador: errores, desborde horizontal y capturas
const nav = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--gl=angle"] });
const errores = [];
const desbordes = [];
const capturar = solo ? [solo] : ["/", "/soluciones/humedad-y-merma/", "/sectores/avicola/", "/productos/", "/productos/clensair-e10/", "/diagnostico/", "/cotizacion/", "/en/", "/no-existe/"];
const revisarEn = solo ? [solo] : paginas;
for (const [nombre, vista] of [["escritorio", { width: 1440, height: 900 }], ["movil", { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
  const pag = await nav.newPage();
  await pag.setViewport(vista);
  pag.on("pageerror", (e) => errores.push(`${nombre} ${pag.url()}: ${e.message}`));
  pag.on("console", (m) => { if (m.type() === "error") errores.push(`${nombre} ${pag.url()}: ${m.text()}`); });
  for (const p of revisarEn) {
    await pag.goto(base + p, { waitUntil: "networkidle0" });
    const ancho = await pag.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (ancho > 1) {
      const culpables = await pag.evaluate(() => [...document.querySelectorAll("body *")].filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1).slice(0, 4).map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join(".")}`));
      desbordes.push(`${nombre} ${p}: ${ancho}px (${culpables.join(", ")})`);
    }
    if (capturar.includes(p)) {
      // Fuerza las apariciones para que la captura muestre todo
      await pag.evaluate(async () => {
        // Recorre la página para que carguen las imágenes diferidas
        for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight * 0.8) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
        window.scrollTo(0, 0);
        document.querySelectorAll("img[loading=lazy]").forEach((img) => (img.loading = "eager"));
        await new Promise((r) => setTimeout(r, 1600)); // deja terminar las animaciones de GSAP
        document.querySelectorAll(".revelar").forEach((el) => { el.classList.add("visible"); el.style.opacity = ""; el.style.transform = ""; el.style.filter = ""; });
        document.querySelectorAll(".palabra").forEach((el) => { el.style.color = ""; el.classList.add("encendida"); });
        await document.fonts.ready;
        await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))));
      });
      await new Promise((r) => setTimeout(r, 1500));
      const archivo = `${nombre}${p.replace(/\//g, "_") || "_"}.png`;
      await pag.screenshot({ path: path.join(salida, archivo), fullPage: true });
    }
  }
  await pag.close();
}
await nav.close();

console.log(`Páginas: ${paginas.length}`);
console.log(rotos.size ? `ENLACES ROTOS:\n${[...rotos].join("\n")}` : "Sin enlaces rotos.");
console.log(errores.length ? `ERRORES:\n${errores.join("\n")}` : "Sin errores de JavaScript.");
console.log(desbordes.length ? `DESBORDES:\n${desbordes.join("\n")}` : "Sin desborde horizontal.");
