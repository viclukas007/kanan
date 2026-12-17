// Páginas de contenido: portada, problema, sector, ficha de producto y catálogo.
import config from "../site.config.js";
import { ui, inicio as I, faq } from "../contenido/textos.js";
import { problemas, sectores, problemaPorSlug, sectorPorSlug } from "../contenido/temas.js";
import { productos, porSlug } from "../contenido/productos.js";
import { esc, tx, icono, rutas, foto, imagenProducto, enlaceWa, ISOTIPO, SEMILLAS } from "./base.js";
import {
  migas, botonAgregar, mensajeWaProducto, tarjetaProducto, tarjetaProtocolo, tarjetaProblema, tarjetaSector,
  botonesPrincipales, calculadora, bloqueFaq, jsonFaq, bandaFinal, fuentesEnLinea,
} from "./componentes.js";

// Cada línea lleva un contenedor con máscara (.linea) y el texto que se desliza (.linea-int) para la entrada con GSAP.
const lineas = (arr) => arr.map((l) => `<span class="linea"><span class="linea-int">${esc(l)}</span></span>`).join(" ");

// Cómo se presenta cada imagen de la galería: foto a sangre, producto sobre blanco o diagrama sobre negro.
const FOTOS = new Set(["aguair-sanicart", "aguair-sanicart-sala", "aguair-aguatronics-camara", "aguair-aguatronics-incubadora", "aguair-aguatronics-bodega", "camara-clensair"]);
const modoImagen = (g) => (FOTOS.has(g) ? "foto" : g === "aguair-clensair-corte" ? "oscuro" : "recorte");

