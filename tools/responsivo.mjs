// Auditoría responsiva: recorre páginas tipo en varios anchos y reporta desbordes, texto recortado,
// letra chica, áreas de toque pequeñas y el comportamiento del menú. Guarda capturas de los anchos críticos.
// Uso: node tools/responsivo.mjs [base=http://127.0.0.1:4320]
import puppeteer, { KnownDevices } from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";

const base = process.argv[2] || "http://127.0.0.1:4320";
const raiz = path.resolve(import.meta.dirname, "..");
const salida = path.join(raiz, "revision/responsivo");
fs.mkdirSync(salida, { recursive: true });

// Perfiles reales (pantalla, densidad, táctil y user agent) + anchos de escritorio
const dispositivos = [
  ["iPhone SE (3rd gen)", KnownDevices["iPhone SE (3rd gen)"]],
  ["iPhone 16", KnownDevices["iPhone 16"]],
  ["iPhone 16 Pro Max", KnownDevices["iPhone 16 Pro Max"]],
  ["iPhone 15 Pro horizontal", KnownDevices["iPhone 15 Pro landscape"]],
  ["Galaxy S9+", KnownDevices["Galaxy S9+"]],
  ["Galaxy S8", KnownDevices["Galaxy S8"]],
  ["Pixel 5", KnownDevices["Pixel 5"]],
  ["iPad Mini", KnownDevices["iPad Mini"]],
  ["iPad Pro 11", KnownDevices["iPad Pro 11"]],
  ["Galaxy Tab S4", KnownDevices["Galaxy Tab S4"]],
  ...[1024, 1180, 1280, 1440, 1920].map((w) => [`Escritorio ${w}`, { viewport: { width: w, height: 900 }, userAgent: "" }]),
];
const capturarEn = ["iPhone SE (3rd gen)", "iPhone 16", "Galaxy S9+", "iPhone 15 Pro horizontal", "iPad Mini"];
const paginas = ["/", "/soluciones/agua-y-sarro/", "/sectores/avicola/", "/productos/", "/productos/sanicart/", "/productos/vulcan-serie-s/", "/diagnostico/", "/cotizacion/", "/aviso-de-privacidad/", "/no-existe/", "/en/", "/en/products/clensair-e10/"];

const nav = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--gl=angle"] });
const hallazgos = [];
const errores = [];

