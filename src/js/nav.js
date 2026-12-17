// Isla de navegación: submenú de sectores y menú móvil con hamburguesa.
export function iniciarNav() {
  const desplegables = document.querySelectorAll("[data-desplegable]");
  const cerrarDesplegables = (excepto) => desplegables.forEach((b) => b !== excepto && b.setAttribute("aria-expanded", "false"));
  desplegables.forEach((boton) => {
    boton.addEventListener("click", (e) => {
      e.stopPropagation();
      const abierto = boton.getAttribute("aria-expanded") === "true";
      cerrarDesplegables(boton);
      boton.setAttribute("aria-expanded", String(!abierto));
    });
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".desplegable")) cerrarDesplegables(); });

  const hamburguesa = document.querySelector("[data-hamburguesa]");
  const menu = document.querySelector("[data-menu-movil]");
  if (!hamburguesa || !menu) return;
  const enlaces = () => menu.querySelectorAll("a");
  const fijarInerte = (abierto) => {
    menu.setAttribute("aria-hidden", String(!abierto));
    if (abierto) menu.removeAttribute("inert"); else menu.setAttribute("inert", "");
  };
  fijarInerte(false);
  const alternar = (abrir) => {
    document.body.classList.toggle("menu-abierto", abrir);
    document.documentElement.style.overflow = abrir ? "hidden" : "";
    hamburguesa.setAttribute("aria-expanded", String(abrir));
    fijarInerte(abrir);
    if (abrir) setTimeout(() => enlaces()[0]?.focus(), 300);
  };
  hamburguesa.addEventListener("click", () => alternar(!document.body.classList.contains("menu-abierto")));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) alternar(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (document.body.classList.contains("menu-abierto")) { alternar(false); hamburguesa.focus(); }
    cerrarDesplegables();
  });
  window.matchMedia("(min-width: 1180px)").addEventListener("change", (m) => { if (m.matches) alternar(false); });
}
