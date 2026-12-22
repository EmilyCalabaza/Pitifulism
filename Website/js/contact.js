// contact: email and instagram come from data/site.json. blank ones stay hidden
import { loadData, el, message, fill } from "./shared.js";

fill("contact", async () => {
    const { email, instagram } = await loadData("site");
    const links = [];
    if (email) links.push(el("a", { href: `mailto:${email}` }, email));
    if (instagram) links.push(el("a", { href: `https://www.instagram.com/${instagram}/` }, `@${instagram}`));
    return links.length ? links : [message("contact info coming soon")];
});
