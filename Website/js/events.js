// events: tickets for what's coming up, then a board of flyers for what's past.
// an event moves itself from ticket to flyer the day after it ends.
//
// each event in data/events.json has a "folder" that matches its folder in
// originals/events. the flyer is the file with the same name as the folder, or
// whatever "flyer" says. everything else in the folder goes in the gallery.
// a ticket doesn't need a folder yet, but it needs one to become a flyer.
import { loadData, el, visible, message } from "./shared.js";
import { openViewer, iconButton } from "./viewer.js";

const calmMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = window.matchMedia("(max-width: 600px)");
const gallery = document.getElementById("gallery");
let past = [];

try {
    const [list, galleries] = await Promise.all([loadData("events"), loadData("galleries")]);
    const events = visible(list).map((event) => prepare(event, galleries.events[event.folder] ?? []));
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = events.filter((e) => e.end >= today).sort((a, b) => a.start - b.start);
    past = events.filter((e) => e.end < today && e.items.length).sort((a, b) => b.start - a.start);

    document.getElementById("tickets").replaceChildren(...upcoming.map(ticket));
    document.getElementById("events").replaceChildren(...past.map((event) =>
        // a link, so every gallery has its own address you can share
        el("a", { className: "flyer", href: `#${event.folder}` }, media(event.items[0]))));
} catch (error) {
    console.error(error);
    document.getElementById("events").replaceChildren(message("something broke. try reloading."));
}

function prepare(event, files) {
    const items = files.map((file, i) => {
        const path = `img/events/${event.folder}/${file.name}`;
        return {
            ...file,
            ratio: file.video ? 4 / 5 : file.width / file.height, // videos correct this once they load
            src: file.video ? `${path}.mp4` : `${path}-1600.webp`,
            small: `${path}-800.webp`,
            alt: `${event.title}, ${i + 1} of ${files.length}`,
        };
    });

    // flyer first, then everything else
    const flyerAt = items.findIndex((item) => item.name === (event.flyer ?? event.folder));
    if (flyerAt >= 0) {
        const [flyer] = items.splice(flyerAt, 1);
        flyer.alt = [`Flyer for ${event.title}`, event.date, event.time, event.place].filter(Boolean).join(", ");
        items.unshift(flyer);
    } else {
        console.warn(`"${event.title}" has no flyer yet`);
        items.length = 0;
    }

    return { ...event, items, start: day(event.date), end: day(event.endDate ?? event.date) };
}

// ------------ tickets ------------

// date on the stub, name and place on the ticket. click it and the rest unfolds
function ticket(event) {
    const part = (options) => event.start.toLocaleDateString("en-US", options).toLowerCase();
    const full = (date) => date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }).toLowerCase();
    const dates = +event.start === +event.end ? full(event.start) : `${full(event.start)} to ${full(event.end)}`;

    const words = el("div", {}, el("p", { className: "ticket-when" }, [dates, event.time].filter(Boolean).join(", ")));
    if (event.details) words.append(el("p", {}, event.details));
    if (event.link) words.append(el("a", { href: event.link }, "more info"));

    const inside = el("div", { className: "ticket-inside" }, words);
    if (event.items.length) inside.append(media(event.items[0]));

    return el("details", { className: "ticket", name: "tickets" }, // same name = one open at a time
        el("summary", {},
            el("time", { className: "ticket-stub", dateTime: event.date },
                part({ month: "short" }), el("span", {}, part({ day: "numeric" }))),
            el("div", { className: "ticket-front" },
                el("h3", {}, event.title),
                el("p", {}, event.place)),
        ),
        inside,
    );
}

// ------------ the gallery ------------

window.addEventListener("hashchange", showGallery);
phone.addEventListener("change", showGallery);
showGallery();

function showGallery() {
    const event = past.find((e) => `#${e.folder}` === location.hash);
    if (!event) {
        gallery.close();
        return;
    }

    const { items } = event;
    let i = 0;
    const rows = rowSizes(items.length, phone.matches ? 2 : 3).map((size) =>
        el("div", { className: "gallery-row" }, ...items.slice(i, i += size).map((item) => tile(items, item))));

    gallery.classList.toggle("just-flyer", items.length === 1);
    gallery.setAttribute("aria-label", event.title);
    gallery.replaceChildren(iconButton("close", "back to all events", () => gallery.close()), ...rows);
    if (!gallery.open) gallery.showModal();
    gallery.scrollTop = 0;
}

// take the event back out of the address when its gallery closes
gallery.addEventListener("close", () => {
    gallery.replaceChildren(); // stops the videos
    if (location.hash) history.pushState(null, "", location.pathname + location.search);
});

// how many photos go in each row. rows have "most" photos, with bigger rows (one
// fewer photo) spread between them so there's rhythm and never a leftover gap.
// 21 photos, 3 across: 2 3 3 2 3 3 2 3
function rowSizes(count, most) {
    if (count <= most) return [count];
    let big = (most - (count % most)) % most;
    if (count >= most * 4) big += most;
    const total = big + (count - big * (most - 1)) / most;
    return Array.from({ length: total }, (_, row) => {
        const isBig = Math.ceil(((row + 1) * big) / total) > Math.ceil((row * big) / total);
        return isBig ? most - 1 : most;
    });
}

function tile(items, item) {
    const button = el("button", { className: "tile", type: "button" }, media(item));
    button.addEventListener("click", () => openViewer(items, items.indexOf(item)));
    // wider photos get more of the row, so every photo in it ends up the same
    // height and nothing is cropped
    const fit = () => button.style.setProperty("--ratio", item.ratio);
    fit();
    if (item.video) {
        button.firstChild.addEventListener("loadedmetadata", ({ target }) => {
            item.ratio = target.videoWidth / target.videoHeight;
            fit();
        });
    }
    return button;
}

function media(item) {
    if (!item.video) {
        return el("img", {
            loading: "lazy",
            sizes: "(max-width: 600px) 100vw, 45vw",
            srcset: `${item.small} ${Math.round(item.width / 2)}w, ${item.src} ${item.width}w`,
            src: item.src, alt: item.alt, width: item.width, height: item.height,
        });
    }
    // #t=1 shows the picture from one second in until it plays
    return el("video", {
        src: `${item.src}#t=1`, muted: true, loop: true, playsInline: true,
        autoplay: !calmMotion, preload: "metadata", ariaLabel: item.alt,
    });
}

function day(date) {
    return new Date(`${date}T00:00`); // midnight in the visitor's own timezone
}
