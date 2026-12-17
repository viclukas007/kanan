// Copia las fuentes de la marca a public/fonts.
// Cabinet Grotesk: se usan los .woff2 web originales de Fontshare SIN modificar (la licencia FF EULA no permite alterarlos).
// Alte Haas Grotesk: freeware; se convierte el TTF a WOFF2 sin recortar glifos y se acompaña de su texto de licencia.
import fs from "node:fs";
import path from "node:path";
import fontverter from "fontverter";

const raiz = path.resolve(import.meta.dirname, "..");
const zip = path.resolve(raiz, "../marca/zip");
const tipos = path.join(zip, fs.readdirSync(zip).find((n) => n.startsWith("Tipograf")));
const destino = path.join(raiz, "public/fonts");
fs.mkdirSync(destino, { recursive: true });

const cabinet = path.join(tipos, "CabinetGrotesk_Complete/Fonts/WEB/fonts");
for (const [peso, archivo] of [["500", "CabinetGrotesk-Medium.woff2"], ["700", "CabinetGrotesk-Bold.woff2"]]) {
  fs.copyFileSync(path.join(cabinet, archivo), path.join(destino, `cabinet-grotesk-${peso}.woff2`));
}
fs.copyFileSync(path.join(tipos, "CabinetGrotesk_Complete/License/FFL.txt"), path.join(destino, "cabinet-grotesk-licencia.txt"));

const alte = path.join(tipos, "alte_haas_grotesk");
for (const [peso, archivo] of [["400", "AlteHaasGroteskRegular.ttf"], ["700", "AlteHaasGroteskBold.ttf"]]) {
  const woff2 = await fontverter.convert(fs.readFileSync(path.join(alte, archivo)), "woff2");
  fs.writeFileSync(path.join(destino, `alte-haas-grotesk-${peso}.woff2`), woff2);
}
fs.copyFileSync(path.join(alte, "Alte Haas Grotesk licence.rtf"), path.join(destino, "alte-haas-grotesk-licencia.rtf"));

for (const f of fs.readdirSync(destino)) console.log(f, Math.round(fs.statSync(path.join(destino, f)).size / 1024), "KB");
