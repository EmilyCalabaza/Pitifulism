//image library
const IMAGES = [
    "img/car-bw-blur.jpg",
    "img/car-bw-static.jpg",
    "img/erik-piti-balloon.jpg",
    "img/erik-piti-bc-mirror.jpg",
    "img/erik-piti-bc-sit.jpg",
    "img/erik-piti-bc-up.jpg",
    "img/erik-piti-bc.jpg",
    "img/erik-piti-bcouch.jpg",
    "img/erik-piti-bcouch-2.jpg",
    "img/erik-piti-bjj.jpg",
    "img/erik-piti-bw-bc.jpg",
    "img/erik-piti-bw-flash.jpg",
    "img/erik-piti-bw.jpg",
    "img/erik-piti-car.jpg",
    "img/erik-piti-chu.jpg",
    "img/erik-piti-chu-bw-hands.jpg",
    "img/erik-piti-chu-bw-phone-down.jpg",
    "img/erik-piti-chu-bw-phone.jpg",
    "img/erik-piti-chu-bw.jpg",
    "img/erik-piti-face.jpg",
    "img/erik-piti-ffreeze.jpg",
    "img/erik-piti-flash.jpg",
    "img/erik-piti-overhead.jpg",
    "img/erik-piti-sit-front.jpg",
    "img/erik-piti-sit.jpg",
];

// quote library
const QUOTES = [
    "a short random quote.",
    "something really long and awesome and super meaningful",
    "a long ass quote that you really want the user to sit and stareand read "
    + "and contemplate why erik calabaza resonates with whatever it may be",
    "anything you want brother",
    "i want a million dollars for my birthday",
    "if you load this one while messing around, you owe me $5",
    "it has been over an hour since i started and im tired",
    "another long ass quote that you really want the user to sit and stare and read "
    + "just to prove that it accurately adjusts based on size",
    "the length has to be over 160 to get the final return, so let me really do some "
    + "math here because i dont know if i ever reached that in the others. i think i "
    + "must have but you really can never be too safe. #yfm. #thatshouldbe160. #awesome."
];
// ------------------------------------

document.addEventListener("DOMContentLoaded", () => {
    const frame = document.getElementById("frame");
    const imageEl = document.getElementById("pairing-image");
    const quoteEl = document.getElementById("pairing-quote");
    const quoteTextEl = document.getElementById("quote-text");
    const pairingEl = document.getElementById("pairing");

    const image = pickRandom(IMAGES);
    const quote = pickRandom(QUOTES);

    quoteTextEl.textContent = quote;
    quoteEl.className = "quote " + lengthClass(quote);

    // wait for  image to actually load before showing anything
    imageEl.addEventListener("load", () => {
        sizeFrameToAspectRatio(frame, imageEl);
        pairingEl.classList.add("is-visible");
    });

    imageEl.addEventListener("error", () => {
        console.warn(`Could not load "${image}". Check the filename in IMAGES.`);
    });

    imageEl.alt = "nothing has alt text rn... i need to be sued";
    imageEl.src = image;
});

function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
}

// adjusts sizing based on aspect ratio
function sizeFrameToAspectRatio(frame, img) {
    const ratio = img.naturalWidth / img.naturalHeight;

    if (ratio < 0.8) {
        // portrait
        frame.style.maxWidth = "min(45vw, 520px)";
    } else if (ratio > 1.6) {
        // wide landscape
        frame.style.maxWidth = "min(85vw, 1100px)";
    } else {
        // roughly square
        frame.style.maxWidth = "min(70vw, 900px)";
    }
}

// same adjustment for text
function lengthClass(text) {
    if (text.length <= 60) return "length-short";
    if (text.length <= 160) return "length-medium";
    return "length-long";
}