// npm run photos
//
// Makes small web copies of the full-size photos. Originals are never changed.
//   originals/photos/  -> Website/img/photos/  (home page; also updates data/photos.json)
//   originals/shop/    -> Website/img/shop/    (product photos)
//   originals/piti-logo.png -> logo + browser tab icon
//
// Camera data (including any location) is left out of the web copies.

import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(ROOT, "Website");
const SIZES = [800, 1600]; // longest side, in pixels

async function convertFolder(name) {
    const from = path.join(ROOT, "originals", name);
    const to = path.join(SITE, "img", name);
    await mkdir(to, { recursive: true });

    const files = (await readdir(from)).filter((f) => /\.(jpe?g|png|webp|tiff?)$/i.test(f)).sort();
    const results = [];

    for (const file of files) {
        const base = path.parse(file).name;
        let info;
        for (const size of SIZES) {
            info = await sharp(path.join(from, file))
                .rotate() // respect the camera's orientation flag
                .resize(size, size, { fit: "inside", withoutEnlargement: true })
                .webp({ quality: 80 })
                .toFile(path.join(to, `${base}-${size}.webp`));
        }
        results.push({ name: base, width: info.width, height: info.height });
        console.log(`${name}/${base}`);
    }
    return results;
}

const photos = await convertFolder("photos");
await convertFolder("shop");

// rebuild photos.json, keeping any descriptions already written
const listPath = path.join(SITE, "data", "photos.json");
const existing = await readFile(listPath, "utf8").then(JSON.parse, (err) => {
    if (err.code === "ENOENT") return [];
    throw err;
});
const altFor = new Map(existing.map((p) => [p.name, p.alt]));
const list = photos.map((p) => ({ ...p, alt: altFor.get(p.name) ?? "" }));
await writeFile(listPath, JSON.stringify(list, null, 4) + "\n");

const logo = path.join(ROOT, "originals", "piti-logo.png");
await sharp(logo).resize(400).png({ palette: true }).toFile(path.join(SITE, "img", "piti-logo.png"));
await sharp(logo).resize(64).png().toFile(path.join(SITE, "img", "favicon.png"));

const missing = list.filter((p) => !p.alt).map((p) => p.name);
if (missing.length) {
    console.log(`\nThese need a short "alt" description in Website/data/photos.json:\n  ${missing.join("\n  ")}`);
}
