// npm run photos
//
// Makes small web copies of the full-size photos. Originals are never changed.
//   originals/photos/         -> home page photos (updates data/photos.json)
//   originals/shop/NAME/      -> one folder per product
//   originals/events/NAME/    -> one folder per event. videos are copied as they are
//   originals/piti-logo.png   -> logo + browser tab icon
//
// What's inside each shop and event folder is written to data/galleries.json.
// Camera data (including any location) is left out of the photo copies.

import { copyFile, mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(ROOT, "Website");
const SIZES = [800, 1600]; // longest side, in pixels
const MAX_FILE = 25 * 1024 * 1024; // Cloudflare won't publish a file bigger than this

const isPhoto = (file) => /\.(jpe?g|png|webp|tiff?)$/i.test(file);
const isVideo = (file) => /\.mp4$/i.test(file);
const byNumber = (a, b) => a.localeCompare(b, "en", { numeric: true }); // ff-2 before ff-10

// already made, and the original hasn't changed since?
async function isCurrent(from, to) {
    const [a, b] = await Promise.all([stat(from), stat(to).catch(() => null)]);
    return b !== null && b.mtimeMs >= a.mtimeMs;
}

async function convertPhoto(from, to, name) {
    for (const size of SIZES) {
        const output = path.join(to, `${name}-${size}.webp`);
        if (await isCurrent(from, output)) continue;
        await sharp(from)
            .rotate() // respect the camera's orientation flag
            .resize(size, size, { fit: "inside", withoutEnlargement: true })
            .webp({ quality: 80 })
            .toFile(output);
        console.log(path.relative(SITE, output));
    }
    const { width, height } = await sharp(path.join(to, `${name}-${SIZES.at(-1)}.webp`)).metadata();
    return { name, width, height };
}

async function copyVideo(from, to, name) {
    const { size } = await stat(from);
    if (size > MAX_FILE) throw new Error(`${from} is over 25 MB. Shorten it or put it on YouTube.`);
    const output = path.join(to, `${name}.mp4`);
    if (!(await isCurrent(from, output))) await copyFile(from, output);
    return { name, video: true };
}

async function convertFolder(folder) {
    const from = path.join(ROOT, "originals", folder);
    const to = path.join(SITE, "img", folder);
    await mkdir(to, { recursive: true });

    const files = (await readdir(from)).filter((f) => isPhoto(f) || isVideo(f)).sort(byNumber);
    const results = new Array(files.length);
    let next = 0;

    // a few at a time: fast, without filling up the computer's memory
    await Promise.all([1, 2, 3, 4].map(async () => {
        while (next < files.length) {
            const i = next++;
            const name = path.parse(files[i]).name.replace(/\.+$/, ""); // "skategoat..jpg" is fine too
            const convert = isVideo(files[i]) ? copyVideo : convertPhoto;
            results[i] = await convert(path.join(from, files[i]), to, name);
        }
    }));
    return results;
}

// full-size shop and event photos aren't on GitHub, so a computer might not have
// all of them. folders that are missing here keep what galleries.json already says
async function convertSubfolders(folder, known = {}) {
    const from = path.join(ROOT, "originals", folder);
    await mkdir(from, { recursive: true });
    const entries = await readdir(from, { withFileTypes: true });
    const result = { ...known };
    for (const entry of entries.filter((e) => e.isDirectory())) {
        result[entry.name] = await convertFolder(`${folder}/${entry.name}`);
    }
    return result;
}

const saveData = (name, data) =>
    writeFile(path.join(SITE, "data", `${name}.json`), JSON.stringify(data, null, 4) + "\n");

async function readData(name, fallback) {
    try {
        return JSON.parse(await readFile(path.join(SITE, "data", `${name}.json`), "utf8"));
    } catch (err) {
        if (err.code === "ENOENT") return fallback;
        throw err;
    }
}

const photos = await convertFolder("photos");
const galleries = await readData("galleries", {});
await saveData("galleries", {
    events: await convertSubfolders("events", galleries.events),
    shop: await convertSubfolders("shop", galleries.shop),
});

// rebuild photos.json, keeping any descriptions already written
const existing = await readData("photos", []);
const altFor = new Map(existing.map((p) => [p.name, p.alt]));
const list = photos.map((p) => ({ ...p, alt: altFor.get(p.name) ?? "" }));
await saveData("photos", list);

const logo = path.join(ROOT, "originals", "piti-logo.png");
await sharp(logo).resize(400).png({ palette: true }).toFile(path.join(SITE, "img", "piti-logo.png"));
await sharp(logo).resize(64).png().toFile(path.join(SITE, "img", "favicon.png"));

const missing = list.filter((p) => !p.alt).map((p) => p.name);
if (missing.length) {
    console.log(`\nThese need a short "alt" description in Website/data/photos.json:\n  ${missing.join("\n  ")}`);
}