// ---------------- Portada ----------------
export function paginaInicio(idioma, dims) {
  const h1 = tx(I.h1, idioma);
  const lema = tx(I.lema, idioma);
  const destacados = [
    tarjetaProducto(porSlug.sanipass, idioma, dims),
    tarjetaProtocolo(sectorPorSlug.avicola, I.destacados.protocolo.nombre, I.destacados.protocolo.texto, idioma, dims),
    tarjetaProducto(porSlug["vulcan-3000-5000"], idioma, dims),
  ].join("");
  const org = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: config.nombre,
    url: config.url + rutas.inicio[idioma],
    logo: config.url + "/apple-touch-icon.png",
    image: config.url + "/img/og.png",
    telephone: config.telefonoVisible,
    email: config.correo,
    address: { "@type": "PostalAddress", addressLocality: "Mérida", addressRegion: "Yucatán", addressCountry: "MX" },
    areaServed: "MX",
  };
  const contenido = `
<section class="heroe" aria-labelledby="heroe-titulo">
  <div class="heroe-fondo">${foto("campo-movido", "", { sizes: "100vw", carga: "eager", prioridad: true }, dims)}</div>
  <canvas class="niebla" data-niebla aria-hidden="true"></canvas>
  <div class="contenedor heroe-rejilla">
    <div class="heroe-texto">
      <p class="ceja ceja-clara">${esc(tx(I.ceja, idioma))}</p>
      <h1 id="heroe-titulo" class="titulo-heroe">${lineas(h1)}</h1>
      <p class="heroe-sub">${esc(tx(I.sub, idioma))}</p>
      <p class="heroe-prueba">${icono("check-circle")}<span>${esc(tx(I.prueba, idioma))}</span></p>
    </div>
    <div class="heroe-calc">${calculadora(idioma, { id: "calc-inicio" })}</div>
  </div>
</section>

<section class="seccion" aria-labelledby="problemas-titulo">
  <div class="contenedor">
    <header class="encabezado revelar"><h2 id="problemas-titulo">${tx(I.problemas.titulo, idioma)}</h2><p class="lead">${tx(I.problemas.sub, idioma)}</p></header>
    <div class="rejilla-4 rejilla-problemas">${problemas.map((p) => tarjetaProblema(p, idioma)).join("")}</div>
  </div>
</section>

<section class="seccion seccion-crema" aria-labelledby="destacados-titulo">
  <div class="contenedor">
    <header class="encabezado encabezado-fila revelar"><h2 id="destacados-titulo">${tx(I.destacados.titulo, idioma)}</h2><a class="enlace-flecha" href="${rutas.catalogo[idioma]}">${tx(ui.verCatalogo, idioma)}${icono("arrow-right")}</a></header>
    <div class="rejilla-3">${destacados}</div>
  </div>
</section>

<section class="lema" aria-label="${esc(lema.join(" "))}">
  <div class="contenedor lema-rejilla"><p class="lema-texto" data-lema aria-hidden="true">${lineas(lema)}</p><div class="lema-semillas" aria-hidden="true">${SEMILLAS}</div></div>
</section>

<section class="seccion" aria-labelledby="sectores-titulo">
  <div class="contenedor">
    <header class="encabezado revelar"><h2 id="sectores-titulo">${tx(I.sectores.titulo, idioma)}</h2><p class="lead">${tx(I.sectores.sub, idioma)}</p></header>
    <div class="rejilla-4 rejilla-sectores">${sectores.map((s) => tarjetaSector(s, idioma, dims)).join("")}</div>
  </div>
</section>

<section class="seccion seccion-noche" aria-labelledby="pasos-titulo">
  <div class="contenedor">
    <header class="encabezado revelar"><h2 id="pasos-titulo">${tx(I.pasos.titulo, idioma)}</h2></header>
    <ol class="pasos">${I.pasos.lista.map(([titulo, texto], i) => `<li class="paso revelar"><span class="paso-linea" aria-hidden="true"></span><span class="paso-num">${String(i + 1).padStart(2, "0")}</span><h3>${esc(tx(titulo, idioma))}</h3><p>${esc(tx(texto, idioma))}</p></li>`).join("")}</ol>
  </div>
</section>

<section class="seccion" aria-labelledby="datos-titulo">
  <div class="contenedor">
    <header class="encabezado revelar"><h2 id="datos-titulo">${tx(I.datos.titulo, idioma)}</h2><p class="lead">${tx(I.datos.sub, idioma)}</p></header>
    <div class="rejilla-3">${I.datos.lista.map((d) => `<article class="dato revelar"><p class="dato-cifra">${d.cifra}</p><p class="dato-texto">${esc(tx(d.texto, idioma))}</p><p class="dato-pie"><a href="${rutas.producto(porSlug[d.producto])[idioma]}">${esc(tx(porSlug[d.producto].nombre, idioma))}</a> · <a href="${d.fuente}" target="_blank" rel="noopener">${tx(ui.fuente, idioma)}${icono("arrow-up-right")}</a></p></article>`).join("")}</div>
  </div>
</section>

<section class="seccion seccion-crema" aria-labelledby="faq-titulo">
  <div class="contenedor contenedor-angosto">
    <header class="encabezado revelar"><h2 id="faq-titulo">${idioma === "es" ? "Preguntas frecuentes" : "Frequently asked questions"}</h2></header>
    ${bloqueFaq(idioma)}
  </div>
</section>

${bandaFinal(idioma, lineas(h1), tx(I.final.sub, idioma))}`;
  return { contenido, jsonld: [org, jsonFaq(idioma)], titulo: tx(I.meta.titulo, idioma), descripcion: tx(I.meta.descripcion, idioma), clase: "pagina-inicio" };
}

// ---------------- Cabecera de página con foto ----------------
function cabeceraFoto({ idioma, dims, fotoNombre, ceja, titulo, lead, migasHtml, extra = "" }) {
  return `<section class="cabecera-foto">
  <div class="cf-fondo">${foto(fotoNombre, "", { sizes: "100vw", carga: "eager", prioridad: true }, dims)}</div>
  <div class="contenedor cf-contenido">
    ${migasHtml}
    <p class="ceja ceja-clara">${ceja}</p>
    <h1>${esc(titulo)}</h1>
    <p class="cf-lead">${esc(lead)}</p>
    ${extra}
  </div>
</section>`;
}

const listaPalomitas = (arr, nombreIcono = "check", clase = "") => `<ul class="palomitas ${clase}">${arr.map((x) => `<li>${icono(nombreIcono)}<span>${esc(x)}</span></li>`).join("")}</ul>`;

