// lets you grab something in the briefcase and toss it out.
// far enough out (or flicked fast enough) and it's gone. otherwise it slides back
import { el } from "./shared.js";

const calmMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// how fast it was going when let go, in pixels per millisecond. 0 if it had stopped first
export function flickSpeed(trail, letGoTime) {
    const to = trail.at(-1);
    if (!to || letGoTime - to.time > 60) return 0;
    const from = trail.find((spot) => to.time - spot.time < 150);
    return to.time > from.time ? (to.at - from.at) / (to.time - from.time) : 0;
}

export function dragOut(card, box, onOut) {
    let start = null; // where the pointer went down
    let copy = null; // the card that follows the pointer. the real one stays put, faded
    let dx = 0;
    let dy = 0;
    let trail = []; // where it's been lately, to tell a flick from a slow drag

    card.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || event.target.closest("button")) return;
        start = event;
        trail = [];
        dx = dy = 0;
    });

    card.addEventListener("pointermove", (event) => {
        if (!start || event.pointerId !== start.pointerId) return;
        dx = event.clientX - start.clientX;
        dy = event.clientY - start.clientY;
        if (!copy) {
            if (Math.hypot(dx, dy) < 8) return; // just a click so far
            pickUp(event);
        }
        trail.push({ at: event.clientX, time: event.timeStamp });
        copy.style.translate = `${dx}px ${dy}px`;
        copy.style.rotate = `${dx / 40}deg`;
        copy.classList.toggle("leaving", isOut());
        keepLabelInView();
    });

    card.addEventListener("pointerup", (event) => {
        if (!copy) {
            start = null;
            return;
        }
        letGo(isOut() || wasFlicked(event));
    });
    card.addEventListener("pointercancel", () => (copy ? letGo(false) : (start = null)));

    // dragging a photo or link normally does the browser's own thing. not here
    card.addEventListener("dragstart", (event) => event.preventDefault());

    function pickUp(event) {
        card.setPointerCapture(event.pointerId);
        const { left, top, width } = card.getBoundingClientRect();
        copy = card.cloneNode(true);
        copy.inert = true;
        copy.classList.add("dragging");
        Object.assign(copy.style, { left: `${left}px`, top: `${top}px`, width: `${width}px` });
        copy.append(el("p", { className: "let-go" }, "let go to remove"));
        card.closest("dialog").append(copy);
        card.classList.add("lifted");
    }

    // on a phone the card is mostly off the screen by now, so the label slides back in
    function keepLabelInView() {
        const label = copy.querySelector(".let-go");
        const middle = copy.offsetLeft + copy.offsetWidth / 2 + dx;
        const edge = label.offsetWidth / 2 + 12;
        const inView = Math.min(Math.max(middle, edge), innerWidth - edge);
        label.style.translate = `${inView - middle}px 0px`;
    }

    // flicked = moving outward at half a pixel per millisecond or more, without stopping before letting go
    function wasFlicked(event) {
        const speed = flickSpeed(trail, event.timeStamp);
        return Math.abs(dx) >= 70 && Math.abs(speed) > 0.5 && Math.sign(speed) === Math.sign(dx);
    }

    // out = a third of the case to either side, or its middle is above or below the case
    function isOut() {
        const area = box.getBoundingClientRect();
        const spot = card.getBoundingClientRect();
        const middle = spot.top + spot.height / 2 + dy;
        return Math.abs(dx) > area.width / 3 || middle < area.top || middle > area.bottom;
    }

    async function letGo(out) {
        const moving = copy;
        const from = { translate: moving.style.translate, rotate: moving.style.rotate };
        start = copy = null;

        // letting go also counts as a click, which would open the item's page
        const stopClick = (event) => { event.preventDefault(); event.stopPropagation(); };
        card.addEventListener("click", stopClick, true);
        setTimeout(() => card.removeEventListener("click", stopClick, true));

        const sideways = Math.abs(dx) > Math.abs(dy);
        const to = out
            ? {
                translate: sideways ? `${dx + Math.sign(dx) * innerWidth}px ${dy + 120}px` : `${dx}px ${dy + Math.sign(dy) * innerHeight}px`,
                rotate: `${Math.sign(dx || 1) * 50}deg`,
            }
            : { translate: "0px 0px", rotate: "0deg" };
        await moving.animate([from, to], {
            duration: calmMotion.matches ? 0 : out ? 380 : 220, easing: out ? "ease-in" : "ease-out", fill: "forwards",
        }).finished;
        moving.remove();
        card.classList.remove("lifted");
        if (out) onOut();
    }
}
