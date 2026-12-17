// Aviso de privacidad (LFPDPPP vigente desde el 21-mar-2025). Versión base: requiere revisión legal y la razón social completa.
import config from "../site.config.js";
const t = (es, en) => ({ es, en });

export const privacidad = {
  titulo: t("Aviso de privacidad", "Privacy notice"),
  actualizado: t("Última actualización: 17 de diciembre de 2026", "Last updated: December 17, 2026"),
  secciones: [
    [
      t("Quién es responsable de tus datos", "Who is responsible for your data"),
      t(
        `${config.nombre}, con domicilio en ${config.ciudad.es}, es responsable del tratamiento de los datos personales que nos compartes en este sitio, por WhatsApp o por correo. Puedes escribirnos a ${config.correo}.`,
        `${config.nombre}, based in ${config.ciudad.en}, is responsible for the personal data you share with us on this site, on WhatsApp, or by email. You can reach us at ${config.correo}.`,
      ),
    ],
    [
      t("Qué datos recabamos", "What data we collect"),
      t(
        "Nombre, empresa o granja, sector, ubicación, número de WhatsApp, correo y los datos de tu operación que decidas compartir (tamaño, volumen, merma). No pedimos datos sensibles ni financieros.",
        "Your name, company or farm, industry, location, WhatsApp number, email, and any details about your operation you choose to share (size, volume, shrink). We don't ask for sensitive or financial data.",
      ),
    ],
    [
      t("Para qué los usamos", "How we use it"),
      t(
        "Para contestar tu solicitud, preparar tu diagnóstico y tu cotización, darte seguimiento y avisarte cuando toque el mantenimiento de tus equipos. Con tu permiso, también para enviarte información de productos; puedes pedir que dejemos de hacerlo en cualquier momento.",
        "To answer your request, prepare your assessment and quote, follow up, and remind you when your equipment is due for service. With your permission, we may also send product updates; you can ask us to stop at any time.",
      ),
    ],
    [
      t("Con quién los compartimos", "Who we share it with"),
      t(
        "No vendemos tus datos. Solo los compartimos con fabricantes o paqueterías cuando hace falta para cotizar, entregar o dar garantía, y con autoridades cuando la ley lo exige.",
        "We never sell your data. We only share it with manufacturers or carriers when needed to quote, deliver, or honor a warranty, and with authorities when the law requires it.",
      ),
    ],
    [
      t("Lo que guarda tu navegador", "What your browser stores"),
      t(
        "Este sitio guarda en tu navegador la lista de tu cotización para que no se pierda al cambiar de página. No usamos cookies de rastreo ni publicidad.",
        "This site stores your quote list in your browser so it isn't lost when you change pages. We don't use tracking or advertising cookies.",
      ),
    ],
    [
      t("Tus derechos", "Your rights"),
      t(
        `Puedes acceder a tus datos, corregirlos, cancelarlos u oponerte a su uso (derechos ARCO), y revocar tu consentimiento. Escríbenos a ${config.correo} con tu nombre, el derecho que quieres ejercer y un medio para responderte; te contestamos en un máximo de 20 días hábiles.`,
        `You can access, correct, or delete your data, object to its use, and withdraw your consent. Email ${config.correo} with your name, the request, and how to reach you; we'll answer within 20 business days.`,
      ),
    ],
    [
      t("Cambios a este aviso", "Changes to this notice"),
      t("Si cambiamos este aviso lo publicaremos en esta misma página con la nueva fecha.", "If we change this notice, we'll post the update on this page with a new date."),
    ],
  ],
};