// ---------------- Problema ----------------
export function paginaProblema(p, idioma, dims) {
  const prods = p.productos.map((s) => porSlug[s]);
  const contenido = `
${cabeceraFoto({
  idioma, dims, fotoNombre: p.foto, ceja: `${icono(p.icono)} ${esc(tx(p.menu, idioma))}`, titulo: tx(p.titulo, idioma), lead: tx(p.lead, idioma),
  migasHtml: migas([[rutas.inicio[idioma], tx(ui.inicio, idioma)], ["", tx(p.menu, idioma)]], idioma),
  extra: botonesPrincipales(idioma, { diagnosticoQuery: `?problema=${p.slug}` }),
})}
<section class="seccion" aria-label="${esc(tx(p.menu, idioma))}">
  <div class="contenedor rejilla-2">
    <div class="panel revelar"><h2 class="h3">${tx(ui.loQuePasa, idioma)}</h2>${listaPalomitas(tx(p.sintomas, idioma), "warning", "alertas")}</div>
    <div class="panel panel-noche revelar"><h2 class="h3">${tx(ui.comoLoResolvemos, idioma)}</h2>${listaPalomitas(tx(p.solucion, idioma))}</div>
  </div>
</section>
${p.calculadora ? `<section class="seccion seccion-crema" aria-label="${tx(ui.calc.titulo, idioma)}"><div class="contenedor rejilla-2 rejilla-centro"><div class="revelar"><h2>${idioma === "es" ? "Ponle número a tu merma" : "Put a number on your shrink"}</h2><p class="lead">${idioma === "es" ? "Con tres datos sabes cuánto dinero se queda en la cámara cada mes. Después lo confirmamos en campo." : "Three numbers tell you how much money stays behind in the cold room each month. Then we confirm it on site."}</p></div>${calculadora(idioma, { id: "calc-problema" })}</div></section>` : ""}
<section class="seccion" aria-labelledby="equipos-titulo">
  <div class="contenedor">
    <header class="encabezado encabezado-fila revelar"><h2 id="equipos-titulo">${tx(ui.equiposParaEsto, idioma)}</h2><a class="enlace-flecha" href="${rutas.catalogo[idioma]}?problema=${p.slug}">${tx(ui.verCatalogo, idioma)}${icono("arrow-right")}</a></header>
    <div class="rejilla-3">${prods.map((x) => tarjetaProducto(x, idioma, dims)).join("")}</div>
  </div>
</section>
<section class="seccion seccion-crema" aria-labelledby="sectores-titulo">
  <div class="contenedor">
    <header class="encabezado revelar"><h2 id="sectores-titulo">${tx(ui.enSectores, idioma)}</h2></header>
    <div class="rejilla-4 rejilla-sectores">${p.sectores.map((s) => tarjetaSector(sectorPorSlug[s], idioma, dims)).join("")}</div>
  </div>
</section>
${bandaFinal(idioma, esc(tx(p.titulo, idioma)), tx(p.lead, idioma), { diagnosticoQuery: `?problema=${p.slug}` })}`;
  return { contenido, titulo: `${tx(p.menu, idioma)} · Kanán`, descripcion: tx(p.lead, idioma), activo: "p:" + p.slug };
}

