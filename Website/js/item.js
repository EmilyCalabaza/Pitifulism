// item: one product. the address says which: item.html#piti-hoodie/black
import { loadData, el, fill, message } from "./shared.js";
import { loadProducts, priceText, colorsOf, photosOf, itemLink, eye } from "./products.js";
import { addToCart, canBuy } from "./cart.js";

let products = [];
let site = {};

await fill("item", async () => {
    [products, site] = await Promise.all([loadProducts(), loadData("site")]);
    return build();
});
window.addEventListener("hashchange", () => fill("item", async () => build()));

function build() {
    const [id, colorInAddress] = decodeURIComponent(location.hash.slice(1)).split("/");
    const product = products.find((p) => p.id === id);
    if (!product) return [message("couldn't find that one"), backLink()];

    const colors = colorsOf(product);
    const color = colors.find((c) => c.replaceAll(" ", "-") === colorInAddress) ?? colors[0];
    const gallery = photoGallery();
    const buy = buyButton(product);

    function pickColor(name) {
        gallery.show(photosOf(product, name));
        if (name) {
            buy.choose("color", name);
            history.replaceState(null, "", itemLink(product, name)); // so the link you copy has the color
        }
    }

    document.title = `${product.name} | Pitifulism`;
    const info = el("div", { className: "item-info" },
        backLink(),
        el("h1", {}, product.name),
        el("p", { className: "item-price" }, priceText(product)),
    );
    if (product.description) info.append(el("p", {}, product.description));

    if (colors.length) {
        info.append(choices("color", colors, color, pickColor, (name) => [eye(product, name)]));
    }
    if (product.sizes.length) {
        // nothing picked yet, so nobody orders the wrong size by accident
        info.append(choices("size", product.sizes, null, (size) => buy.choose("size", size), (size) => [size]));
    }

    info.append(
        buy.element,
        dropdown("details", product.details),
        dropdown("size guide", product.sizeGuide),
        dropdown("shipping + returns", site.shipping),
    );
    pickColor(color);
    return [gallery.element, info];
}

// one photo at a time, with an arrow on each side.
// to change the arrows, replace img/arrow-left.svg and img/arrow-right.svg
function photoGallery() {
    let photos = [];
    let index = 0;
    const image = el("img", { className: "item-photo", sizes: "(max-width: 900px) 100vw, 55vw" });
    const count = el("p", { className: "item-count" });

    function draw() {
        const { srcset, src, alt } = photos[index];
        Object.assign(image, { srcset, src, alt: `${alt}, photo ${index + 1}` });
        count.textContent = `${index + 1} / ${photos.length}`;
        // get the next one ready so it shows up right away
        const next = photos[(index + 1) % photos.length];
        Object.assign(new Image(), { sizes: image.sizes, srcset: next.srcset });
    }

    function arrow(side, step) {
        const button = el("button", { className: `arrow ${side}`, type: "button" },
            el("img", { src: `img/arrow-${side}.svg`, alt: step < 0 ? "previous photo" : "next photo" }));
        button.addEventListener("click", () => {
            index = (index + step + photos.length) % photos.length;
            draw();
        });
        return button;
    }

    const arrows = [arrow("left", -1), arrow("right", 1)];
    return {
        element: el("div", { className: "item-gallery" }, arrows[0], image, arrows[1], count),
        show(list) {
            photos = list;
            index = 0;
            arrows.forEach((a) => { a.style.visibility = photos.length > 1 ? "visible" : "hidden"; });
            draw();
        },
    };
}

// a row of choices, with the picked one spelled out above it
function choices(label, options, picked, onPick, contents) {
    const legend = el("legend", {}, picked ?? label);
    return el("fieldset", { className: `choices ${label}` },
        legend,
        ...options.map((option) => {
            const input = el("input", {
                type: "radio", name: label, value: option, checked: option === picked, className: "visually-hidden",
            });
            input.ariaLabel = option;
            input.addEventListener("change", () => {
                if (label === "color") legend.textContent = option;
                onPick(option);
            });
            return el("label", { title: label === "color" ? option : "" }, input, el("span", {}, ...contents(option)));
        }),
    );
}

function buyButton(product) {
    const picked = {};
    const element = el("button", { className: "buy", type: "button" });

    function update() {
        const needsSize = product.sizes.length > 0 && !picked.size;
        element.disabled = !canBuy(product) || needsSize;
        if (product.soldOut) element.textContent = "sold out";
        else if (!canBuy(product)) element.textContent = "not for sale yet";
        else element.textContent = needsSize ? "pick a size" : "add to cart";
    }
    update();

    element.addEventListener("click", () => {
        addToCart(product, picked.color, picked.size);
        element.textContent = "packed!";
        setTimeout(update, 1200);
    });

    return {
        element,
        choose(what, value) {
            picked[what] = value;
            update();
        },
    };
}

function backLink() {
    return el("a", { className: "back", href: "shop.html" }, "back to shop");
}

function dropdown(title, text) {
    return el("details", {}, el("summary", {}, title), el("p", {}, text));
}
