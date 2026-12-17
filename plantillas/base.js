// Documento base: <head>, cabecera tipo isla, menú móvil y pie. Todo se genera en tiempo de construcción.
import fs from "node:fs";
import path from "node:path";
import config from "../site.config.js";
import { ui } from "../contenido/textos.js";
import { problemas, sectores } from "../contenido/temas.js";

const raiz = path.resolve(import.meta.dirname, "..");
export const LOGO = fs.readFileSync(path.join(raiz, "src/svg/logo.svg"), "utf8");
export const ISOTIPO = fs.readFileSync(path.join(raiz, "src/svg/isotipo.svg"), "utf8");
export const SEMILLAS = fs.readFileSync(path.join(raiz, "src/svg/semillas.svg"), "utf8");

// ---------- utilidades ----------
export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const tx = (obj, idioma) => (obj && typeof obj === "object" && "es" in obj ? obj[idioma] : obj);

const iconos = new Map();
export function icono(nombre, clase = "icono") {
  if (!iconos.has(nombre)) {
    const archivo = path.join(raiz, "node_modules/@phosphor-icons/core/assets/regular", `${nombre}.svg`);
    const svg = fs.readFileSync(archivo, "utf8").replace(/\s(width|height)="[^"]*"/g, "");
    iconos.set(nombre, svg);
  }
  return iconos.get(nombre).replace("<svg", `<svg class="${clase}" aria-hidden="true" focusable="false"`);
}

export const rutas = {
  inicio: { es: "/", en: "/en/" },
  catalogo: { es: "/productos/", en: "/en/products/" },
  diagnostico: { es: "/diagnostico/", en: "/en/assessment/" },
  cotizacion: { es: "/cotizacion/", en: "/en/quote/" },
  privacidad: { es: "/aviso-de-privacidad/", en: "/en/privacy/" },
  problema: (p) => ({ es: `/soluciones/${p.slug}/`, en: `/en/solutions/${p.slugEn}/` }),
  sector: (s) => ({ es: `/sectores/${s.slug}/`, en: `/en/industries/${s.slugEn}/` }),
  producto: (p) => ({ es: `/productos/${p.slug}/`, en: `/en/products/${p.slug}/` }),
};