// ---------------- Sector ----------------
export function paginaSector(s, idioma, dims) {
  const prods = s.productos.map((x) => porSlug[x]);
  const contexto = s.contexto
    ? `<aside class="aviso revelar" aria-labelledby="contexto-titulo"><p class="aviso-titulo" id="contexto-titulo">${icono("info")}${tx(ui.contexto, idioma)}</p><p>${esc(tx(s.contexto.texto, idioma))}</p><p class="aviso-fuente">${tx(ui.fuente, idioma)}: ${fuentesEnLinea(s.contexto.fuentes, idioma)}</p></aside>`
    : "";
  const contenido = `
${cabeceraFoto({
  idioma, dims, fotoNombre: s.foto, ceja: `${icono(s.icono)} ${esc(tx(s.menu, idioma))}`, titulo: tx(s.titulo, idioma), lead: tx(s.lead, idioma),
  migasHtml: migas([[rutas.inicio[idioma], tx(ui.inicio, idioma)], ["", tx(s.menu, idioma)]], idioma),
  extra: botonesPrincipales(idioma, { diagnosticoQuery: `?sector=${s.slug}` }),
})}
<section class="seccion" aria-labelledby="dolores-titulo">
  ${s.contexto
    ? `<div class="contenedor rejilla-2">
    <div class="revelar"><h2 id="dolores-titulo">${tx(ui.dolores, idioma)}</h2>${listaPalomitas(tx(s.dolores, idioma), "warning", "alertas")}</div>
    <div>${contexto}</div>
  </div>`
    : `<div class="contenedor revelar"><h2 id="dolores-titulo">${tx(ui.dolores, idioma)}</h2>${listaPalomitas(tx(s.dolores, idioma), "warning", "alertas dos-columnas")}</div>`}
</section>
${s.calculadora ? `<section class="seccion seccion-crema" aria-label="${tx(ui.calc.titulo, idioma)}"><div class="contenedor rejilla-2 rejilla-centro"><div class="revelar"><h2>${idioma === "es" ? "¿Cuánto se queda en la cámara?" : "How much stays behind in storage?"}</h2><p class="lead">${idioma === "es" ? "Calcula tu merma con tus kilos y tu precio. El diagnóstico la confirma en campo." : "Estimate your shrink with your own volume and price. The assessment confirms it on site."}</p></div>${calculadora(idioma, { id: "calc-sector" })}</div></section>` : ""}
<section class="seccion" aria-labelledby="protocolo-titulo">
  <div class="contenedor">
    <header class="encabezado revelar"><h2 id="protocolo-titulo">${tx(ui.protocoloRecomendado, idioma)}</h2><p class="lead">${idioma === "es" ? "Esto es lo que normalmente instalamos. El diagnóstico define cantidades, ubicaciones y frecuencias." : "This is what we usually install. The assessment sets quantities, placement, and schedules."}</p></header>
    <div class="rejilla-3">${prods.map((x) => tarjetaProducto(x, idioma, dims)).join("")}</div>
  </div>
</section>
${bandaFinal(idioma, esc(tx(s.titulo, idioma)), tx(s.lead, idioma), { diagnosticoQuery: `?sector=${s.slug}` })}`;
  return { contenido, titulo: `${tx(s.titulo, idioma)} · Kanán`, descripcion: tx(s.lead, idioma), activo: "s:" + s.slug };
}