for (const [nombre, disp] of dispositivos) {
  if (!disp) { hallazgos.push(`No existe el perfil ${nombre}`); continue; }
  const pag = await nav.newPage();
  if (disp.userAgent) await pag.emulate(disp); else await pag.setViewport(disp.viewport);
  const ancho = `${nombre} (${disp.viewport.width}×${disp.viewport.height})`;
  const movil = Boolean(disp.viewport.hasTouch);
  pag.on("pageerror", (e) => errores.push(`${ancho} ${pag.url()}: ${e.message}`));
  // Cotización con dos productos para revisar la lista
  await pag.evaluateOnNewDocument(() => localStorage.setItem("kanan-cotizacion", JSON.stringify([{ slug: "sanipass", cantidad: 2 }, { slug: "vulcan-serie-s", cantidad: 1 }])));
  for (const ruta of paginas) {
    await pag.goto(base + ruta, { waitUntil: "networkidle0" });
    // Recorre la página para disparar animaciones e imágenes diferidas y luego deja todo visible
    await pag.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight * 0.8) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
      await new Promise((r) => setTimeout(r, 1400));
      window.scrollTo(0, 0);
      document.querySelectorAll(".revelar").forEach((el) => { el.classList.add("visible"); el.style.opacity = ""; el.style.transform = ""; el.style.filter = ""; });
      await document.fonts.ready;
    });
    await new Promise((r) => setTimeout(r, 300));
    const r = await pag.evaluate((movil) => {
      const vw = document.documentElement.clientWidth;
      const res = { desborde: [], recortado: [], letraChica: [], toqueChico: [], menu: "" };
      if (document.documentElement.scrollWidth > vw + 1) {
        const culpables = [...document.querySelectorAll("main *, header *, footer *")]
          .filter((el) => { const b = el.getBoundingClientRect(); return b.width && (b.right > vw + 1 || b.left < -1) && !el.closest(".menu-movil, .semillas-deco, .lema-semillas"); })
          .slice(0, 5).map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join(".")} (${Math.round(el.getBoundingClientRect().right)}px)`);
        res.desborde.push(`${document.documentElement.scrollWidth - vw}px: ${culpables.join(", ")}`);
      }
      // Elementos que se salen de su contenedor aunque no desborden la página
      document.querySelectorAll(".destacados > div, .tabla-specs td, .tabla-specs th, .calc-fila .campo, .coti-item, .filtros, .botones .btn, .tarjeta-producto, .tarjeta-problema, .dato, .paso, .pie-col, .isla").forEach((el) => {
        if (el.scrollWidth > el.clientWidth + 2) res.recortado.push(`${el.tagName.toLowerCase()}.${[...el.classList].join(".")} «${el.textContent.trim().replace(/\s+/g, " ").slice(0, 40)}» (${el.scrollWidth}>${el.clientWidth})`);
      });
      // Letra menor a 12 px en texto visible
      const vistos = new Set();
      document.querySelectorAll("main p, main span, main a, main li, main td, main th, main label, main dd, main dt, footer p, footer a").forEach((el) => {
        const cs = getComputedStyle(el);
        if (!el.offsetParent || !el.textContent.trim() || el.closest(".sr")) return;
        const fs = parseFloat(cs.fontSize);
        if (fs < 12 && !vistos.has(fs)) { vistos.add(fs); res.letraChica.push(`${fs}px «${el.textContent.trim().slice(0, 30)}»`); }
      });
      // Áreas de toque menores a 40×40 (en celular)
      if (movil) {
        document.querySelectorAll("button, .btn, input, select, .isla a, .filtro, .galeria-mini, .faq-item summary").forEach((el) => {
          const b = el.getBoundingClientRect();
          if (!el.offsetParent || el.type === "hidden" || el.closest(".menu-movil, .sr, .check")) return;
          if (b.height < 40 || b.width < 40) res.toqueChico.push(`${el.tagName.toLowerCase()}.${[...el.classList].join(".")} ${Math.round(b.width)}×${Math.round(b.height)} «${(el.textContent || el.name || "").trim().slice(0, 24)}»`);
        });
      }
      // Menú: a partir de 1180 px se ven los enlaces; antes, la hamburguesa. La isla debe caber completa.
      const isla = document.querySelector(".isla").getBoundingClientRect();
      const ham = getComputedStyle(document.querySelector(".hamburguesa")).display !== "none";
      const enlaces = getComputedStyle(document.querySelector(".isla-nav")).display !== "none";
      res.menu = `${ham ? "hamburguesa" : "enlaces"}${enlaces && ham ? " ¡ambos!" : ""}${isla.left < 8 || isla.right > vw - 8 ? ` ¡isla fuera (${Math.round(isla.left)}–${Math.round(isla.right)} de ${vw})!` : ""}`;
      return res;
    }, movil);
    const etiqueta = `${ancho} ${ruta}`;
    if (r.desborde.length) hallazgos.push(`DESBORDE ${etiqueta}: ${r.desborde.join(" | ")}`);
    if (r.recortado.length) hallazgos.push(`RECORTADO ${etiqueta}: ${[...new Set(r.recortado)].slice(0, 6).join(" | ")}`);
    if (r.letraChica.length) hallazgos.push(`LETRA <12px ${etiqueta}: ${r.letraChica.join(" | ")}`);
    if (r.toqueChico.length) hallazgos.push(`TOQUE <40px ${etiqueta}: ${[...new Set(r.toqueChico)].slice(0, 8).join(" | ")}`);
    if (r.menu.includes("¡")) hallazgos.push(`MENÚ ${etiqueta}: ${r.menu}`);
    if (ruta === "/") hallazgos.push(`· menú en ${ancho}: ${r.menu}`);
    if (capturarEn.includes(nombre) && ["/", "/productos/sanicart/", "/productos/", "/cotizacion/", "/diagnostico/"].includes(ruta)) {
      await pag.screenshot({ path: path.join(salida, `${nombre.replace(/[^\w]+/g, "-")}${ruta.replace(/\//g, "_")}.png`), fullPage: true });
    }
  }
  await pag.close();
}
await nav.close();
console.log(hallazgos.join("\n") || "Sin hallazgos.");
console.log(errores.length ? `ERRORES JS:\n${errores.join("\n")}` : "Sin errores de JavaScript.");
