// small helpers used by every page

export async function loadData(name) {
    const response = await fetch(`data/${name}.json`);
    if (!response.ok) throw new Error(`Could not load data/${name}.json (${response.status})`);
    return response.json();
}

// make an element: el("a", { href: "/", className: "big" }, "text or other elements")
export function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    Object.assign(node, props);
    node.append(...children);
    return node;
}

// anything marked "draft": true is hidden from the public. drafts show while
// working on your own computer, or on any page with ?drafts on the end of the url
export const showDrafts =
    ["localhost", "127.0.0.1"].includes(location.hostname) ||
    new URLSearchParams(location.search).has("drafts");

export function visible(items) {
    return items.filter((item) => showDrafts || !item.draft);
}

export function message(text) {
    return el("p", { className: "message" }, text);
}

// fill a container, or say so if something breaks
export async function fill(id, build) {
    const container = document.getElementById(id);
    try {
        container.replaceChildren(...(await build()));
    } catch (error) {
        console.error(error);
        container.replaceChildren(message("something broke. try reloading."));
    }
}
