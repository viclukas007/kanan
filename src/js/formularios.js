// Calculadora de merma, formulario de diagnóstico (validación + WhatsApp) y filtros del catálogo.
import { gsap, ScrollTrigger } from "./animaciones.js";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);
const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const es = () => (document.body.dataset.idioma || "es") === "es";
const local = () => (es() ? "es-MX" : "en-US");
const num = (n) => new Intl.NumberFormat(local(), { maximumFractionDigits: 0 }).format(n);
const dinero = (n) => new Intl.NumberFormat(local(), { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n);

// ---------------- Calculadora ----------------
export function iniciarCalculadoras() {
  document.querySelectorAll("[data-calculadora]").forEach((form) => {
    const kgEl = form.querySelector("[data-kg]");
    const dineroEl = form.querySelector("[data-dinero]");
    const puntoEl = form.querySelector("[data-punto]");
    const valores = () => {
      const f = new FormData(form);
      const kilos = Math.max(0, Number(f.get("kilos")) || 0);
      const merma = Math.min(60, Math.max(0, Number(f.get("merma")) || 0));
      const precio = Math.max(0, Number(f.get("precio")) || 0);
      return { operacion: f.get("operacion"), kilos, merma, precio, kg: (kilos * merma) / 100, perdida: (kilos * merma * precio) / 100, punto: kilos * 0.01 * precio };
    };
    // Las cifras corren desde el valor anterior hasta el nuevo.
    const mostrado = { kg: 0, perdida: 0, punto: 0 };
    const escribir = () => {
      kgEl.textContent = `${num(mostrado.kg)} kg`;
      dineroEl.textContent = dinero(mostrado.perdida);
      puntoEl.textContent = dinero(mostrado.punto);
    };
    const pintar = (animar = true) => {
      const v = valores();
      if (!animar || sinMovimiento()) { Object.assign(mostrado, { kg: v.kg, perdida: v.perdida, punto: v.punto }); escribir(); return; }
      gsap.to(mostrado, { kg: v.kg, perdida: v.perdida, punto: v.punto, duration: 0.6, ease: "kanan", overwrite: true, onUpdate: escribir });
    };
    form.addEventListener("input", () => pintar(true));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = valores();
      const q = new URLSearchParams({ operacion: v.operacion, kilos: v.kilos, merma: v.merma, precio: v.precio });
      location.href = `${form.dataset.destino}?${q}`;
    });
    pintar(false);
  });
}

// ---------------- Diagnóstico ----------------
const SECTOR_POR_OPERACION = ["postcosecha", "rastros-y-bodegas", "rastros-y-bodegas", "avicola"];

