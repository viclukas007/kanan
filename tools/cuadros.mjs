// Captura cuadros de la animación de entrada para revisar GSAP: node tools/cuadros.mjs [ruta=/] [base]
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import path from "node:path";

const ruta = process.argv[2] || "/";
const base = process.argv[3] || "http://127.0.0.1:4320";
const raiz = path.resolve(import.meta.dirname, "..");
const nav = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--gl=angle"] });
const pag = await nav.newPage();
await pag.setViewport({ width: 1440, height: 900 });
const tiempos = [250, 700, 2600];
const cuadros = [];
const inicio = Date.now();
await pag.goto(base + ruta, { waitUntil: "domcontentloaded" });
for (const t of tiempos) {
  await new Promise((r) => setTimeout(r, Math.max(0, t - (Date.now() - inicio))));
  cuadros.push(await pag.screenshot({ type: "png" }));
}
// Desplaza al lema a la mitad para ver el encendido palabra por palabra
await pag.evaluate(() => { const l = document.querySelector("[data-lema]"); if (l) window.scrollTo(0, l.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.55); });
await new Promise((r) => setTimeout(r, 1200));
cuadros.push(await pag.screenshot({ type: "png" }));
await nav.close();
const ancho = 720, alto = 450;
const piezas = await Promise.all(cuadros.map((c) => sharp(c).resize(ancho, alto).png().toBuffer()));
await sharp({ create: { width: ancho * 2, height: alto * 2, channels: 3, background: "#000" } })
  .composite(piezas.map((input, i) => ({ input, left: (i % 2) * ancho, top: Math.floor(i / 2) * alto })))
  .jpeg({ quality: 82 }).toFile(path.join(raiz, "revision/cuadros.jpg"));
console.log("revision/cuadros.jpg");
