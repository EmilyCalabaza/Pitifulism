// phones and tablets: pull the briefcase up or down to put it away.
// grab it by the lid, the bottom or the handle. the packed things still scroll
import { flickSpeed } from "./drag-out.js";

const calmMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const FAR_ENOUGH = 120; // pixels. let go before this and it slides back

export function dragClose(box, dialog) {
    let start = null;
    let dy = 0;
    let trail = [];
    let settling = false; // sliding away or back

    box.addEventListener("pointerdown", (event) => {
        if (start || settling || event.pointerType === "mouse" || !canGrab(event.target)) return;
        start = event;
        dy = 0;
        trail = [];
    });

    box.addEventListener("pointermove", (event) => {
        if (event.pointerId !== start?.pointerId) return;
        const moved = event.clientY - start.clientY;
        if (!dy) {
            if (Math.abs(moved) < 8) return; // just a tap so far
            box.setPointerCapture(event.pointerId);
        }
        dy = moved || 1;
        trail.push({ at: event.clientY, time: event.timeStamp });
        box.style.translate = `0px ${dy}px`;
    });

    box.addEventListener("pointerup", (event) => {
        if (event.pointerId !== start?.pointerId) return;
        const speed = flickSpeed(trail, event.timeStamp);
        const flicked = Math.abs(dy) > 40 && Math.abs(speed) > 0.35 && Math.sign(speed) === Math.sign(dy);
        // pulled out but moving back in when let go = changed their mind
        const comingBack = Math.abs(speed) > 0.35 && Math.sign(speed) !== Math.sign(dy);
        settle(flicked || (Math.abs(dy) > FAR_ENOUGH && !comingBack));
    });
    box.addEventListener("pointercancel", (event) => {
        if (event.pointerId === start?.pointerId) settle(false);
    });

    function canGrab(target) {
        if (target.closest("button")) return false;
        const items = target.closest(".case-items");
        return !items || !items.querySelector(".case-item"); // an empty case can be grabbed anywhere
    }

    async function settle(away) {
        start = null;
        if (!dy) return;
        settling = true;
        const to = away ? `0px ${Math.sign(dy) * innerHeight}px` : "0px 0px";
        const slide = box.animate([{ translate: `0px ${dy}px` }, { translate: to }], {
            duration: calmMotion.matches ? 0 : 240, easing: away ? "ease-in" : "ease-out", fill: "forwards",
        });
        await slide.finished;
        if (away) dialog.close();
        box.style.translate = "";
        slide.cancel();
        settling = false;
    }
}
