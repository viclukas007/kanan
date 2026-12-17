// Páginas de acción: diagnóstico, cotización, aviso de privacidad y 404.
import config from "../site.config.js";
import { ui } from "../contenido/textos.js";
import { problemas, sectores } from "../contenido/temas.js";
import { productos } from "../contenido/productos.js";
import { privacidad } from "../contenido/legal.js";
import { esc, tx, icono, rutas, foto, enlaceWa, ISOTIPO } from "./base.js";
import { migas } from "./componentes.js";

const campo = (etiqueta, control, { ayuda = "", id, obligatorio = false } = {}) => `<div class="campo" data-campo>
  <label for="${id}">${esc(etiqueta)}${obligatorio ? ' <span class="req" aria-hidden="true">*</span>' : ""}</label>
  ${control}
  ${ayuda ? `<p class="ayuda" id="${id}-ayuda">${esc(ayuda)}</p>` : ""}
  <p class="error" id="${id}-error" data-error hidden></p>
</div>`;

// ---------------- Diagnóstico ----------------
export function paginaDiagnostico(idioma, dims) {
  const f = ui.form;
  const op = (v, txt) => `<option value="${v}">${esc(txt)}</option>`;
  const opcionesSector = [`<option value="" disabled selected>${tx(f.elige, idioma)}</option>`, ...sectores.map((s) => op(s.slug, tx(s.menu, idioma))), op("otro", tx(f.otro, idioma))].join("");
  const checks = problemas.map((p) => `<label class="check"><input type="checkbox" name="problemas" value="${p.slug}"><span>${icono(p.icono)}${esc(tx(p.menu, idioma))}</span></label>`).join("");
  const recibes = idioma === "es"
    ? ["Una llamada o visita para entender tu operación", "Lectura de humedad, accesos y agua", "Un protocolo por escrito con equipos y costos", ...(config.opciones.diagnosticoSinCosto ? ["Sin costo"] : [])]
    : ["A call or visit to understand your operation", "Humidity, entrance, and water readings", "A written protocol with equipment and costs", ...(config.opciones.diagnosticoSinCosto ? ["Free of charge"] : [])];
  const contenido = `
<section class="cabecera-simple">
  <div class="contenedor">
    ${migas([[rutas.inicio[idioma], tx(ui.inicio, idioma)], ["", tx(ui.diagnostico, idioma)]], idioma)}
    <h1>${idioma === "es" ? "Solicita tu diagnóstico" : "Request your assessment"}</h1>
    <p class="lead">${idioma === "es" ? "Cuéntanos de tu operación. Al enviar se abre WhatsApp con tus datos para que un asesor te conteste." : "Tell us about your operation. When you submit, WhatsApp opens with your details so an advisor can reply."}</p>
  </div>
</section>
<section class="seccion seccion-sin-tope">
  <div class="contenedor rejilla-diagnostico">
    <form class="formulario tarjeta-form" data-diagnostico novalidate data-endpoint="${esc(config.formEndpoint)}">
      <p class="prellenado" data-prellenado hidden>${icono("calculator")}<span>${tx(f.prellenado, idioma)}: <b data-prellenado-texto></b></span></p>
      <div class="form-rejilla">
        ${campo(tx(f.nombre, idioma), `<input id="f-nombre" name="nombre" type="text" autocomplete="name" required aria-describedby="f-nombre-error">`, { id: "f-nombre", obligatorio: true })}
        ${campo(tx(f.empresa, idioma), `<input id="f-empresa" name="empresa" type="text" autocomplete="organization">`, { id: "f-empresa" })}
        ${campo(tx(f.sector, idioma), `<select id="f-sector" name="sector" required aria-describedby="f-sector-error">${opcionesSector}</select>`, { id: "f-sector", obligatorio: true })}
        ${campo(tx(f.ubicacion, idioma), `<input id="f-ubicacion" name="ubicacion" type="text" autocomplete="address-level2" required aria-describedby="f-ubicacion-error">`, { id: "f-ubicacion", obligatorio: true })}
      </div>
      <fieldset class="campo checks"><legend>${tx(f.problemas, idioma)}</legend><div class="checks-rejilla">${checks}</div></fieldset>
      ${campo(tx(f.tamano, idioma), `<input id="f-tamano" name="tamano" type="text" aria-describedby="f-tamano-ayuda">`, { id: "f-tamano", ayuda: tx(f.tamanoAyuda, idioma) })}
      <div class="form-rejilla">
        ${campo(tx(f.whatsapp, idioma), `<input id="f-whatsapp" name="whatsapp" type="tel" inputmode="numeric" autocomplete="tel-national" required pattern="[0-9]{10}" maxlength="10" aria-describedby="f-whatsapp-ayuda f-whatsapp-error">`, { id: "f-whatsapp", ayuda: tx(f.whatsappAyuda, idioma), obligatorio: true })}
        ${campo(tx(f.correo, idioma), `<input id="f-correo" name="correo" type="email" autocomplete="email" aria-describedby="f-correo-error">`, { id: "f-correo" })}
      </div>
      ${campo(tx(f.comentarios, idioma), `<textarea id="f-comentarios" name="comentarios" rows="4"></textarea>`, { id: "f-comentarios" })}
      <input type="hidden" name="producto"><input type="hidden" name="calculo">
      <p class="form-error" data-form-error role="alert" hidden>${tx(f.revisa, idioma)}</p>
      <button type="submit" class="btn btn-primario btn-lg btn-bloque" data-enviar><span class="btn-texto">${icono("whatsapp-logo")}${tx(f.enviar, idioma)}</span><span class="btn-cargando" aria-hidden="true">${tx(f.enviando, idioma)}</span></button>
      <p class="aviso-legal">${idioma === "es" ? "Usamos tus datos solo para atender tu solicitud." : "We only use your details to handle your request."} <a href="${rutas.privacidad[idioma]}">${tx(ui.privacidad, idioma)}</a></p>
    </form>
    <div class="listo tarjeta-form" data-listo hidden tabindex="-1">
      <span class="listo-icono">${icono("check-circle")}</span>
      <h2 class="h3">${tx(f.listoTitulo, idioma)}</h2>
      <p>${tx(f.listoTexto, idioma)}</p>
      <a class="btn btn-primario btn-lg" data-listo-wa href="${enlaceWa("")}" target="_blank" rel="noopener">${icono("whatsapp-logo")}<span>${tx(f.abrirOtraVez, idioma)}</span></a>
      <p class="aviso" data-listo-fallo hidden>${tx(f.falloEnvio, idioma)}</p>
    </div>
    <aside class="diagnostico-lado">
      <div class="diag-foto">${foto("productor-tableta", idioma === "es" ? "Productor revisando su huerto con tableta y teléfono" : "Grower checking his orchard with a tablet and phone", { sizes: "(min-width: 1024px) 420px, 100vw" }, dims)}</div>
      <h2 class="h3">${idioma === "es" ? "Qué recibes" : "What you get"}</h2>
      <ul class="palomitas">${recibes.map((r) => `<li>${icono("check")}<span>${esc(r)}</span></li>`).join("")}</ul>
      <p class="contacto-directo">${idioma === "es" ? "¿Prefieres hablar directo?" : "Rather talk to someone?"} <a href="${enlaceWa(idioma === "es" ? "Hola, quiero un diagnóstico." : "Hi, I'd like an assessment.")}" target="_blank" rel="noopener">${esc(config.telefonoVisible)}</a> · <a href="mailto:${config.correo}">${esc(config.correo)}</a></p>
    </aside>
  </div>
</section>`;
  return { contenido, titulo: `${tx(ui.diagnostico, idioma)} · Kanán`, descripcion: idioma === "es" ? "Cuéntanos de tu granja, empacadora o bodega y recibe un protocolo de bioseguridad y humedad." : "Tell us about your farm, packing house, or warehouse and get a biosecurity and humidity protocol.", activo: "diagnostico" };
}

