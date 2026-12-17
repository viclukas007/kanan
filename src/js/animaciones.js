// Animación del sitio con GSAP 3.15: entrada de cada página, apariciones al hacer scroll, lema palabra por palabra,
// cifras que cuentan, paralaje de fotos y la isla que se esconde al bajar. Todo usa la curva de la marca.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
CustomEase.create("kanan", "0.32,0.72,0,1");
gsap.defaults({ ease: "kanan", duration: 0.9 });

export { gsap, ScrollTrigger };

// Lo que entra al cargar dentro de la primera sección (el CSS lo oculta mientras tanto).
const INTRO = ".migas, .ceja, h1, .lead, .cf-lead, .heroe-sub, .heroe-prueba, .botones, .heroe-calc, .ficha-galeria, .destacados, .ficha-info > .tp-marca, .ficha-info > .btn-texto, .vacio-icono, .fuente-chica";

export function iniciarAnimaciones() {
  document.documentElement.classList.add("gsap-listo");
  const mm = gsap.matchMedia();
  mm.add({ movimiento: "(prefers-reduced-motion: no-preference)", reducido: "(prefers-reduced-motion: reduce)" }, (ctx) => {
    if (ctx.conditions.reducido) { mostrarTodo(); return; }
    isla();
    entrada();
    revelados();
    encabezadosDeSeccion();
    lema();
    pasos();
    cifras();
    paralaje();
    bandaFinal();
  });
  // Las fuentes y las imágenes cambian alturas: recalcula los disparadores cuando terminen de cargar.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener("load", () => ScrollTrigger.refresh());
}

function mostrarTodo() {
  document.querySelectorAll(".revelar").forEach((el) => el.classList.add("visible"));
  document.querySelectorAll(".palabra").forEach((el) => el.classList.add("encendida"));
}

// ---------------- isla: entra desde arriba y se esconde al bajar ----------------
function isla() {
  const isla = document.querySelector("[data-isla]");
  if (!isla) return;
  gsap.set(isla, { xPercent: -50, x: 0 });
  gsap.from(isla, { yPercent: -160, opacity: 0, duration: 1.1, delay: 0.05 });
  const mostrar = (si) => gsap.to(isla, { yPercent: si ? 0 : -180, duration: 0.6, overwrite: "auto" });
  ScrollTrigger.create({
    start: 200,
    end: "max",
    onUpdate(self) {
      const ocupada = document.body.classList.contains("menu-abierto") || isla.querySelector('[aria-expanded="true"]') || isla.contains(document.activeElement);
      mostrar(ocupada || self.direction === -1);
    },
    onLeaveBack: () => mostrar(true),
  });
  isla.addEventListener("focusin", () => mostrar(true));
}

// ---------------- entrada de la primera sección ----------------
function entrada() {
  const primera = document.querySelector("main > section:first-child");
  if (!primera) return;
  const tl = gsap.timeline({ delay: 0.15 });
  const fondo = primera.querySelector(".heroe-fondo img, .cf-fondo img");
  if (fondo) tl.fromTo(fondo, { scale: 1.28 }, { scale: 1.12, duration: 2.4 }, 0);
  const piezas = gsap.utils.toArray(primera.querySelectorAll(INTRO)).filter((el) => !el.parentElement.closest(INTRO));
  piezas.forEach((el, i) => {
    const t = Math.min(0.1 + i * 0.09, 0.8);
    if (el.tagName === "H1") {
      gsap.set(el, { opacity: 1 });
      const lineas = el.querySelectorAll(".linea-int");
      if (lineas.length) tl.from(lineas, { yPercent: 115, duration: 1.2, stagger: 0.12 }, t);
      else {
        const s = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "sl" });
        tl.from(s.lines, { yPercent: 115, duration: 1.2, stagger: 0.1 }, t);
      }
    } else if (el.matches(".heroe-calc")) {
      tl.fromTo(el, { opacity: 0, y: 56, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 1.2, clearProps: "transform" }, 0.35);
      tl.from(el.querySelectorAll(".campo, .calc-resultado, .calc-punto, .btn"), { opacity: 0, y: 12, stagger: 0.05, duration: 0.7 }, 0.6);
    } else if (el.matches(".destacados")) {
      tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.01 }, t);
      tl.from(el.children, { opacity: 0, y: 20, stagger: 0.08, duration: 0.8 }, t);
    } else {
      tl.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, clearProps: "transform" }, t);
    }
  });
}

// ---------------- apariciones al hacer scroll ----------------
function revelados() {
  ScrollTrigger.batch(".revelar:not(.visible)", {
    start: "top 88%",
    once: true,
    onEnter: (lote) => gsap.to(lote, {
      opacity: 1, y: 0, filter: "blur(0px)", duration: 1, stagger: 0.09, overwrite: true,
      onComplete: () => lote.forEach((el) => { el.classList.add("visible"); gsap.set(el, { clearProps: "opacity,transform,filter" }); }),
    }),
  });
}

