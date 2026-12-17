// Genera las imágenes para compartir (1200×630) en public/img/og.png y og-en.png con las fuentes y la foto de la marca.
// Uso: node tools/og.mjs
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";

const raiz = path.resolve(import.meta.dirname, "..");
const b64 = (p) => fs.readFileSync(path.join(raiz, p)).toString("base64");
const logo = fs.readFileSync(path.join(raiz, "src/svg/logo.svg"), "utf8");
const fuentes = `
@font-face{font-family:C;font-weight:700;src:url(data:font/woff2;base64,${b64("public/fonts/cabinet-grotesk-700.woff2")})}
@font-face{font-family:A;font-weight:400;src:url(data:font/woff2;base64,${b64("public/fonts/alte-haas-grotesk-400.woff2")})}`;
const foto = `data:image/webp;base64,${b64("public/img/fotos/campo-movido-1280.webp")}`;

const textos = {
  "og.png": ["¿Cuánto pierdes después de producir?", "Bioseguridad y control de humedad para granjas, empacadoras y bodegas.", "kananmx.com.mx"],
  "og-en.png": ["How much of what you produce never gets sold?", "Biosecurity and humidity control for farms, packing houses, and warehouses.", "kananmx.com.mx/en"],
};

const nav = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const pag = await nav.newPage();
await pag.setViewport({ width: 1200, height: 630 });
for (const [archivo, [titulo, sub, url]] of Object.entries(textos)) {
  await pag.setContent(`<!doctype html><meta charset="utf-8"><style>${fuentes}
  *{margin:0;box-sizing:border-box}body{width:1200px;height:630px;position:relative;overflow:hidden;background:#152117;color:#faf8f3;font-family:A}
  .f{position:absolute;inset:0;background:url(${foto}) center/cover}.v{position:absolute;inset:0;background:rgba(21,33,23,.7)}
  .c{position:absolute;inset:64px;display:flex;flex-direction:column;justify-content:space-between}
  .l{width:200px;color:#faf8f3}.l svg{width:100%;height:auto}
  h1{font-family:C;font-weight:700;font-size:72px;line-height:1;letter-spacing:-.025em;max-width:880px;background:linear-gradient(90deg,#faf8f3,#acd0de);-webkit-background-clip:text;color:transparent}
  p{font-size:28px;line-height:36px;color:rgba(250,248,243,.86);max-width:860px;margin-top:24px}
  .u{font-family:C;font-weight:700;font-size:20px;letter-spacing:.08em;text-transform:uppercase;color:#acd0de}</style>
  <div class="f"></div><div class="v"></div><div class="c"><div class="l">${logo}</div><div><h1>${titulo}</h1><p>${sub}</p></div><div class="u">${url}</div></div>`, { waitUntil: "load" });
  await pag.evaluate(() => document.fonts.ready);
  await pag.screenshot({ path: path.join(raiz, "public/img", archivo) });
  console.log(archivo);
}
await nav.close();