// ---------------- Ficha de producto ----------------
export function paginaProducto(p, idioma, dims) {
  const img = (g, alt, carga) => (dims.productos[g] ? imagenProducto(g, alt, dims, { carga }) : foto(g, alt, { sizes: "(min-width: 1024px) 50vw, 100vw", carga }, dims));
  const galeria = p.galeria.map((g, i) =>
    `<figure class="galeria-item es-${modoImagen(g)}${i === 0 ? " activa" : ""}" data-galeria-item${i === 0 ? "" : " hidden"}>${img(g, `${tx(p.nombre, idioma)}, ${idioma === "es" ? "imagen" : "image"} ${i + 1}`, i === 0 ? "eager" : "lazy")}</figure>`,
  ).join("");
  const miniaturas = p.galeria.length > 1
    ? `<div class="galeria-minis" role="group" aria-label="${idioma === "es" ? "Imágenes" : "Images"}">${p.galeria.map((g, i) => `<button type="button" class="galeria-mini es-${modoImagen(g)}${i === 0 ? " activa" : ""}" data-galeria-mini="${i}" aria-label="${idioma === "es" ? "Ver imagen" : "View image"} ${i + 1}" aria-pressed="${i === 0}">${img(g, "", "lazy")}</button>`).join("")}</div>`
    : "";
  const specs = p.specs.map(([k, v]) => `<tr><th scope="row">${esc(tx(k, idioma))}</th><td>${esc(tx(v, idioma))}</td></tr>`).join("");
  const relacionados = productos.filter((x) => x.slug !== p.slug && x.problemas.some((q) => p.problemas.includes(q))).slice(0, 3);
  const relacion = relacionados.length >= 2 ? relacionados : productos.filter((x) => x.slug !== p.slug && x.sectores.some((q) => p.sectores.includes(q))).slice(0, 3);
  const migasItems = [[rutas.inicio[idioma], tx(ui.inicio, idioma)], [rutas.catalogo[idioma], tx(ui.catalogo, idioma)], ["", tx(p.nombre, idioma)]];
  const contenido = `
<section class="ficha">
  <div class="contenedor">
    ${migas(migasItems, idioma)}
    <div class="ficha-rejilla">
      <div class="ficha-galeria" data-galeria>${galeria}${miniaturas}${p.imagenNota ? `<p class="nota-imagen">${tx(p.imagenNota, idioma)}</p>` : ""}</div>
      <div class="ficha-info">
        <p class="tp-marca">${esc(p.marca)} · ${p.marca === "Kanán" ? esc(tx(p.origen, idioma)) : `${tx(ui.marcaOrigen, idioma)} ${esc(tx(p.origen, idioma))}`}</p>
        <h1>${esc(tx(p.nombre, idioma))}</h1>
        <p class="lead">${esc(tx(p.lead, idioma))}</p>
        <dl class="destacados">${p.destacados.map((d) => `<div><dt>${esc(tx(d.valor, idioma))}</dt><dd>${esc(tx(d.etiqueta, idioma))}</dd></div>`).join("")}</dl>
        <div class="botones">
          <a class="btn btn-primario btn-lg" href="${rutas.diagnostico[idioma]}?producto=${p.slug}">${icono("clipboard-text")}<span>${tx(ui.diagnostico, idioma)}</span></a>
          <a class="btn btn-borde btn-lg" href="${enlaceWa(mensajeWaProducto(p, idioma))}" target="_blank" rel="noopener">${icono("whatsapp-logo")}<span>${tx(ui.cotizaWhatsapp, idioma)}</span></a>
        </div>
        ${botonAgregar(p, idioma, "btn btn-texto")}
        ${p.nota ? `<p class="aviso aviso-chico">${icono("info")}<span>${esc(tx(p.nota, idioma))}</span></p>` : ""}
      </div>
    </div>
  </div>
</section>
<section class="seccion seccion-crema" aria-labelledby="specs-titulo">
  <div class="contenedor rejilla-2">
    <div class="revelar">
      <h2 id="specs-titulo" class="h3">${tx(ui.datosTecnicos, idioma)}</h2>
      <table class="tabla-specs"><tbody>${specs}</tbody></table>
      ${p.fuente ? `<p class="fuente-chica">${tx(ui.segunFabricante, idioma)}: <a href="${p.fuente.url}" target="_blank" rel="noopener">${esc(p.fuente.nombre)}${icono("arrow-up-right")}</a></p>` : ""}
    </div>
    <div class="pila">
      <div class="panel revelar"><h2 class="h3">${tx(ui.paraQueSirve, idioma)}</h2>${listaPalomitas(tx(p.usos, idioma))}
        ${p.sectores.length ? `<div class="tp-chips">${p.sectores.map((s) => `<a class="chip chip-enlace" href="${rutas.sector(sectorPorSlug[s])[idioma]}">${esc(tx(sectorPorSlug[s].menu, idioma))}</a>`).join("")}</div>` : ""}</div>
      ${p.prueba ? `<div class="panel panel-noche revelar"><h2 class="h3">${tx(ui.prueba, idioma)}</h2><p>${esc(tx(p.prueba.texto, idioma))}</p><p class="fuente-chica"><a href="${p.prueba.fuente.url}" target="_blank" rel="noopener">${esc(tx(p.prueba.fuente.nombre, idioma))}${icono("arrow-up-right")}</a></p></div>` : ""}
      <div class="panel panel-linea revelar"><h2 class="h3">${tx(ui.registroNormas, idioma)}</h2><p>${esc(tx(p.registro, idioma))}</p></div>
    </div>
  </div>
</section>
${relacion.length ? `<section class="seccion" aria-labelledby="rel-titulo"><div class="contenedor"><header class="encabezado revelar"><h2 id="rel-titulo">${tx(ui.relacionados, idioma)}</h2></header><div class="rejilla-3">${relacion.map((x) => tarjetaProducto(x, idioma, dims)).join("")}</div></div></section>` : ""}`;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: migasItems.map(([href, nombre], i) => ({ "@type": "ListItem", position: i + 1, name: nombre, ...(href ? { item: config.url + href } : {}) })),
  };
  return { contenido, jsonld: [breadcrumb], titulo: `${tx(p.nombre, idioma)} · ${p.marca} · Kanán`, descripcion: tx(p.resumen, idioma), activo: "catalogo" };
}

