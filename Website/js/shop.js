// shop: products come from data/products.json. cart, stock, checkout and orders
// are handled by Snipcart, which turns on when site.json has a snipcartKey
import { loadData, el, visible, message, fill } from "./shared.js";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

fill("products", async () => {
    const [products, site] = await Promise.all([loadData("products"), loadData("site")]);
    const storeOpen = Boolean(site.snipcartKey);
    if (storeOpen) startSnipcart(site.snipcartKey);

    const items = visible(products);
    if (!items.length) return [message("nothing for sale right now")];
    return items.map((product) => productCard(product, storeOpen));
});

function productCard(product, storeOpen) {
    const canBuy = storeOpen && !product.draft && !product.soldOut;
    const button = el("button", { className: "buy", type: "button", disabled: !canBuy });

    if (product.soldOut) button.textContent = "sold out";
    else if (product.draft) button.textContent = "draft";
    else if (!storeOpen) button.textContent = "not open yet";
    else button.textContent = "add to cart";

    const options = el("div", { className: "options" });

    if (canBuy) {
        button.classList.add("snipcart-add-item");
        Object.assign(button.dataset, {
            itemId: product.id,
            itemName: product.name,
            itemPrice: product.price,
            itemUrl: product.url,
            itemImage: product.image,
            itemDescription: product.description,
        });
    }

    // sizes, colors, etc. Snipcart reads them as data-item-custom1-name and so on
    product.customFields.forEach((field, index) => {
        const attribute = `data-item-custom${index + 1}`;
        const choices = field.options.split("|");
        const select = el("select", {}, ...choices.map((choice) => el("option", {}, choice)));
        select.disabled = Boolean(product.soldOut);

        button.setAttribute(`${attribute}-name`, field.name);
        button.setAttribute(`${attribute}-options`, field.options);
        button.setAttribute(`${attribute}-value`, choices[0]);
        select.addEventListener("change", () => {
            button.setAttribute(`${attribute}-value`, select.value);
        });
        options.append(el("label", {}, field.name.toLowerCase(), select));
    });

    return el("article", { className: "product" },
        el("img", { className: "photo", src: product.image, alt: product.imageAlt, loading: "lazy" }),
        el("h2", {}, product.name),
        el("p", { className: "price" }, dollars.format(product.price)),
        el("p", {}, product.description),
        options,
        button,
    );
}

function startSnipcart(publicApiKey) {
    window.SnipcartSettings = { publicApiKey, modalStyle: "side" };
    document.body.append(el("script", { src: "js/snipcart-loader.js" }));
    document.getElementById("cart").hidden = false;
}
