// Hoja de contactos rápida de una carpeta de imágenes sobre fondo crema.
// Uso: node tools/hoja.mjs <carpeta> <salida.jpg> [filtro]
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const [dir, salida, filtro = ""] = process.argv.slice(2);
const archivos = fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && f.includes(filtro)).sort();
const W = 360, H = 300;
const teselas = [];
for (const f of archivos) {
  const m = await sharp(path.join(dir, f)).metadata();
  console.log(f, m.width, "x", m.height);
  const buf = await sharp(path.join(dir, f))
    .resize(W - 20, H - 20, { fit: "contain", background: { r: 233, g: 227, b: 214, alpha: 1 } })
    .flatten({ background: "#e9e3d6" })
    .png()
    .toBuffer();
  teselas.push(buf);
}
const cols = Math.min(5, teselas.length);
const filas = Math.ceil(teselas.length / cols);
await sharp({ create: { width: cols * W, height: filas * H, channels: 3, background: "#e9e3d6" } })
  .composite(teselas.map((input, i) => ({ input, left: (i % cols) * W + 10, top: Math.floor(i / cols) * H + 10 })))
  .jpeg()
  .toFile(salida);
console.log("→", salida);