// ---------------- Cotización ----------------
export function paginaCotizacion(idioma, dims) {
  const c = ui.coti;
  const datos = Object.fromEntries(productos.map((p) => [p.slug, {
    nombre: tx(p.nombre, idioma), marca: p.marca, url: rutas.producto(p)[idioma],
    img: dims.productos[p.imagen] ? `/img/productos/${p.imagen}.webp` : `/img/fotos/${p.imagen}-640.webp`, modo: p.imagenModo,
  }]));
  const esqueleto = Array.from({ length: 2 }, () => `<div class="coti-item esqueleto" aria-hidden="true"><span class="esq esq-img"></span><span class="esq esq-linea"></span><span class="esq esq-corta"></span></div>`).join("");
  const contenido = `
<section class="cabecera-simple">
  <div class="contenedor">
    ${migas([[rutas.inicio[idioma], tx(ui.inicio, idioma)], ["", tx(ui.cotizacion, idioma)]], idioma)}
    <h1>${tx(c.titulo, idioma)}</h1>
    <p class="lead">${tx(c.lead, idioma)}</p>
  </div>
</section>
<section class="seccion seccion-sin-tope">
  <div class="contenedor rejilla-cotizacion" data-cotizacion>
    <div class="coti-lista" data-coti-lista aria-live="polite" aria-busy="true"><p class="sr">${tx(c.cargando, idioma)}</p>${esqueleto}</div>
    <div class="vacio" data-coti-vacia hidden>
      <div class="vacio-icono">${ISOTIPO}</div>
      <h2 class="h3">${tx(c.vacia, idioma)}</h2>
      <p>${tx(c.vaciaTexto, idioma)}</p>
      <div class="botones botones-centro"><a class="btn btn-primario" href="${rutas.catalogo[idioma]}">${icono("list")}<span>${tx(ui.catalogo, idioma)}</span></a><a class="btn btn-borde" href="${rutas.diagnostico[idioma]}">${icono("clipboard-text")}<span>${tx(ui.diagnostico, idioma)}</span></a></div>
    </div>
    <form class="tarjeta-form coti-envio" data-coti-envio hidden novalidate>
      <div class="campo"><label for="c-nombre">${tx(c.nombre, idioma)}</label><input id="c-nombre" name="nombre" type="text" autocomplete="name"></div>
      <div class="campo"><label for="c-ubicacion">${tx(c.ubicacion, idioma)}</label><input id="c-ubicacion" name="ubicacion" type="text" autocomplete="address-level2"></div>
      <button type="submit" class="btn btn-primario btn-lg btn-bloque">${icono("whatsapp-logo")}<span>${tx(c.enviarWa, idioma)}</span></button>
      <a class="btn btn-borde btn-bloque" data-coti-correo href="mailto:${config.correo}">${icono("envelope")}<span>${tx(c.enviarCorreo, idioma)}</span></a>
      <button type="button" class="btn btn-texto" data-coti-vaciar>${icono("trash")}<span>${tx(c.vaciar, idioma)}</span></button>
    </form>
  </div>
  <template id="tpl-coti-item">
    <article class="coti-item">
      <a class="coti-img" data-url><img alt="" data-img width="96" height="96"></a>
      <div class="coti-texto"><p class="tp-marca" data-marca></p><h2 class="h4"><a data-url data-nombre></a></h2></div>
      <div class="cantidad" role="group"><button type="button" data-menos aria-label="−1">${icono("minus")}</button><input type="number" min="1" max="99" inputmode="numeric" data-cantidad aria-label="${tx(c.cantidad, idioma)}"><button type="button" data-mas aria-label="+1">${icono("plus")}</button></div>
      <button type="button" class="btn-icono" data-quitar aria-label="${tx(c.quitar, idioma)}">${icono("x")}</button>
    </article>
  </template>
  <script type="application/json" id="datos-productos">${JSON.stringify(datos).replace(/</g, "\\u003c")}</script>
</section>`;
  return { contenido, titulo: `${tx(ui.cotizacion, idioma)} · Kanán`, descripcion: tx(c.lead, idioma), activo: "cotizacion", sinIndice: true };
}

