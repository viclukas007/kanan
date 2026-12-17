// Piezas reutilizables entre páginas.
import config from "../site.config.js";
import { ui, faq } from "../contenido/textos.js";
import { problemas, sectores, problemaPorSlug, sectorPorSlug } from "../contenido/temas.js";
import { esc, tx, icono, rutas, enlaceWa, foto, imagenProducto, SEMILLAS } from "./base.js";

export function migas(items, idioma) {
  return `<nav class="migas" aria-label="${idioma === "es" ? "Ruta de navegación" : "Breadcrumb"}"><ol>${items
    .map(([href, texto], i) => (i === items.length - 1 ? `<li aria-current="page">${esc(texto)}</li>` : `<li><a href="${href}">${esc(texto)}</a></li>`))
    .join("")}</ol></nav>`;
}

export function botonAgregar(p, idioma, clase = "btn btn-borde") {
  return `<button type="button" class="${clase}" data-agregar="${p.slug}" data-nombre="${esc(tx(p.nombre, idioma))}" data-texto-agregado="${esc(tx(ui.agregado, idioma))}">${icono("plus")}<span>${tx(ui.agregar, idioma)}</span></button>`;
}

export function mensajeWaProducto(p, idioma) {
  return idioma === "es"
    ? `Hola, quiero cotizar ${tx(p.nombre, "es")} para mi operación.`
    : `Hi, I'd like a quote for ${tx(p.nombre, "en")} for my operation.`;
}

// Un producto aparece en el filtro de un problema si lo declara o si la página de ese problema lo recomienda.
const problemasDe = (p) => [...new Set([...p.problemas, ...problemas.filter((q) => q.productos.includes(p.slug)).map((q) => q.slug)])];
const sectoresDe = (p) => [...new Set([...p.sectores, ...sectores.filter((s) => s.productos.includes(p.slug)).map((s) => s.slug)])];

export function tarjetaProducto(p, idioma, dims, { carga = "lazy" } = {}) {
  const href = rutas.producto(p)[idioma];
  const img = imagenProducto(p.imagen, tx(p.nombre, idioma), dims, { carga });
  const chips = p.problemas.map((s) => `<span class="chip">${esc(tx(problemaPorSlug[s].menu, idioma))}</span>`).join("");
  return `<article class="tarjeta-producto revelar" data-problemas="${problemasDe(p).join(" ")}" data-sectores="${sectoresDe(p).join(" ")}">
  <div class="tp-imagen ${p.imagenModo === "foto" ? "es-foto" : "es-recorte"}">${img}</div>
  <div class="tp-cuerpo">
    <p class="tp-marca">${esc(p.marca)} · ${esc(tx(p.origen, idioma))}</p>
    <h3><a href="${href}" class="tp-enlace">${esc(tx(p.nombre, idioma))}</a></h3>
    <p class="tp-resumen">${esc(tx(p.resumen, idioma))}</p>
    <div class="tp-chips">${chips}</div>
    <div class="tp-acciones">${botonAgregar(p, idioma, "btn btn-borde btn-sm")}<a class="tp-ver" href="${href}" tabindex="-1" aria-hidden="true">${tx(ui.verFicha, idioma)}${icono("arrow-right")}</a></div>
  </div>
</article>`;
}

export function tarjetaProtocolo(sector, titulo, texto, idioma, dims) {
  const href = rutas.sector(sector)[idioma];
  return `<article class="tarjeta-producto revelar">
  <div class="tp-imagen es-foto">${foto(sector.foto, tx(sector.titulo, idioma), { sizes: "(min-width: 1024px) 400px, 100vw" }, dims)}</div>
  <div class="tp-cuerpo">
    <p class="tp-marca">Kanán · ${idioma === "es" ? "Servicio" : "Service"}</p>
    <h3><a href="${href}" class="tp-enlace">${esc(tx(titulo, idioma))}</a></h3>
    <p class="tp-resumen">${esc(tx(texto, idioma))}</p>
    <div class="tp-acciones"><a class="btn btn-borde btn-sm" href="${rutas.diagnostico[idioma]}?sector=${sector.slug}">${icono("clipboard-text")}<span>${tx(ui.diagnostico, idioma)}</span></a></div>
  </div>
</article>`;
}

export function tarjetaProblema(p, idioma) {
  return `<a class="tarjeta-problema revelar" href="${rutas.problema(p)[idioma]}">
  <span class="tpr-icono">${icono(p.icono)}</span>
  <span class="tpr-titulo">${esc(tx(p.menu, idioma))}</span>
  <span class="tpr-texto">${esc(tx(p.tarjeta, idioma))}</span>
  <span class="tpr-flecha">${tx(ui.verSolucion, idioma)}${icono("arrow-right")}</span>
</a>`;
}

