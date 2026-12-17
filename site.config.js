// Datos del negocio y opciones del sitio. Lo que diga «POR CONFIRMAR» está en LEEME.md como pendiente del cliente.
export default {
  url: "https://kananmx.com.mx", // dominio del brochure
  nombre: "Kanán Soluciones Eficientes",
  nombreCorto: "Kanán",
  whatsapp: "525580067469", // +52 55 8006 7469 (brochure). POR CONFIRMAR que sea el número de ventas con WhatsApp
  telefonoVisible: "+52 55 8006 7469",
  correo: "ventas@kananmx.com.mx",
  ciudad: { es: "Mérida, Yucatán", en: "Mérida, Yucatán, Mexico" },
  // Si se llena, el formulario de diagnóstico envía un POST JSON aquí además de abrir WhatsApp.
  formEndpoint: "",
  opciones: {
    // POR CONFIRMAR con Kanán: ¿el diagnóstico inicial no tiene costo?
    diagnosticoSinCosto: false,
    // POR CONFIRMAR con Kanán: ¿todas las ventas se facturan (CFDI)?
    facturacion: true,
  },
  anio: 2026,
};
