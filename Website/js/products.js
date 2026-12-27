// things the shop grid and the item page both need
import { loadData, el, visible } from "./shared.js";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 });

let galleries;

export async function loadProducts() {
    const [products, files] = await Promise.all([loadData("products"), loadData("galleries")]);
    galleries = files.shop;
    return visible(products);
}

export function hasPrice(product) {
    return typeof product.price === "number";
}

export function priceText(product) {
    return hasPrice(product) ? dollars.format(product.price) : "$--";
}

// color names, first one is the default. [] if it only comes in one
export function colorsOf(product) {
    return Object.keys(product.colors ?? {});
}

// every photo of a product in one color. "colors" in products.json says how each
// color's photo names start: "black" matches black-1 but not black-crop-1
export function photosOf(product, color) {
    const start = product.colors?.[color]?.photos;
    return galleries[product.folder]
        .filter((file) => !file.name.endsWith("-cart"))
        .filter((file) => !start || file.name.replace(/-\d+$/, "") === start)
        .map((file) => photo(product, file, color));
}

// the photo for the briefcase: just the product, nobody wearing it. it's the one
// named like the others but ending in -cart (ph-grn-cart). until there is one,
// this uses the first regular photo
export function cartPhotoOf(product, color) {
    const start = product.colors?.[color]?.photos;
    const file = galleries[product.folder]
        .find(({ name }) => (start ? name === `${start}-cart` : name.endsWith("-cart")));
    return file ? { ...photo(product, file, color), cutOut: true } : photosOf(product, color)[0];
}

// one photo by its file name
export function photoNamed(product, name) {
    const file = galleries[product.folder].find((f) => f.name === name);
    if (!file) throw new Error(`No photo called "${name}" in ${product.folder}`);
    return photo(product, file);
}

function photo(product, file, color) {
    const path = `img/shop/${product.folder}/${file.name}`;
    return {
        width: file.width,
        height: file.height,
        src: `${path}-1600.webp`,
        srcset: `${path}-800.webp ${Math.round(file.width / 2)}w, ${path}-1600.webp ${file.width}w`,
        alt: color ? `${product.name}, ${color}` : product.name,
    };
}

// the address of an item's page, like item.html#piti-hoodie/black
export function itemLink(product, color) {
    return `item.html#${product.id}${color ? `/${color.replaceAll(" ", "-")}` : ""}`;
}

// a color dot, shaped like one of Piti's eyes: flower, splat, flower, splat...
export function eye(product, color) {
    const index = colorsOf(product).indexOf(color);
    const shape = el("span", { className: index % 2 ? "eye splat" : "eye flower" }, el("span"));
    shape.firstChild.style.backgroundColor = product.colors[color].swatch;
    return shape;
}
