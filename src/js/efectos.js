// Niebla del encabezado (canvas) y galería de la ficha (cambio de imagen con GSAP).
import { gsap } from "./animaciones.js";

const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Niebla: manchas suaves que se mueven despacio sobre la foto del encabezado.
export function iniciarNiebla() {
  const canvas = document.querySelector("[data-niebla]");
  if (!canvas || sinMovimiento()) return;
  const ctx = canvas.getContext("2d");
  let ancho = 0, alto = 0, activo = false;
  const manchas = Array.from({ length: 11 }, (_, i) => ({
    x: Math.random(), y: 0.35 + Math.random() * 0.75, r: 0.22 + Math.random() * 0.28,
    vx: (0.00004 + Math.random() * 0.00008) * (i % 2 ? 1 : -1), a: 0.06 + Math.random() * 0.08,
  }));
  const medir = () => { ancho = canvas.width = canvas.offsetWidth; alto = canvas.height = canvas.offsetHeight; };
  const dibujar = () => {
    ctx.clearRect(0, 0, ancho, alto);
    const base = Math.max(ancho, alto);
    for (const m of manchas) {
      m.x += m.vx; if (m.x > 1.3) m.x = -0.3; if (m.x < -0.3) m.x = 1.3;
      const cx = m.x * ancho, cy = m.y * alto, r = m.r * base;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(233, 227, 214, ${m.a})`);
      g.addColorStop(1, "rgba(233, 227, 214, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
  };
  medir();
  window.addEventListener("resize", medir);
  // El reloj de GSAP dibuja la niebla solo mientras se ve el encabezado.
  const encender = (si) => { if (si && !activo) gsap.ticker.add(dibujar); if (!si && activo) gsap.ticker.remove(dibujar); activo = si; };
  new IntersectionObserver(([e]) => encender(e.isIntersecting && !document.hidden)).observe(canvas);
  document.addEventListener("visibilitychange", () => encender(!document.hidden && canvas.getBoundingClientRect().bottom > 0));
  gsap.fromTo(canvas, { opacity: 0 }, { opacity: 0.6, duration: 2.4, delay: 0.4 });
}

// Galería de la ficha: miniaturas que cambian la imagen grande con un fundido.
export function iniciarGaleria() {
  document.querySelectorAll("[data-galeria]").forEach((g) => {
    const items = g.querySelectorAll("[data-galeria-item]");
    const minis = g.querySelectorAll("[data-galeria-mini]");
    minis.forEach((b) => b.addEventListener("click", () => {
      const n = Number(b.dataset.galeriaMini);
      items.forEach((it, i) => { it.hidden = i !== n; it.classList.toggle("activa", i === n); });
      minis.forEach((m, i) => { m.classList.toggle("activa", i === n); m.setAttribute("aria-pressed", String(i === n)); });
      if (!sinMovimiento()) gsap.fromTo(items[n].querySelector("img"), { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.7, clearProps: "transform,opacity" });
    }));
  });
}
