// Punto de entrada: esbuild lo empaqueta en /assets/sitio.js (IIFE, sin módulos).
import { iniciarAnimaciones } from "./animaciones.js";
import { iniciarNav } from "./nav.js";
import { iniciarNiebla, iniciarGaleria } from "./efectos.js";
import { iniciarCotizacion } from "./cotizacion.js";
import { iniciarCalculadoras, iniciarDiagnostico, iniciarCatalogo } from "./formularios.js";

const arrancar = () => {
  iniciarNav();
  iniciarCotizacion();
  iniciarCalculadoras();
  iniciarDiagnostico();
  iniciarCatalogo();
  iniciarGaleria();
  iniciarNiebla();
  iniciarAnimaciones();
};
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
else arrancar();
