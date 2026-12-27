// cart: a briefcase. the button sits next to the logo, and clicking it opens the case.
//
// what's packed is remembered on this device. only the item, color, size and how
// many are saved. names and prices always come fresh from data/products.json.
//
// checkout isn't connected yet. Square will take over from the button at the bottom
import { el } from "./shared.js";
import { loadProducts, priceText, hasPrice, colorsOf, cartPhotoOf, itemLink } from "./products.js";
import { dragOut } from "./drag-out.js";
import { dragClose } from "./drag-close.js";

const SAVED_AS = "pitifulism-cart";
const MOST = 10; // of any one thing
const inShop = document.body.classList.contains("sells");

let packed = readSaved(); // [{ id, color, size, quantity }]
let products = null;
let removed = null; // the last thing taken out, and where it was, in case it was a mistake

// ------------ the button ------------

const count = el("span", { className: "cart-count" });
const button = el("button", { className: "cart-button", type: "button", onclick: openCase },
    el("img", { src: "img/briefcase.svg", alt: "" }), count);
const announcement = el("p", { className: "visually-hidden", role: "status" });
document.querySelector(".site-header").after(button, announcement);

function drawButton() {
    const total = packed.reduce((sum, item) => sum + item.quantity, 0);
    count.textContent = total;
    count.hidden = !total;
    button.hidden = !total && !inShop; // outside the shop it only shows once something's in it
    button.setAttribute("aria-label", `Open cart, ${total} ${total === 1 ? "item" : "items"}`);
}

// ------------ packing ------------

export function addToCart(product, color, size) {
    const same = packed.find((item) => item.id === product.id && item.color === color && item.size === size);
    if (same) same.quantity = Math.min(same.quantity + 1, MOST);
    else packed.push({ id: product.id, color, size, quantity: 1 });
    save();

    announcement.textContent = `${product.name} added to cart`;
    button.classList.remove("wiggle");
    void button.offsetWidth; // lets the wiggle start over if you add things quickly
    button.classList.add("wiggle");
}

function save() {
    try {
        localStorage.setItem(SAVED_AS, JSON.stringify(packed));
    } catch {
        // private browsing can block saving. the cart still works until they leave
    }
    drawButton();
}

function readSaved() {
    try {
        const saved = JSON.parse(localStorage.getItem(SAVED_AS));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

// keep other open tabs matching
window.addEventListener("storage", (event) => {
    if (event.key !== SAVED_AS) return;
    packed = readSaved();
    drawButton();
    removed = null;
    if (dialog.open) drawCase();
});

// ------------ the open briefcase ------------

const items = el("ul", { className: "case-items" });
const total = el("p", { className: "case-total" });
const checkout = el("button", { className: "buy", type: "button", disabled: true }, "checkout coming soon");
// only there after something's been removed
const undoButton = el("button", { className: "case-undo", type: "button", hidden: true, onclick: undo },
    el("img", { src: "img/undo.svg", alt: "undo remove" }));
// on smaller screens the case fills the screen, so its x is inside the lid
const lidClose = el("button", { className: "case-close", type: "button", onclick: () => dialog.close() },
    el("img", { src: "img/close-thin.svg", alt: "close cart" }));
const briefcase = el("div", { className: "case" },
    el("div", { className: "case-lid" }, el("img", { src: "img/piti-logo.png", alt: "" }), undoButton, lidClose),
    el("div", { className: "case-tray" }, items, el("div", { className: "case-bottom" }, total, checkout)),
    el("div", { className: "case-handle" }),
);
const dialog = el("dialog", { className: "cart", ariaLabel: "Cart" },
    briefcase,
    el("button", { className: "icon-button close", type: "button", onclick: () => dialog.close() },
        el("img", { src: "img/close.svg", alt: "close cart" })),
);
document.body.append(dialog);
dragClose(briefcase, dialog);

// clicking outside the case closes it
dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
});