// ---------------- Aviso de privacidad ----------------
export function paginaPrivacidad(idioma) {
  const contenido = `
<section class="cabecera-simple">
  <div class="contenedor contenedor-angosto">
    ${migas([[rutas.inicio[idioma], tx(ui.inicio, idioma)], ["", tx(privacidad.titulo, idioma)]], idioma)}
    <h1>${tx(privacidad.titulo, idioma)}</h1>
    <p class="fuente-chica">${tx(privacidad.actualizado, idioma)}</p>
  </div>
</section>
<section class="seccion seccion-sin-tope">
  <article class="contenedor contenedor-angosto prosa">
    ${privacidad.secciones.map(([h, p]) => `<h2 class="h3">${esc(tx(h, idioma))}</h2><p>${esc(tx(p, idioma))}</p>`).join("")}
  </article>
</section>`;
  return { contenido, titulo: `${tx(privacidad.titulo, idioma)} · Kanán`, descripcion: tx(privacidad.secciones[0][1], idioma) };
}

// ---------------- 404 ----------------
export function pagina404(idioma) {
  const e = ui.error404;
  const contenido = `
<section class="error-404">
  <div class="contenedor">
    <div class="vacio-icono grande">${ISOTIPO}</div>
    <p class="ceja">404</p>
    <h1>${tx(e.titulo, idioma)}</h1>
    <p class="lead">${tx(e.texto, idioma)}</p>
    <div class="botones botones-centro">
      <a class="btn btn-primario btn-lg" href="${rutas.inicio[idioma]}">${icono("arrow-right")}<span>${tx(e.volver, idioma)}</span></a>
      <a class="btn btn-borde btn-lg" href="${rutas.catalogo[idioma]}">${icono("list")}<span>${tx(ui.catalogo, idioma)}</span></a>
    </div>
  </div>
</section>`;
  return { contenido, titulo: `404 · Kanán`, descripcion: tx(e.texto, idioma), sinIndice: true };
}
