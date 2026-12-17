// Parte una captura de página completa en rebanadas para revisarlas a buen tamaño.
// Uso: node tools/rebanar.mjs <captura.png> [alto=1100] [ancho de salida=1200]
import sharp from "sharp";
import path from "node:path";

const [archivo, altoArg, anchoArg] = process.argv.slice(2);
const meta = await sharp(archivo).metadata();
const alto = Math.round(Number(altoArg || 1100) * (meta.width / 1440 > 1.2 ? meta.width / 1440 * 1.8 : 1));
const n = Math.ceil(meta.height / alto);
for (let i = 0; i < n; i++) {
  const top = i * alto;
  const h = Math.min(alto, meta.height - top);
  const out = archivo.replace(/\.png$/, `-${String(i + 1).padStart(2, "0")}.jpg`);
  await sharp(archivo).extract({ left: 0, top, width: meta.width, height: h }).resize({ width: Number(anchoArg || 1200), withoutEnlargement: true }).jpeg({ quality: 80 }).toFile(out);
  console.log(path.basename(out));
}