// Encabezados de sección: el título sube línea por línea y el texto lo sigue.
function encabezadosDeSeccion() {
  document.querySelectorAll(".encabezado.revelar").forEach((cab) => {
    cab.classList.remove("revelar");
    const h2 = cab.querySelector("h2");
    const resto = [...cab.children].filter((el) => el !== h2);
    const s = SplitText.create(h2, { type: "lines", mask: "lines", linesClass: "sl" });
    gsap.timeline({ scrollTrigger: { trigger: cab, start: "top 85%", once: true } })
      .from(s.lines, { yPercent: 115, duration: 1.1, stagger: 0.1 })
      .from(resto, { opacity: 0, y: 20, duration: 0.8, stagger: 0.08 }, 0.25);
  });
}

// ---------------- lema: cada palabra se enciende al cruzar la línea de lectura ----------------
function lema() {
  const texto = document.querySelector("[data-lema]");
  if (!texto) return;
  texto.querySelectorAll(".linea").forEach((linea) => {
    linea.innerHTML = linea.textContent.trim().split(/\s+/).map((p) => `<span class="palabra">${p}</span>`).join(" ");
  });
  const palabras = texto.querySelectorAll(".palabra");
  const ultima = texto.querySelector(".linea:last-child");
  gsap.to(palabras, {
    color: (i, el) => (ultima.contains(el) ? "#656924" : "#152117"),
    ease: "kanan",
    stagger: 0.5,
    scrollTrigger: { trigger: texto, start: "top 78%", end: "bottom 42%", scrub: 0.6 },
  });
  const semillas = document.querySelector(".lema-semillas");
  if (semillas) gsap.fromTo(semillas, { rotate: -14, yPercent: 18 }, { rotate: 8, yPercent: -18, ease: "none", scrollTrigger: { trigger: ".lema", start: "top bottom", end: "bottom top", scrub: true } });
}

// ---------------- pasos: la línea se dibuja y el contenido entra ----------------
function pasos() {
  const lista = document.querySelector(".pasos");
  if (!lista) return;
  gsap.from(lista.querySelectorAll(".paso-linea"), { scaleX: 0, duration: 1.4, stagger: 0.15, scrollTrigger: { trigger: lista, start: "top 85%", once: true } });
}

// ---------------- cifras que cuentan ----------------
function cifras() {
  const formato = new Intl.NumberFormat(document.documentElement.lang || "es-MX");
  document.querySelectorAll(".dato-cifra, .destacados dt").forEach((el) => {
    const m = el.textContent.trim().match(/^(\d[\d,]*)(\s?[^\d–-].*)?$/);
    if (!m) return;
    const final = Number(m[1].replace(/,/g, ""));
    if (!final) return;
    const sufijo = m[2] || "";
    const obj = { v: 0 };
    gsap.to(obj, {
      v: final, duration: 1.6, ease: "kanan",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => { el.textContent = formato.format(Math.round(obj.v)) + sufijo; },
    });
  });
}

// ---------------- paralaje de fotos ----------------
function paralaje() {
  const mover = (img, contenedor, rango) => gsap.fromTo(img, { yPercent: -rango, scale: 1.12 }, {
    yPercent: rango, scale: 1.12, ease: "none",
    scrollTrigger: { trigger: contenedor, start: "top bottom", end: "bottom top", scrub: true },
  });
  document.querySelectorAll(".heroe, .cabecera-foto").forEach((s) => {
    const img = s.querySelector(".heroe-fondo img, .cf-fondo img");
    if (img) gsap.to(img, { yPercent: 10, ease: "none", scrollTrigger: { trigger: s, start: "top top", end: "bottom top", scrub: true } });
    const contenido = s.querySelector(".heroe-rejilla, .cf-contenido");
    if (contenido) gsap.to(contenido, { yPercent: -8, opacity: 0.35, ease: "none", scrollTrigger: { trigger: s, start: "center center", end: "bottom top", scrub: true } });
  });
  document.querySelectorAll(".tarjeta-sector").forEach((t) => mover(t.querySelector("img"), t, 5));
  document.querySelectorAll(".diag-foto").forEach((d) => mover(d.querySelector("img"), d, 5));
}

// ---------------- banda final ----------------
function bandaFinal() {
  document.querySelectorAll("[data-banda]").forEach((b) => {
    const h2 = b.querySelector("h2");
    const lineas = h2.querySelectorAll(".linea-int");
    const objetivo = lineas.length ? lineas : SplitText.create(h2, { type: "lines", mask: "lines", linesClass: "sl" }).lines;
    gsap.timeline({ scrollTrigger: { trigger: b, start: "top 80%", once: true } })
      .from(objetivo, { yPercent: 115, duration: 1.2, stagger: 0.12 })
      .from(b.querySelectorAll(".lead, .btn"), { opacity: 0, y: 24, stagger: 0.08, duration: 0.8 }, 0.35);
    const deco = b.parentElement.querySelector(".semillas-deco");
    if (deco) gsap.fromTo(deco, { rotate: -10, yPercent: 20 }, { rotate: 10, yPercent: -10, ease: "none", scrollTrigger: { trigger: b.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });
}