export function enlaceWa(mensaje) {
  return `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}

// Imagen responsiva: las fotos existen en 640/1280/1920 px; los productos en un solo tamaño.
export function foto(nombre, alt, { sizes = "100vw", clase = "", carga = "lazy", prioridad = false } = {}, dims) {
  const d = dims.fotos[nombre];
  if (!d) throw new Error(`Falta la foto ${nombre}`);
  const srcset = d.anchos.map((w) => `/img/fotos/${nombre}-${w}.webp ${w}w`).join(", ");
  const base = d.anchos.includes(1280) ? 1280 : d.anchos[d.anchos.length - 1];
  return `<img class="${clase}" src="/img/fotos/${nombre}-${base}.webp" srcset="${srcset}" sizes="${sizes}" alt="${esc(alt)}" width="${d.w}" height="${d.h}" loading="${carga}" decoding="async"${prioridad ? ' fetchpriority="high"' : ""}>`;
}
export function imagenProducto(nombre, alt, dims, { clase = "", carga = "lazy" } = {}) {
  const d = dims.productos[nombre];
  if (!d) throw new Error(`Falta la imagen de producto ${nombre}`);
  return `<img class="${clase}" src="/img/productos/${nombre}.webp" alt="${esc(alt)}" width="${d.w}" height="${d.h}" loading="${carga}" decoding="async">`;
}

// ---------- documento ----------
export function documento({ idioma, ruta, alterna, titulo, descripcion, contenido, jsonld = [], clase = "", activo = "", sinIndice = false, version }) {
  const url = (r) => config.url + r;
  const ld = jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n");
  return `<!DOCTYPE html>
<html lang="${idioma === "es" ? "es-MX" : "en"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
${sinIndice ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url(ruta)}">`}
${alterna ? `<link rel="alternate" hreflang="${idioma === "es" ? "es-MX" : "en"}" href="${url(ruta)}">
<link rel="alternate" hreflang="${idioma === "es" ? "en" : "es-MX"}" href="${url(alterna)}">
<link rel="alternate" hreflang="x-default" href="${url(idioma === "es" ? ruta : alterna)}">` : ""}
<meta name="theme-color" content="#152117">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(config.nombre)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${url(ruta)}">
<meta property="og:image" content="${url(idioma === "es" ? "/img/og.png" : "/img/og-en.png")}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${idioma === "es" ? "es_MX" : "en_US"}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="format-detection" content="telephone=no">
<link rel="preconnect" href="https://api.fontshare.com">
<link rel="preconnect" href="https://cdn.fontshare.com" crossorigin>
<link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@500,700&amp;display=swap">
<link rel="preload" href="/fonts/alte-haas-grotesk-400.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add("js")</script>
<link rel="stylesheet" href="/assets/sitio.css?v=${version}">
${ld}
</head>
<body class="${clase}" data-idioma="${idioma}" data-whatsapp="${config.whatsapp}">
<a class="saltar" href="#contenido">${tx(ui.saltar, idioma)}</a>
${cabecera(idioma, alterna, activo)}
<main id="contenido" tabindex="-1">
${contenido}
</main>
${pie(idioma, alterna)}
<a class="wa-flotante" href="${enlaceWa(idioma === "es" ? "Hola, quiero información de Kanán." : "Hi, I'd like information about Kanán.")}" target="_blank" rel="noopener" aria-label="${idioma === "es" ? "Escríbenos por WhatsApp" : "Message us on WhatsApp"}">${icono("whatsapp-logo")}</a>
<script src="/assets/sitio.js?v=${version}" defer></script>
</body>
</html>
`;
}

// ---------- cabecera ----------
function cabecera(idioma, alterna, activo) {
  const enlace = (href, texto, clave) =>
    `<a href="${href}"${activo === clave ? ' aria-current="page"' : ""}>${esc(texto)}</a>`;
  const itemsProblemas = problemas.map((p) => `<li>${enlace(rutas.problema(p)[idioma], tx(p.menu, idioma), "p:" + p.slug)}</li>`).join("");
  const itemsSectores = sectores
    .map((s) => `<li>${enlace(rutas.sector(s)[idioma], tx(s.menu, idioma), "s:" + s.slug)}</li>`)
    .join("");
  const sectorActivo = activo.startsWith("s:");
  const wa = enlaceWa(idioma === "es" ? "Hola, quiero información de Kanán." : "Hi, I'd like information about Kanán.");
  const destinoIdioma = alterna || rutas.inicio[idioma === "es" ? "en" : "es"];
  const otro = idioma === "es" ? "en" : "es";
  return `<header class="isla" data-isla>
  <a class="isla-logo" href="${rutas.inicio[idioma]}" aria-label="Kanán, ${tx(ui.inicio, idioma).toLowerCase()}">${LOGO}</a>
  <nav class="isla-nav" aria-label="${idioma === "es" ? "Principal" : "Main"}">
    <ul>
      ${itemsProblemas}
      <li class="desplegable${sectorActivo ? " activo" : ""}">
        <button type="button" aria-expanded="false" aria-controls="submenu-sectores" data-desplegable>${tx(ui.porSector, idioma)}${icono("caret-down", "icono icono-caret")}</button>
        <ul class="submenu" id="submenu-sectores">
          ${itemsSectores}
          <li class="submenu-sep">${enlace(rutas.catalogo[idioma], tx(ui.verCatalogo, idioma), "catalogo")}</li>
        </ul>
      </li>
    </ul>
  </nav>
  <div class="isla-acciones">
    <a class="isla-coti" href="${rutas.cotizacion[idioma]}"${activo === "cotizacion" ? ' aria-current="page"' : ""}>${icono("clipboard-text")}<span class="sr">${tx(ui.cotizacion, idioma)}</span><span class="isla-cuenta" data-coti-cuenta hidden>0</span></a>
    <a class="isla-idioma" href="${destinoIdioma}" hreflang="${otro === "es" ? "es-MX" : "en"}" lang="${otro === "es" ? "es-MX" : "en"}" aria-label="${tx(ui.idioma, idioma)}">${tx(ui.idiomaCorto, idioma)}</a>
    <a class="btn btn-olivo btn-sm isla-wa" href="${wa}" target="_blank" rel="noopener">${icono("whatsapp-logo")}<span>${tx(ui.whatsapp, idioma)}</span></a>
    <button type="button" class="hamburguesa" aria-expanded="false" aria-controls="menu-movil" data-hamburguesa><span class="sr">${tx(ui.menu, idioma)}</span><i></i><i></i></button>
  </div>
</header>
<div class="menu-movil" id="menu-movil" data-menu-movil aria-hidden="true">
  <nav aria-label="${tx(ui.menu, idioma)}">
    <p class="menu-titulo">${tx(ui.soluciones, idioma)}</p>
    <ul>${problemas.map((p, i) => `<li style="--i:${i}">${enlace(rutas.problema(p)[idioma], tx(p.menu, idioma), "p:" + p.slug)}</li>`).join("")}</ul>
    <p class="menu-titulo">${tx(ui.sectores, idioma)}</p>
    <ul>${sectores.map((s, i) => `<li style="--i:${i + 4}">${enlace(rutas.sector(s)[idioma], tx(s.menu, idioma), "s:" + s.slug)}</li>`).join("")}</ul>
    <ul class="menu-extra">
      <li style="--i:8">${enlace(rutas.catalogo[idioma], tx(ui.catalogo, idioma), "catalogo")}</li>
      <li style="--i:9">${enlace(rutas.cotizacion[idioma], tx(ui.cotizacion, idioma), "cotizacion")}</li>
      <li style="--i:10"><a href="${destinoIdioma}" lang="${otro === "es" ? "es-MX" : "en"}">${tx(ui.idioma, idioma)}</a></li>
    </ul>
    <a class="btn btn-olivo btn-lg menu-wa" style="--i:11" href="${wa}" target="_blank" rel="noopener">${icono("whatsapp-logo")}<span>${tx(ui.whatsapp, idioma)}</span></a>
  </nav>
</div>`;
}

// ---------- pie ----------
function pie(idioma, alterna) {
  const col = (titulo, items) => `<div class="pie-col"><p class="pie-titulo">${esc(titulo)}</p><ul>${items.join("")}</ul></div>`;
  const li = (href, texto, extra = "") => `<li><a href="${href}"${extra}>${esc(texto)}</a></li>`;
  return `<footer class="pie">
  <div class="contenedor pie-rejilla">
    <div class="pie-marca">
      <a class="pie-logo" href="${rutas.inicio[idioma]}" aria-label="Kanán">${LOGO}</a>
      <p>${idioma === "es" ? "Ayudamos a los productores a no perder lo que ya ganaron." : "We help producers keep what they've already earned."}</p>
    </div>
    ${col(tx(ui.soluciones, idioma), problemas.map((p) => li(rutas.problema(p)[idioma], tx(p.menu, idioma))))}
    ${col(tx(ui.sectores, idioma), sectores.map((s) => li(rutas.sector(s)[idioma], tx(s.menu, idioma))))}
    ${col("Kanán", [
      li(rutas.catalogo[idioma], tx(ui.catalogo, idioma)),
      li(rutas.diagnostico[idioma], tx(ui.diagnostico, idioma)),
      li(rutas.cotizacion[idioma], tx(ui.cotizacion, idioma)),
      li(rutas.privacidad[idioma], tx(ui.privacidad, idioma)),
    ])}
    ${col(tx(ui.contacto, idioma), [
      `<li><a href="${enlaceWa(idioma === "es" ? "Hola, quiero información de Kanán." : "Hi, I'd like information about Kanán.")}" target="_blank" rel="noopener">${icono("whatsapp-logo")} ${esc(config.telefonoVisible)}</a></li>`,
      `<li><a href="mailto:${config.correo}">${icono("envelope")} ${esc(config.correo)}</a></li>`,
      `<li><span>${icono("map-pin")} ${esc(config.ciudad[idioma])}</span></li>`,
    ])}
  </div>
  <div class="contenedor pie-legal">
    <p>© ${config.anio} ${esc(config.nombre)}. ${tx(ui.derechos, idioma)} ${tx(ui.marcasAjenas, idioma)}</p>
    <p><a href="${rutas.privacidad[idioma]}">${tx(ui.privacidad, idioma)}</a> · <a href="${alterna || rutas.inicio[idioma === "es" ? "en" : "es"]}" lang="${idioma === "es" ? "en" : "es-MX"}">${tx(ui.idioma, idioma)}</a></p>
  </div>
</footer>`;
}