export function iniciarDiagnostico() {
  const form = document.querySelector("[data-diagnostico]");
  if (!form) return;
  const params = new URLSearchParams(location.search);
  const t = es()
    ? { req: "Este dato es obligatorio.", tel: "Escribe 10 dígitos, sin espacios ni guiones.", correo: "Revisa el formato del correo, por ejemplo nombre@granja.mx." }
    : { req: "This field is required.", tel: "Enter 10 digits with no spaces or dashes.", correo: "Check the email format, for example name@farm.com." };

  // Prellenado desde la calculadora, un sector, un problema o una ficha de producto.
  const sector = params.get("sector") || (params.has("operacion") ? SECTOR_POR_OPERACION[Number(params.get("operacion"))] : "");
  if (sector && form.sector.querySelector(`option[value="${sector}"]`)) form.sector.value = sector;
  const problema = params.get("problema") || (params.has("merma") ? "humedad-y-merma" : "");
  if (problema) form.querySelectorAll('input[name="problemas"]').forEach((c) => { if (c.value === problema) c.checked = true; });
  if (params.get("producto")) form.producto.value = params.get("producto");
  if (params.has("merma")) {
    const kilos = Number(params.get("kilos")) || 0, merma = Number(params.get("merma")) || 0, precio = Number(params.get("precio")) || 0;
    const resumen = es()
      ? `${num(kilos)} kg al mes, ${merma} % de merma, ${dinero(precio)} por kg: pierdes ${dinero((kilos * merma * precio) / 100)} al mes`
      : `${num(kilos)} kg a month, ${merma}% shrink, ${dinero(precio)} per kg: you lose ${dinero((kilos * merma * precio) / 100)} a month`;
    form.calculo.value = resumen;
    const aviso = form.querySelector("[data-prellenado]");
    aviso.querySelector("[data-prellenado-texto]").textContent = resumen;
    aviso.hidden = false;
  }

  const errorDe = (input) => {
    const v = input.value.trim();
    if (input.required && !v) return t.req;
    if (input.name === "whatsapp" && v && !/^\d{10}$/.test(v.replace(/\s|-/g, ""))) return t.tel;
    if (input.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return t.correo;
    return "";
  };
  const validar = (input) => {
    const campo = input.closest("[data-campo]");
    if (!campo) return true;
    const msg = errorDe(input);
    const err = campo.querySelector("[data-error]");
    campo.classList.toggle("invalido", Boolean(msg));
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    err.textContent = msg; err.hidden = !msg;
    return !msg;
  };
  const controles = [...form.querySelectorAll("input:not([type=hidden]):not([type=checkbox]), select, textarea")];
  controles.forEach((c) => {
    c.addEventListener("blur", () => validar(c));
    c.addEventListener("input", () => { if (c.closest(".invalido")) validar(c); });
  });

  const mensaje = () => {
    const f = new FormData(form);
    const sel = form.sector.selectedOptions[0]?.textContent || "";
    const probs = [...form.querySelectorAll('input[name="problemas"]:checked')].map((c) => c.closest("label").textContent.trim());
    const L = es()
      ? ["Hola, quiero un diagnóstico de Kanán.", "Nombre", "Empresa", "Sector", "Quiero resolver", "Tamaño", "Ubicación", "WhatsApp", "Correo", "Producto de interés", "Mi cálculo", "Comentarios"]
      : ["Hi, I'd like a Kanán assessment.", "Name", "Company", "Industry", "I want to solve", "Size", "Location", "WhatsApp", "Email", "Product of interest", "My estimate", "Comments"];
    const pares = [[L[1], f.get("nombre")], [L[2], f.get("empresa")], [L[3], sel], [L[4], probs.join(", ")], [L[5], f.get("tamano")], [L[6], f.get("ubicacion")], [L[7], f.get("whatsapp")], [L[8], f.get("correo")], [L[9], f.get("producto")], [L[10], f.get("calculo")], [L[11], f.get("comentarios")]];
    return [L[0], ...pares.filter(([, v]) => v && String(v).trim()).map(([k, v]) => `${k}: ${String(v).trim()}`)].join("\n");
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const validos = controles.map(validar).every(Boolean);
    const errorGeneral = form.querySelector("[data-form-error]");
    errorGeneral.hidden = validos;
    if (!validos) { form.querySelector(".invalido input, .invalido select, .invalido textarea")?.focus(); return; }
    const boton = form.querySelector("[data-enviar]");
    boton.classList.add("cargando"); boton.disabled = true;
    const url = `https://wa.me/${document.body.dataset.whatsapp}?text=${encodeURIComponent(mensaje())}`;
    window.open(url, "_blank", "noopener"); // se abre en el mismo clic para que el navegador no lo bloquee
    const listo = document.querySelector("[data-listo]");
    listo.querySelector("[data-listo-wa]").href = url;
    const endpoint = form.dataset.endpoint;
    const terminar = (fallo) => {
      listo.querySelector("[data-listo-fallo]").hidden = !fallo;
      form.hidden = true; listo.hidden = false; listo.focus();
    };
    if (!endpoint) { terminar(false); return; }
    const datos = Object.fromEntries(new FormData(form));
    datos.problemas = [...form.querySelectorAll('input[name="problemas"]:checked')].map((c) => c.value);
    fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos), keepalive: true })
      .then((r) => terminar(!r.ok)).catch(() => terminar(true));
  });
}

// ---------------- Catálogo ----------------
export function iniciarCatalogo() {
  const zona = document.querySelector("[data-filtros]");
  if (!zona) return;
  const chips = zona.querySelectorAll("[data-filtro-problema]");
  const select = zona.querySelector("[data-filtro-sector]");
  const tarjetas = document.querySelectorAll("[data-catalogo] .tarjeta-producto");
  const cuenta = zona.querySelector("[data-cuenta]");
  const vacio = document.querySelector("[data-vacio]");
  const params = new URLSearchParams(location.search);
  let problema = params.get("problema") || "";
  if (params.get("sector")) select.value = params.get("sector");
  const aplicar = (animar = true) => {
    const sector = select.value;
    let n = 0;
    // Al filtrar, las tarjetas pendientes de aparecer se muestran ya y Flip anima el reacomodo.
    if (animar) tarjetas.forEach((t) => { if (!t.classList.contains("visible")) { t.classList.add("visible"); gsap.set(t, { clearProps: "opacity,transform,filter" }); } });
    const estado = animar && !sinMovimiento() ? Flip.getState(tarjetas) : null;
    tarjetas.forEach((t) => {
      const ok = (!problema || t.dataset.problemas.split(" ").includes(problema)) && (!sector || t.dataset.sectores.split(" ").includes(sector));
      t.classList.toggle("oculta", !ok);
      if (ok) n++;
    });
    if (estado) {
      Flip.from(estado, {
        duration: 0.7, ease: "kanan", scale: true, nested: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.6, clearProps: "transform,opacity" }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    }
    chips.forEach((c) => { const activo = c.dataset.filtroProblema === problema; c.classList.toggle("activo", activo); c.setAttribute("aria-pressed", String(activo)); });
    cuenta.textContent = String(n);
    vacio.hidden = n > 0;
    const q = new URLSearchParams();
    if (problema) q.set("problema", problema);
    if (sector) q.set("sector", sector);
    history.replaceState(null, "", q.toString() ? `?${q}` : location.pathname);
  };
  chips.forEach((c) => c.addEventListener("click", () => { problema = c.dataset.filtroProblema; aplicar(); }));
  select.addEventListener("change", () => aplicar());
  aplicar(false); // al cargar, las tarjetas aparecen con el scroll como en el resto del sitio
}
