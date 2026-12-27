// shop: a wall of photos. each one goes to that item's page.
// products live in data/products.json. their order, and which big lifestyle
// photos go between them, is in data/shop-grid.json
import { loadData, el, message, fill } from "./shared.js";
import { loadProducts, priceText, colorsOf, photosOf, photoNamed, itemLink, eye } from "./products.js";
import { startCart } from "./cart.js";

fill("shop", async () => {
    const [products, grid, site] = await Promise.all([loadProducts(), loadData("shop-grid"), loadData("site")]);
    startCart(site);
    if (!products.length) return [message("nothing for sale right now")];

    const tiles = [];
    for (const spot of grid) {
        const product = products.find((p) => p.id === spot.item);
        if (!product) continue; // hidden or removed
        tiles.push(spot.photo ? lifestyleTile(product, spot) : productTile(product));
    }

    // anything new that isn't in shop-grid.json yet goes at the end
    const placed = new Set(grid.filter((spot) => !spot.photo).map((spot) => spot.item));
    tiles.push(...products.filter((p) => !placed.has(p.id)).map(productTile));
    return tiles;
});

function productTile(product) {
    const colors = colorsOf(product);
    const image = el("img", { loading: "lazy", sizes: "(max-width: 600px) 50vw, 25vw" });
    const photoLink = el("a", { className: "tile-photo", tabIndex: -1 }, image);
    const nameLink = el("a", {}, product.name);

    function showColor(color) {
        const { srcset, src, alt, width, height } = photosOf(product, color)[0];
        Object.assign(image, { srcset, src, alt, width, height });
        photoLink.href = nameLink.href = itemLink(product, color);
    }
    showColor(colors[0]);

    const caption = captionFor(product, nameLink);
    if (colors.length > 1) caption.append(colorPicker(product, colors, showColor));
    return el("article", { className: "shop-tile" }, photoLink, caption);
}

function lifestyleTile(product, spot) {
    const { srcset, src, alt, width, height } = photoNamed(product, spot.photo);
    const link = itemLink(product, spot.color);
    const image = el("img", {
        loading: "lazy", sizes: "(max-width: 600px) 100vw, 45vw", srcset, src, alt, width, height,
    });
    // "zoom" in shop-grid.json crops in, like 1.08 to hide faded corners
    if (spot.zoom) image.style.scale = spot.zoom;

    return el("article", { className: spot.big ? "shop-tile big" : "shop-tile" },
        el("div", { className: "tile-inside" },
            el("a", { className: "tile-photo", href: link, tabIndex: -1 }, image),
            captionFor(product, el("a", { href: link }, product.name)),
        ),
    );
}

function captionFor(product, nameLink) {
    return el("div", { className: "tile-caption" },
        el("div", {},
            el("h2", {}, nameLink),
            el("p", {}, product.soldOut ? "sold out" : priceText(product)),
        ),
    );
}

// color dots, shaped like Piti's eyes. click one to see the item in that color
function colorPicker(product, colors, onPick) {
    const dots = colors.map((color, index) => {
        const dot = el("button", { type: "button", title: color, ariaLabel: `${product.name} in ${color}` },
            eye(product, color));
        dot.setAttribute("aria-pressed", String(index === 0));
        dot.addEventListener("click", () => {
            dots.forEach((d) => d.setAttribute("aria-pressed", String(d === dot)));
            onPick(color);
        });
        return dot;
    });
    return el("div", { className: "color-dots" }, ...dots);
}
