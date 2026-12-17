// Pruebas de interacción: calculadora → diagnóstico prellenado, validación del formulario, cotización y menú móvil.
// Uso: node tools/probar.mjs [base=http://127.0.0.1:4320]
import puppeteer from "puppeteer-core";

const base = process.argv[2] || "http://127.0.0.1:4320";
const nav = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const resultados = [];
const ok = (nombre, cond, detalle = "") => resultados.push(`${cond ? "✔" : "✘"} ${nombre}${detalle ? ` (${detalle})` : ""}`);
const errores = [];

const pag = await nav.newPage();
pag.on("pageerror", (e) => errores.push(e.message));
// Las ventanas de WhatsApp se capturan en vez de abrirse
await pag.evaluateOnNewDocument(() => { window.__abiertas = []; window.open = (u) => { window.__abiertas.push(u); return null; }; });
await pag.setViewport({ width: 1366, height: 900 });

// 1) Calculadora
await pag.goto(base + "/", { waitUntil: "networkidle0" });
const calc = "[data-calculadora]";
await pag.$eval(`${calc} [name=kilos]`, (el) => { el.value = "50000"; el.dispatchEvent(new Event("input", { bubbles: true })); });
await pag.$eval(`${calc} [name=merma]`, (el) => { el.value = "10"; el.dispatchEvent(new Event("input", { bubbles: true })); });
await pag.$eval(`${calc} [name=precio]`, (el) => { el.value = "30"; el.dispatchEvent(new Event("input", { bubbles: true })); });
await new Promise((r) => setTimeout(r, 900)); // la cifra corre con GSAP
const kg = await pag.$eval(`${calc} [data-kg]`, (el) => el.textContent);
const dinero = await pag.$eval(`${calc} [data-dinero]`, (el) => el.textContent);
ok("Calculadora: 50,000 kg × 10 % = 5,000 kg", kg === "5,000 kg", kg);
ok("Calculadora: pérdida $150,000", dinero.replace(/\s/g, "") === "$150,000", dinero);
await Promise.all([pag.waitForNavigation({ waitUntil: "networkidle0" }), pag.click(`${calc} button[type=submit]`)]);
ok("Calculadora lleva al diagnóstico", pag.url().includes("/diagnostico/?"), pag.url());
const prell = await pag.$eval("[data-prellenado]", (el) => !el.hidden && el.textContent);
ok("Diagnóstico muestra el cálculo", Boolean(prell) && prell.includes("150,000"), prell);
const sector = await pag.$eval("[name=sector]", (el) => el.value);
ok("Sector prellenado (postcosecha)", sector === "postcosecha", sector);

// 2) Validación del formulario
await pag.click("[data-enviar]");
const invalidos = await pag.$$eval(".campo.invalido", (els) => els.length);
ok("Validación marca los obligatorios vacíos", invalidos === 3, `${invalidos} campos`);
await pag.type("#f-nombre", "Martha Canul");
await pag.type("#f-ubicacion", "Umán, Yucatán");
await pag.type("#f-whatsapp", "99912");
await pag.click("[data-enviar]");
const errTel = await pag.$eval("#f-whatsapp-error", (el) => !el.hidden && el.textContent);
ok("Teléfono corto rechazado", Boolean(errTel), errTel);
await pag.$eval("#f-whatsapp", (el) => (el.value = ""));
await pag.type("#f-whatsapp", "9991234567");
await pag.type("#f-correo", "martha@granja");
await pag.click("[data-enviar]");
const errCorreo = await pag.$eval("#f-correo-error", (el) => !el.hidden && el.textContent);
ok("Correo mal escrito rechazado", Boolean(errCorreo), errCorreo);
await pag.$eval("#f-correo", (el) => (el.value = "martha@granja.mx"));
await pag.click("[data-enviar]");
const abiertas = await pag.evaluate(() => window.__abiertas);
ok("Envía a WhatsApp con los datos", abiertas.length === 1 && decodeURIComponent(abiertas[0]).includes("Martha Canul") && abiertas[0].startsWith("https://wa.me/525580067469"), decodeURIComponent(abiertas[0] || "").slice(0, 90));
ok("Muestra el estado de enviado", await pag.$eval("[data-listo]", (el) => !el.hidden));

// 3) Cotización
await pag.goto(base + "/productos/", { waitUntil: "networkidle0" });
await pag.evaluate(() => localStorage.clear());
await pag.reload({ waitUntil: "networkidle0" });
await pag.click('[data-agregar="sanipass"]');
await pag.click('[data-agregar="aguatronics"]');
const cuenta = await pag.$eval("[data-coti-cuenta]", (el) => !el.hidden && el.textContent);
ok("Contador de la cabecera = 2", cuenta === "2", cuenta);
await pag.click('[data-filtro-problema="agua-y-sarro"]');
await new Promise((r) => setTimeout(r, 900)); // reacomodo con Flip
const visibles = await pag.$$eval("[data-catalogo] .tarjeta-producto:not(.oculta)", (els) => els.length);
ok("Filtro «Agua y sarro» deja 3 productos", visibles === 3, String(visibles));
await pag.goto(base + "/cotizacion/", { waitUntil: "networkidle0" });
const items = await pag.$$eval(".coti-item:not(.esqueleto)", (els) => els.length);
ok("La cotización lista 2 productos", items === 2, String(items));
await pag.click(".coti-item [data-mas]");
const cant = await pag.$eval(".coti-item [data-cantidad]", (el) => el.value);
ok("El botón + sube la cantidad", cant === "2", cant);
await pag.evaluate(() => (window.__abiertas = []));
await pag.click("[data-coti-envio] button[type=submit]");
const waCoti = await pag.evaluate(() => decodeURIComponent(window.__abiertas[0] || ""));
ok("Envía la cotización por WhatsApp", waCoti.includes("SaniPass × 2") && waCoti.includes("Aguatronics × 1"), waCoti.replace(/\n/g, " | ").slice(0, 120));
await pag.click("[data-coti-vaciar]");
await new Promise((r) => setTimeout(r, 300));
ok("Vaciar muestra el estado vacío", await pag.$eval("[data-coti-vacia]", (el) => !el.hidden));

// 4) Menú móvil
await pag.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await pag.goto(base + "/en/", { waitUntil: "networkidle0" });
await pag.click("[data-hamburguesa]");
await new Promise((r) => setTimeout(r, 900));
const abierto = await pag.evaluate(() => document.body.classList.contains("menu-abierto") && getComputedStyle(document.querySelector("[data-menu-movil]")).visibility === "visible");
ok("El menú móvil abre", abierto);
await pag.screenshot({ path: "revision/menu-movil-en.png" });
await pag.keyboard.press("Escape");
ok("Escape cierra el menú", await pag.evaluate(() => !document.body.classList.contains("menu-abierto")));

// 5) 404
const r404 = await pag.goto(base + "/en/nothing-here/", { waitUntil: "networkidle0" });
ok("404 en inglés", r404.status() === 404 && (await pag.$eval("h1", (el) => el.textContent)).includes("doesn't exist"));

await nav.close();
console.log(resultados.join("\n"));
console.log(errores.length ? `ERRORES JS:\n${errores.join("\n")}` : "Sin errores de JavaScript.");
