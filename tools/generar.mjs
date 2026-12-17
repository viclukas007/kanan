// Construye el sitio estático en dist/: copia public/, empaqueta CSS y JS con esbuild y genera todas las páginas en español e inglés.
// Uso: node tools/generar.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import * as esbuild from "esbuild";
import sharp from "sharp";
import config from "../site.config.js";
import { documento, rutas, ISOTIPO } from "../plantillas/base.js";
import { paginaInicio, paginaProblema, paginaSector, paginaProducto, paginaCatalogo } from "../plantillas/paginas.js";
import { paginaDiagnostico, paginaCotizacion, paginaPrivacidad, pagina404 } from "../plantillas/paginas2.js";
import { problemas, sectores } from "../contenido/temas.js";
import { productos } from "../contenido/productos.js";

const raiz = path.resolve(import.meta.dirname, "..");
const dist = path.join(raiz, "dist");
const inicio = Date.now();

fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(path.join(raiz, "public"), dist, { recursive: true });

// ---------- CSS y JS ----------
fs.mkdirSync(path.join(dist, "assets"), { recursive: true });
// En iPhone y Android un :hover se queda «pegado» después de tocar. Cada regla con :hover se envuelve en
// @media (hover: hover) para que solo aplique con mouse; las demás partes del selector se quedan como estaban.
function hoverSoloConMouse(fuente) {
  const css = fuente.replace(/\/\*[\s\S]*?\*\//g, "");
  let salida = "", i = 0;
  while (i < css.length) {
    const llave = css.indexOf("{", i);
    if (llave === -1) { salida += css.slice(i); break; }
    const selector = css.slice(i, llave).trim();
    let prof = 1, j = llave + 1;
    while (j < css.length && prof > 0) { if (css[j] === "{") prof++; else if (css[j] === "}") prof--; j++; }
    const cuerpo = css.slice(llave, j);
    if (selector.startsWith("@") || !selector.includes(":hover")) { salida += `${selector}${cuerpo}\n`; i = j; continue; }
    const partes = []; let p = 0, actual = "";
    for (const c of selector) { if (c === "(") p++; if (c === ")") p--; if (c === "," && p === 0) { partes.push(actual.trim()); actual = ""; } else actual += c; }
    partes.push(actual.trim());
    const conHover = partes.filter((s) => s.includes(":hover"));
    const sinHover = partes.filter((s) => !s.includes(":hover"));
    if (sinHover.length) salida += `${sinHover.join(", ")}${cuerpo}\n`;
    salida += `@media (hover: hover) { ${conHover.join(", ")}${cuerpo} }\n`;
    i = j;
  }
  return salida;
}
const css = hoverSoloConMouse(["base.css", "componentes.css", "paginas.css"].map((f) => fs.readFileSync(path.join(raiz, "src/css", f), "utf8")).join("\n"));
const cssMin = (await esbuild.transform(css, { loader: "css", minify: true, target: ["chrome100", "safari15", "firefox100"] })).code;
fs.writeFileSync(path.join(dist, "assets/sitio.css"), cssMin);
await esbuild.build({ entryPoints: [path.join(raiz, "src/js/main.js")], bundle: true, minify: true, format: "iife", target: ["es2020"], outfile: path.join(dist, "assets/sitio.js"), logLevel: "warning" });
const version = crypto.createHash("sha1").update(cssMin + fs.readFileSync(path.join(dist, "assets/sitio.js"))).digest("hex").slice(0, 8);

// ---------- íconos del sitio ----------
const favicon = ISOTIPO.replace('fill="currentColor"', 'fill="#152117"').replace('aria-hidden="true" focusable="false"', "");
fs.writeFileSync(path.join(dist, "favicon.svg"), favicon);
const fondoIcono = (tam, pad) => sharp({ create: { width: tam, height: tam, channels: 4, background: "#e9e3d6" } })
  .composite([{ input: Buffer.from(favicon.replace("<svg", `<svg width="${tam - pad * 2}" height="${tam - pad * 2}"`)), left: pad, top: pad }]).png();
await fondoIcono(32, 3).toFile(path.join(dist, "favicon-32.png"));
await fondoIcono(180, 28).toFile(path.join(dist, "apple-touch-icon.png"));

// ---------- medidas de las imágenes (para width/height y evitar saltos de diseño) ----------
const dims = { fotos: {}, productos: {} };
for (const f of fs.readdirSync(path.join(raiz, "public/img/fotos"))) {
  const m = f.match(/^(.*)-(\d+)\.webp$/);
  if (!m) continue;
  const [, nombre, w] = m;
  const meta = await sharp(path.join(raiz, "public/img/fotos", f)).metadata();
  const d = (dims.fotos[nombre] ||= { anchos: [], w: 0, h: 0 });
  d.anchos.push(Number(w));
  if (meta.width > d.w) { d.w = meta.width; d.h = meta.height; }
}
Object.values(dims.fotos).forEach((d) => d.anchos.sort((a, b) => a - b));
for (const f of fs.readdirSync(path.join(raiz, "public/img/productos"))) {
  const meta = await sharp(path.join(raiz, "public/img/productos", f)).metadata();
  dims.productos[f.replace(/\.webp$/, "")] = { w: meta.width, h: meta.height };
}

// ---------- páginas ----------
const paginas = [];
const escribir = (ruta, html) => {
  const archivo = ruta.endsWith(".html") ? path.join(dist, ruta) : path.join(dist, ruta, "index.html");
  fs.mkdirSync(path.dirname(archivo), { recursive: true });
  fs.writeFileSync(archivo, html);
};
function emitir(par, fabrica) {
  for (const idioma of ["es", "en"]) {
    const otra = idioma === "es" ? "en" : "es";
    const r = fabrica(idioma);
    const html = documento({ idioma, ruta: par[idioma], alterna: par[otra], version, ...r });
    escribir(par[idioma], html);
    paginas.push({ ruta: par[idioma], alterna: par[otra], idioma, sinIndice: r.sinIndice });
  }
}

emitir(rutas.inicio, (i) => paginaInicio(i, dims));
problemas.forEach((p) => emitir(rutas.problema(p), (i) => paginaProblema(p, i, dims)));
sectores.forEach((s) => emitir(rutas.sector(s), (i) => paginaSector(s, i, dims)));
emitir(rutas.catalogo, (i) => paginaCatalogo(i, dims));
productos.forEach((p) => emitir(rutas.producto(p), (i) => paginaProducto(p, i, dims)));
emitir(rutas.diagnostico, (i) => paginaDiagnostico(i, dims));
emitir(rutas.cotizacion, (i) => paginaCotizacion(i, dims));
emitir(rutas.privacidad, (i) => paginaPrivacidad(i));
for (const idioma of ["es", "en"]) {
  const r = pagina404(idioma);
  escribir(idioma === "es" ? "404.html" : "en/404.html", documento({ idioma, ruta: idioma === "es" ? "/404.html" : "/en/404.html", alterna: null, version, ...r }));
}

// ---------- sitemap y robots ----------
const indexables = paginas.filter((p) => !p.sinIndice && p.idioma === "es");
const urlAbs = (r) => config.url + r;
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${indexables.flatMap((p) => [[p.ruta, p.alterna], [p.alterna, p.ruta]]).map(([r, alt]) => {
  const esEs = !r.startsWith("/en/");
  return `  <url><loc>${urlAbs(r)}</loc>
    <xhtml:link rel="alternate" hreflang="es-MX" href="${urlAbs(esEs ? r : alt)}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${urlAbs(esEs ? alt : r)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${urlAbs(esEs ? r : alt)}"/>
  </url>`;
}).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap);
fs.writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /cotizacion/\nDisallow: /en/quote/\n\nSitemap: ${config.url}/sitemap.xml\n`);

const peso = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((s, e) => s + (e.isDirectory() ? peso(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log(`${paginas.length + 2} páginas · CSS ${Math.round(cssMin.length / 1024)} KB · JS ${Math.round(fs.statSync(path.join(dist, "assets/sitio.js")).size / 1024)} KB · total ${(peso(dist) / 1048576).toFixed(1)} MB · ${Date.now() - inicio} ms`);