async function openCase() {
    removed = null;
    try {
        products ??= await loadProducts();
        dropMissing();
        drawCase();
    } catch (error) {
        console.error(error);
        items.replaceChildren(el("li", { className: "case-empty" }, "something broke. try reloading."));
    }
    if (!dialog.open) dialog.showModal();
}

// take out anything that isn't sold anymore, or not in that color or size
function dropMissing() {
    const still = packed.filter(({ id, color, size }) => {
        const product = products.find((p) => p.id === id);
        return product && canBuy(product)
            && (color ? colorsOf(product).includes(color) : !colorsOf(product).length)
            && (size ? product.sizes.includes(size) : !product.sizes.length);
    });
    if (still.length === packed.length) return;
    packed = still;
    save();
}

export function canBuy(product) {
    return hasPrice(product) && !product.soldOut && !product.draft;
}

function drawCase() {
    const rows = packed.map(packedItem);
    if (!packed.length) {
        rows.push(el("li", { className: "case-empty" },
            el("p", {}, "nothing packed yet"), el("a", { href: "shop.html" }, "go to the shop")));
    }
    items.replaceChildren(...rows);
    undoButton.hidden = !removed;

    const sum = packed.reduce((all, item) => all + productOf(item).price * item.quantity, 0);
    total.textContent = `total ${priceText({ price: sum })}`;
    total.parentElement.hidden = !packed.length;
}

const productOf = (item) => products.find((p) => p.id === item.id);

function remove(item) {
    const spot = packed.indexOf(item);
    packed.splice(spot, 1);
    removed = { item, spot };
    save();
    drawCase();
    announcement.textContent = `${productOf(item).name} removed`;
    undoButton.focus({ preventScroll: true });
}

// puts the last removed thing back where it was
function undo() {
    const { item, spot } = removed;
    packed.splice(spot, 0, item);
    removed = null;
    save();
    drawCase();
    announcement.textContent = `${productOf(item).name} is back in the cart`;
    const card = items.children[spot];
    card.scrollIntoView({ block: "nearest" });
    card.querySelector(".case-amount button").focus({ preventScroll: true });
}

function packedItem(item) {
    const product = productOf(item);
    const { srcset, src, alt, cutOut } = cartPhotoOf(product, item.color);
    const details = [item.color, item.size].filter(Boolean).join(", ");
    const link = itemLink(product, item.color);
    const close = () => dialog.close();

    function amountButton(by, label, text) {
        const control = el("button", { type: "button", disabled: by > 0 && item.quantity >= MOST }, text);
        control.setAttribute("aria-label", `${label}: ${product.name} ${details}`);
        control.addEventListener("click", () => {
            if (item.quantity + by < 1) return remove(item);
            item.quantity += by;
            save();
            drawCase();
            // the case was just redrawn, so put keyboard users back where they were
            const [less, more] = items.children[packed.indexOf(item)].querySelectorAll(".case-amount button");
            (by > 0 && !more.disabled ? more : less).focus({ preventScroll: true });
        });
        return control;
    }

    const removeButton = el("button", { className: "case-remove", type: "button", onclick: () => remove(item) }, "remove");
    removeButton.setAttribute("aria-label", `Remove ${product.name} ${details}`);

    const card = el("li", { className: "case-item" },
        el("a", { href: link, onclick: close, tabIndex: -1 },
            el("img", { className: cutOut ? "cut-out" : "", srcset, src, alt, sizes: "220px" })),
        el("div", { className: "case-words" },
            el("h3", {}, el("a", { href: link, onclick: close }, product.name)),
            el("p", {}, details),
            el("div", { className: "case-amount" },
                amountButton(-1, "One less", "\u2212"),
                el("span", {}, String(item.quantity)),
                amountButton(1, "One more", "+"),
            ),
        ),
        el("div", { className: "case-side" },
            el("p", { className: "case-price" }, priceText({ price: product.price * item.quantity })),
            removeButton,
        ),
    );
    dragOut(card, briefcase, () => remove(item));
    return card;
}

drawButton();