// ---------------- Catálogo ----------------
export function paginaCatalogo(idioma, dims) {
  const chips = [["", tx(ui.todos, idioma)], ...problemas.map((p) => [p.slug, tx(p.menu, idioma)])]
    .map(([v, txt], i) => `<button type="button" class="filtro${i === 0 ? " activo" : ""}" data-filtro-problema="${v}" aria-pressed="${i === 0}">${esc(txt)}</button>`)
    .join("");
  const opciones = [`<option value="">${tx(ui.todosSectores, idioma)}</option>`, ...sectores.map((s) => `<option value="${s.slug}">${esc(tx(s.menu, idioma))}</option>`)].join("");
  const contenido = `
<section class="cabecera-simple">
  <div class="contenedor">
    ${migas([[rutas.inicio[idioma], tx(ui.inicio, idioma)], ["", tx(ui.catalogo, idioma)]], idioma)}
    <h1>${tx(ui.catalogo, idioma)}</h1>
    <p class="lead">${idioma === "es" ? "Equipos de bioseguridad, humedad, agua y aire para productores. Agrega a tu cotización lo que te interese." : "Biosecurity, humidity, water, and air equipment for producers. Add anything you need to your quote."}</p>
  </div>
</section>
<section class="seccion seccion-sin-tope" aria-label="${tx(ui.catalogo, idioma)}">
  <div class="contenedor">
    <div class="filtros" data-filtros>
      <div class="filtros-chips" role="group" aria-label="${tx(ui.filtrarProblema, idioma)}">${chips}</div>
      <label class="filtros-sector"><span class="sr">${tx(ui.filtrarSector, idioma)}</span><select data-filtro-sector>${opciones}</select></label>
      <p class="filtros-cuenta" aria-live="polite"><span data-cuenta>${productos.length}</span> ${tx(ui.resultados, idioma)}</p>
    </div>
    <div class="rejilla-3" data-catalogo>${productos.map((p) => tarjetaProducto(p, idioma, dims)).join("")}</div>
    <div class="vacio" data-vacio hidden><div class="vacio-icono">${ISOTIPO}</div><p>${tx(ui.sinResultados, idioma)}</p><a class="btn btn-borde" href="${enlaceWa(idioma === "es" ? "Hola, busco un equipo que no encontré en el catálogo." : "Hi, I'm looking for equipment I couldn't find in the catalog.")}" target="_blank" rel="noopener">${icono("whatsapp-logo")}<span>${tx(ui.whatsapp, idioma)}</span></a></div>
  </div>
</section>
${bandaFinal(idioma, idioma === "es" ? "¿No sabes qué equipo necesitas?" : "Not sure what you need?", idioma === "es" ? "Pide un diagnóstico y te proponemos el protocolo completo." : "Request an assessment and we'll propose the full protocol.")}`;
  return { contenido, titulo: `${tx(ui.catalogo, idioma)} · Kanán`, descripcion: idioma === "es" ? "Catálogo de equipos de bioseguridad, control de humedad, antisarro y purificación de aire para productores." : "Catalog of biosecurity, humidity control, scale control, and air purification equipment for producers.", activo: "catalogo" };
}
