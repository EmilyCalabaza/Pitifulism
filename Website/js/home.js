// home: on load, pair a random photo + quote
// photos live in data/photos.json, quotes in data/quotes.json
import { loadData, el } from "./shared.js";

const pairing = document.getElementById("pairing");
const frame = document.getElementById("frame");
const quoteEl = document.getElementById("quote");

try {
    const [photos, quotes] = await Promise.all([loadData("photos"), loadData("quotes")]);
    const photo = pickRandom(photos);
    const quote = pickRandom(quotes);

    quoteEl.classList.add(lengthClass(quote));
    quoteEl.querySelector("p").textContent = quote;

    const path = `img/photos/${photo.name}`;
    const image = el("img", {
        alt: photo.alt,
        width: photo.width,
        height: photo.height,
        draggable: false,
        sizes: "(max-width: 600px) 88vw, min(85vw, 88vh)",
        srcset: `${path}-800.webp ${Math.round(photo.width / 2)}w, ${path}-1600.webp ${photo.width}w`,
        src: `${path}-1600.webp`,
    });
    frame.classList.add(shapeClass(photo));
    frame.append(image);

    // wait for the image before showing anything. if it fails, still show the quote
    await image.decode().catch(() => console.warn(`Could not load ${path}`));
} catch (error) {
    console.error(error);
}
pairing.classList.add("is-visible");

function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
}

// adjusts sizing based on aspect ratio (sizes are in style.css)
function shapeClass({ width, height }) {
    const ratio = width / height;
    if (ratio < 0.8) return "portrait";
    if (ratio > 1.6) return "wide";
    return "square";
}

// same adjustment for text
function lengthClass(text) {
    if (text.length <= 60) return "length-short";
    if (text.length <= 160) return "length-medium";
    return "length-long";
}
