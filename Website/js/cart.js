// cart, stock, checkout and orders are handled by Snipcart. it turns on when
// data/site.json has a snipcartKey
import { el } from "./shared.js";

export function startCart(site) {
    if (!site.snipcartKey) return false;
    window.SnipcartSettings = { publicApiKey: site.snipcartKey, modalStyle: "side" };
    document.body.append(el("script", { src: "js/snipcart-loader.js" }));
    document.getElementById("cart").hidden = false;
    return true;
}
