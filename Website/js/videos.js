// videos: listed in data/videos.json. the YouTube player only loads after a click,
// so the page stays fast and nobody gets tracked just for visiting
import { loadData, el, visible, message, fill } from "./shared.js";

fill("videos", async () => {
    const videos = visible(await loadData("videos"));
    if (!videos.length) return [message("no videos yet")];
    return videos.map(videoCard);
});

function videoCard(video) {
    const poster = video.poster || `https://i.ytimg.com/vi/${video.youtube}/hqdefault.jpg`;
    const play = el("button", { className: "player", type: "button", disabled: !video.youtube },
        el("img", { src: poster, alt: "" }),
        el("span", {}, video.youtube ? "play" : "draft"),
    );
    play.setAttribute("aria-label", `Play ${video.title}`);

    play.addEventListener("click", () => {
        const player = el("iframe", {
            className: "player",
            src: `https://www.youtube-nocookie.com/embed/${video.youtube}?autoplay=1`,
            title: video.title,
            allow: "autoplay; encrypted-media; picture-in-picture; fullscreen",
            // YouTube refuses to play embeds that don't say which site they're on
            referrerPolicy: "strict-origin-when-cross-origin",
        });
        play.replaceWith(player);
        player.focus();
    });

    return el("article", { className: "video" },
        play,
        el("h2", {}, video.title),
        el("p", {}, video.description),
    );
}
