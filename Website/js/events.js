// events: listed in data/events.json. an event moves itself to "past" the day after
import { loadData, el, visible, message, fill } from "./shared.js";

fill("events", async () => {
    const events = visible(await loadData("events")).map((event) => ({
        ...event,
        day: new Date(`${event.date}T00:00`), // midnight in the visitor's own timezone
    }));

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = events.filter((e) => e.day >= today).sort((a, b) => a.day - b.day);
    const past = events.filter((e) => e.day < today).sort((a, b) => b.day - a.day);

    const sections = upcoming.length
        ? [el("div", { className: "events" }, ...upcoming.map(eventRow))]
        : [message("nothing coming up")];

    if (past.length) {
        sections.push(el("section", { className: "events past" }, el("h2", {}, "past"), ...past.map(eventRow)));
    }
    return sections;
});

function eventRow(event) {
    const date = event.day.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toLowerCase();
    const details = el("div", {}, el("h3", {}, event.title));

    details.append(el("p", {}, [event.time, event.place].filter(Boolean).join(", ")));
    if (event.link) details.append(el("a", { href: event.link }, "details"));

    return el("article", { className: "event" },
        el("time", { dateTime: event.date }, date, el("span", {}, String(event.day.getFullYear()))),
        details,
    );
}
