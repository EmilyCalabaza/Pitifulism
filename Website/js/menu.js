// menu: clicking the logo opens and closes it. how it looks is all in style.css
const button = document.getElementById("menu-button");
const menu = document.getElementById("menu");
const main = document.querySelector("main");
const smallScreen = window.matchMedia("(max-width: 600px)");

let open = false;
update();

button.addEventListener("click", () => {
    open = !open;
    update();
});

document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !open) return;
    open = false;
    update();
    button.focus();
});

smallScreen.addEventListener("change", update);

function update() {
    document.body.classList.toggle("menu-open", open);
    button.setAttribute("aria-expanded", String(open));
    menu.inert = !open;
    // on phones the menu covers the page, so the page underneath can't be reached
    main.inert = open && smallScreen.matches;
}