export function tarjetaSector(s, idioma, dims) {
  return `<a class="tarjeta-sector revelar" href="${rutas.sector(s)[idioma]}">
  ${foto(s.foto, "", { sizes: "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" }, dims)}
  <span class="ts-velo"></span>
  <span class="ts-texto"><span class="ts-icono">${icono(s.icono)}</span><span class="ts-titulo">${esc(tx(s.menu, idioma))}</span><span class="ts-lead">${esc(tx(s.lead, idioma))}</span></span>
</a>`;
}

export function botonesPrincipales(idioma, { mensaje, diagnosticoQuery = "", claseExtra = "" } = {}) {
  const msg = mensaje || (idioma === "es" ? "Hola, quiero un diagnóstico para mi operación." : "Hi, I'd like an assessment for my operation.");
  return `<div class="botones ${claseExtra}">
  <a class="btn btn-primario btn-lg" href="${rutas.diagnostico[idioma]}${diagnosticoQuery}">${icono("clipboard-text")}<span>${tx(ui.diagnostico, idioma)}</span></a>
  <a class="btn btn-borde-claro btn-lg" href="${enlaceWa(msg)}" target="_blank" rel="noopener">${icono("whatsapp-logo")}<span>${tx(ui.cotizaWhatsapp, idioma)}</span></a>
</div>`;
}

export function calculadora(idioma, { id = "calc" } = {}) {
  const c = ui.calc;
  const ops = tx(c.opciones, idioma).map((o, i) => `<option value="${i}">${esc(o)}</option>`).join("");
  return `<form class="calculadora" data-calculadora data-destino="${rutas.diagnostico[idioma]}" aria-labelledby="${id}-titulo" novalidate>
  <p class="calc-titulo" id="${id}-titulo">${icono("calculator")}${tx(c.titulo, idioma)}</p>
  <label class="campo"><span>${tx(c.operacion, idioma)}</span><select name="operacion">${ops}</select></label>
  <div class="calc-fila">
    <label class="campo"><span>${tx(c.kilos, idioma)}</span><span class="entrada-unidad"><input name="kilos" type="number" inputmode="numeric" min="0" step="100" value="120000" required><b>kg</b></span></label>
    <label class="campo campo-corto"><span>${tx(c.merma, idioma)}</span><span class="entrada-unidad"><input name="merma" type="number" inputmode="decimal" min="0" max="60" step="0.5" value="8" required><b>%</b></span></label>
  </div>
  <label class="campo"><span>${tx(c.precio, idioma)}</span><span class="entrada-unidad"><b class="pre">$</b><input name="precio" type="number" inputmode="decimal" min="0" step="0.5" value="28" required><b>MXN</b></span></label>
  <output class="calc-resultado" name="resultado" aria-live="polite">
    <span class="calc-etiqueta">${tx(c.pierdes, idioma)}</span>
    <span class="calc-kg" data-kg>9,600 kg</span>
    <span class="calc-dinero" data-dinero>$268,800</span>
  </output>
  <p class="calc-punto">${tx(c.cadaPunto, idioma)} <b data-punto>$33,600</b> ${tx(c.alMes, idioma)}.</p>
  <button type="submit" class="btn btn-primario btn-lg btn-bloque">${icono("arrow-right")}<span>${tx(ui.quieroDiagnostico, idioma)}</span></button>
  <p class="calc-nota">${tx(c.nota, idioma)}</p>
</form>`;
}

export function bloqueFaq(idioma, items = faq) {
  return `<div class="faq">${items
    .map(([p, r], i) => `<details class="faq-item revelar"${i === 0 ? " open" : ""}><summary><span>${esc(tx(p, idioma))}</span>${icono("plus", "icono faq-mas")}</summary><div class="faq-respuesta"><p>${esc(tx(r, idioma))}</p></div></details>`)
    .join("")}</div>`;
}

export function jsonFaq(idioma, items = faq) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(([p, r]) => ({ "@type": "Question", name: tx(p, idioma), acceptedAnswer: { "@type": "Answer", text: tx(r, idioma) } })),
  };
}

export function bandaFinal(idioma, titulo, sub, opciones = {}) {
  return `<section class="banda-final" aria-labelledby="banda-titulo">
  <div class="semillas-deco" aria-hidden="true">${SEMILLAS}</div>
  <div class="contenedor banda-contenido" data-banda>
    <h2 id="banda-titulo">${titulo}</h2>
    <p class="lead">${esc(sub)}</p>
    ${botonesPrincipales(idioma, opciones)}
  </div>
</section>`;
}

export function fuentesEnLinea(fuentes, idioma) {
  return fuentes.map((f) => `<a href="${f.url}" target="_blank" rel="noopener">${esc(tx(f.nombre, idioma))}</a>`).join(" · ");
}

export { problemaPorSlug, sectorPorSlug, enlaceWa, config };
