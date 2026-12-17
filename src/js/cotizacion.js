// Lista de cotización guardada en el navegador (localStorage), contador de la cabecera y página «Mi cotización».
import { gsap } from "./animaciones.js";

const CLAVE = "kanan-cotizacion";
const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const idioma = () => document.body.dataset.idioma || "es";

export function leer() {
  try { const v = JSON.parse(localStorage.getItem(CLAVE) || "[]"); return Array.isArray(v) ? v.filter((x) => x && x.slug) : []; }
  catch { return []; }
}
function guardar(lista) {
  try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch { /* modo privado: se pierde al cerrar */ }
  pintarCuenta(true);
}
const tiene = (slug) => leer().some((x) => x.slug === slug);

function pintarCuenta(animar = false) {
  const total = leer().reduce((s, x) => s + (Number(x.cantidad) || 1), 0);
  document.querySelectorAll("[data-coti-cuenta]").forEach((el) => {
    el.textContent = String(total);
    el.hidden = total === 0;
    if (animar && total && !sinMovimiento()) gsap.fromTo(el, { scale: 1.6 }, { scale: 1, duration: 0.6, ease: "kanan" });
  });
}

function marcarBoton(boton, agregado) {
  boton.classList.toggle("agregado", agregado);
  const span = boton.querySelector("span");
  if (!boton.dataset.textoOriginal) boton.dataset.textoOriginal = span.textContent;
  span.textContent = agregado ? boton.dataset.textoAgregado : boton.dataset.textoOriginal;
}

export function iniciarCotizacion() {
  pintarCuenta();
  const rutaCoti = document.querySelector(".isla-coti")?.getAttribute("href");
  document.querySelectorAll("[data-agregar]").forEach((boton) => {
    marcarBoton(boton, tiene(boton.dataset.agregar));
    boton.addEventListener("click", () => {
      const slug = boton.dataset.agregar;
      if (tiene(slug)) { if (rutaCoti) location.href = rutaCoti; return; }
      guardar([...leer(), { slug, cantidad: 1 }]);
      document.querySelectorAll(`[data-agregar="${slug}"]`).forEach((b) => marcarBoton(b, true));
    });
  });
  if (document.querySelector("[data-cotizacion]")) paginaCotizacion();
}

function paginaCotizacion() {
  const datos = JSON.parse(document.getElementById("datos-productos").textContent);
  const listaEl = document.querySelector("[data-coti-lista]");
  const vacia = document.querySelector("[data-coti-vacia]");
  const envio = document.querySelector("[data-coti-envio]");
  const tpl = document.getElementById("tpl-coti-item");
  const wa = document.body.dataset.whatsapp;
  const es = idioma() === "es";

  const pintar = (animar = true) => {
    const lista = leer().filter((x) => datos[x.slug]);
    listaEl.setAttribute("aria-busy", "false");
    listaEl.replaceChildren();
    vacia.hidden = lista.length > 0;
    envio.hidden = lista.length === 0;
    listaEl.hidden = lista.length === 0;
    lista.forEach((item) => {
      const d = datos[item.slug];
      const nodo = tpl.content.firstElementChild.cloneNode(true);
      nodo.querySelectorAll("[data-url]").forEach((a) => (a.href = d.url));
      const img = nodo.querySelector("[data-img]"); img.src = d.img; img.alt = d.nombre;
      if (d.modo === "foto") nodo.querySelector(".coti-img").classList.add("es-foto");
      nodo.querySelector("[data-marca]").textContent = d.marca;
      nodo.querySelector("[data-nombre]").textContent = d.nombre;
      const cant = nodo.querySelector("[data-cantidad]");
      cant.value = item.cantidad;
      const fijar = (n) => {
        const v = Math.min(99, Math.max(1, Number(n) || 1));
        guardar(leer().map((x) => (x.slug === item.slug ? { ...x, cantidad: v } : x)));
        cant.value = v; actualizarCorreo();
      };
      nodo.querySelector("[data-menos]").addEventListener("click", () => fijar(Number(cant.value) - 1));
      nodo.querySelector("[data-mas]").addEventListener("click", () => fijar(Number(cant.value) + 1));
      cant.addEventListener("change", () => fijar(cant.value));
      nodo.querySelector("[data-quitar]").addEventListener("click", () => {
        guardar(leer().filter((x) => x.slug !== item.slug));
        if (sinMovimiento()) { pintar(false); return; }
        gsap.to(nodo, { opacity: 0, x: -32, height: 0, paddingTop: 0, paddingBottom: 0, marginTop: -12, duration: 0.45, onComplete: () => pintar(false) });
      });
      listaEl.append(nodo);
    });
    if (animar && lista.length && !sinMovimiento()) gsap.from(listaEl.children, { opacity: 0, y: 20, stagger: 0.07, duration: 0.7, clearProps: "transform,opacity" });
    actualizarCorreo();
  };

  const mensaje = () => {
    const f = new FormData(envio);
    const lineas = leer().filter((x) => datos[x.slug]).map((x) => `• ${datos[x.slug].nombre} × ${x.cantidad}`);
    const partes = [es ? "Hola, quiero cotizar:" : "Hi, I'd like a quote for:", ...lineas];
    if (f.get("nombre")) partes.push("", `${es ? "Nombre" : "Name"}: ${f.get("nombre")}`);
    if (f.get("ubicacion")) partes.push(`${es ? "Ubicación" : "Location"}: ${f.get("ubicacion")}`);
    return partes.join("\n");
  };
  const actualizarCorreo = () => {
    const a = envio.querySelector("[data-coti-correo]");
    const destino = a.getAttribute("href").split("?")[0];
    a.href = `${destino}?subject=${encodeURIComponent(es ? "Cotización Kanán" : "Kanán quote")}&body=${encodeURIComponent(mensaje())}`;
  };
  envio.addEventListener("input", actualizarCorreo);
  envio.addEventListener("submit", (e) => {
    e.preventDefault();
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(mensaje())}`, "_blank", "noopener");
  });
  envio.querySelector("[data-coti-vaciar]").addEventListener("click", () => {
    guardar([]); pintar(false);
    if (!sinMovimiento()) gsap.from(vacia, { opacity: 0, y: 24, duration: 0.7, clearProps: "transform,opacity" });
  });
  pintar();
}
