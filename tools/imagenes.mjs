// Prepara las imágenes del sitio en public/img: fotos en WebP a 3 anchos y productos en WebP con transparencia.
// Uso: node tools/imagenes.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const raiz = path.resolve(import.meta.dirname, "..");
const marca = path.resolve(raiz, "../marca");
const salida = path.join(raiz, "public/img");
fs.mkdirSync(path.join(salida, "fotos"), { recursive: true });
fs.mkdirSync(path.join(salida, "productos"), { recursive: true });

// Fotos de ambiente: stock sin IA (Freepik vía Magnifik) y fotos del manual de marca.
const fotos = {
  "avicola": "stock/avicola.jpg",
  "porcicola": "stock/porcicola.jpg",
  "invernadero-cajas": "stock/bodega-cajas.jpg",
  "productor-celular": "stock/productor-celular.jpg",
  "productor-tableta": "stock/productor-tablet.jpg",
  "nebulizacion": "stock/nebulizacion.jpg",
  "silos": "stock/silos.jpg",
  "limones-huerto": "stock/limones-huerto.jpg", // limón persa en cajas (henrique_ferrera, Freepik); reemplaza a los tomates
  "establo": "stock/establo.jpg",
  "vacas": "fotos/branding-p08-1.jpg",
  "campo-movido": "fotos/branding-p10-1.jpg",
  "arbol-viento": "fotos/branding-p11-1.jpg",
  "vinedo": "fotos/branding-p14-1.jpg",
  "aguacates": "fotos/brochure-p03-1.jpg",
  "camara-clensair": "aguair/clensair-p02-1.jpg",
};
const anchos = [640, 1280, 1920];

for (const [nombre, rel] of Object.entries(fotos)) {
  const origen = path.join(marca, rel);
  const meta = await sharp(origen).metadata();
  for (const w of anchos) {
    if (w > meta.width && w !== anchos[0]) continue;
    await sharp(origen).rotate().resize({ width: Math.min(w, meta.width) }).webp({ quality: 72, effort: 5 })
      .toFile(path.join(salida, "fotos", `${nombre}-${w}.webp`));
  }
  console.log("foto", nombre, `${meta.width}×${meta.height}`);
}

// Productos. Cada función devuelve un sharp listo para exportar.
const P = (rel) => path.join(marca, rel);
const productos = {
  "vulcan-3000": () => sharp(P("recortes/vulcan-3000.png")),
  "vulcan-s100": () => sharp(P("recortes/vulcan-s100.png")),
  "vulcan-xpro2": () => sharp(P("recortes/vulcan-xpro2.png")),
  "aguair-arco": () => sharp(path.join(raiz, "../src/assets/productos/aguair-arco.jpg")),
  "aguair-sanipass": () => sharp(path.join(raiz, "../src/assets/productos/aguair-sanipass.jpg")),
  "aguair-clensair": () => sharp(P("aguair/clensair-p01-9.jpg")),
  "aguair-clensair-corte": () => sharp(P("aguair/clensair-p02-2.jpg")),
  "siwa-max": () => sharp(path.join(raiz, "../src/assets/productos/plasma-max.png")),
  "siwa-maxplus": () => sharp(path.join(raiz, "../src/assets/productos/plasma-maxplus.png")),
  // Aguatronics: el banner trae dos equipos y un sello; se recorta el equipo de la izquierda.
  "aguair-aguatronics": async () => {
    const buf = await sharp(P("recortes/aguair-aguatronics.png")).extract({ left: 0, top: 0, width: 400, height: 401 }).png().toBuffer();
    return sharp(buf).trim();
  },
  // Fotos oficiales de Aguair sin texto encima (aguair.com/img/equipment).
  "aguair-sanicart": () => sharp(P("aguair/web/sanicart_compact_girl.jpg")),
  "aguair-sanicart-sala": () => sharp(P("aguair/web/sanicart_rec.jpg")),
  "aguair-aguatronics-camara": () => sharp(P("aguair/web/aguatronics_warehouse.jpg")),
  "aguair-aguatronics-incubadora": () => sharp(P("aguair/web/agautronics_poultry.jpg")),
  "aguair-aguatronics-bodega": () => sharp(P("aguair/web/aguatronics_storage.jpg")),
  "aguair-sanipass-boquilla": () => sharp(P("aguair/web/fmbar_nozzle_mist.jpg")),
  "aguair-arco-control": () => sharp(P("aguair/web/vds-controls3.jpg")),
  "aguair-arco-marco": () => sharp(P("aguair/web/vds-frame.jpg")),
};

for (const [nombre, fabrica] of Object.entries(productos)) {
  const img = await fabrica();
  const buf = await img.png().toBuffer();
  const meta = await sharp(buf).metadata();
  await sharp(buf).resize({ width: 900, height: 900, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82, alphaQuality: 90 }).toFile(path.join(salida, "productos", `${nombre}.webp`));
  console.log("producto", nombre, `${meta.width}×${meta.height}`);
}
