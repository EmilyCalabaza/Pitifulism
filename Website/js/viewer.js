// viewer: one photo or video filling the screen, with an arrow on each side.
// to change the drawings, replace arrow-left, arrow-right and close .svg in img/
import { el } from "./shared.js";

let items = [];
let index = 0;

const stage = el("div", { className: "viewer-stage" });
const arrows = [iconButton("arrow-left", "previous", () => move(-1)), iconButton("arrow-right", "next", () => move(1))];
const viewer = el("dialog", { className: "viewer", ariaLabel: "Photo viewer" },
    stage, ...arrows, iconButton("close", "close", () => viewer.close()));
document.body.append(viewer);

viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
});

// clicking the empty space around the photo closes it
stage.addEventListener("click", (event) => {
    if (event.target === stage) viewer.close();
});

// swiping on phones
let touchStart = 0;
stage.addEventListener("touchstart", (event) => { touchStart = event.touches[0].clientX; }, { passive: true });
stage.addEventListener("touchend", (event) => {
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 50) move(distance > 0 ? -1 : 1);
});

// stop any video when it closes
viewer.addEventListener("close", () => stage.replaceChildren());

export function openViewer(list, start = 0) {
    items = list;
    index = start;
    arrows.forEach((arrow) => { arrow.hidden = items.length < 2; });
    show();
    viewer.showModal();
}

// a round button with a drawing and no words
export function iconButton(icon, label, onclick) {
    return el("button", { className: `icon-button ${icon}`, type: "button", onclick },
        el("img", { src: `img/${icon}.svg`, alt: label }));
}

function move(step) {
    if (items.length < 2) return;
    index = (index + step + items.length) % items.length;
    show();
}

function show() {
    const item = items[index];
    stage.replaceChildren(item.video
        ? el("video", { src: item.src, controls: true, autoplay: true, loop: true, playsInline: true })
        : el("img", { src: item.src, alt: item.alt }));
}
