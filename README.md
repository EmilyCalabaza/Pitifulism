# Pitifulism

Five pages (home, shop, videos, events, contact) in plain HTML, CSS and JavaScript.
Everything inside `Website/` is public. Everything else stays in this repo.

## See it on your computer

    npm install     (first time only)
    npm run dev

Then open the address it prints. Double-clicking `index.html` won't work, because
browsers block pages opened that way from reading the data files.

## Change things

All of the content is in `Website/data/`:

| File | What it controls |
| --- | --- |
| `quotes.json` | home page quotes |
| `photos.json` | home page photos (made by `npm run photos`; only edit the `alt` descriptions) |
| `products.json` | everything about each product |
| `shop-grid.json` | the order of the shop, and its lifestyle photos |
| `videos.json` | videos. `youtube` is the part after `v=` in a YouTube link |
| `events.json` | events. Dates are `YYYY-MM-DD`, and events move to "past" by themselves |
| `site.json` | email, Instagram name (no @), and shipping text |

`"draft": true` hides an item from the public. Drafts show on your own computer, or on
the live site with `?drafts` on the end of the address (`/shop?drafts`). It's hidden,
not secret: don't put anything private in a draft.

### Add photos

1. Put full-size files in the right folder inside `originals/`:
   - `photos/` for the home page
   - `shop/PRODUCT-NAME/` for a product
   - `events/EVENT-NAME/` for an event (`.mp4` clips under 25 MB work too)
2. Run `npm run photos`. It makes small copies for the site and rebuilds `galleries.json`.
3. For home page photos, fill in the empty `alt` descriptions in `photos.json`.

Full-size shop and event photos stay on your computer, not on GitHub, so keep a backup
of `originals/` somewhere like Google Drive.

Don't put full-size photos in `Website/`. Everything in there gets published, and
Cloudflare refuses files over 25 MB.

### Add an event

1. Make its folder in `originals/events/`. Name the flyer the same as the folder, like
   `first-friday/first-friday.jpg`. Everything else in the folder becomes the gallery.
2. Run `npm run photos`.
3. Copy an event in `events.json` and change the details. `folder` is the folder name.
   - `endDate` is only for events longer than a day
   - `flyer` is only for when the flyer isn't named after the folder

Upcoming events are tickets: the date, title and place on the front, then the time, `details`,
`link` and flyer when it opens. A ticket doesn't need a folder or flyer yet. The day after an
event ends it becomes a flyer on the board, so add its folder and flyer by then or it won't show.

Each gallery has its own link to share, like `/events#first-friday`.

### Add a product

Copy one in `products.json`, then:

- set `id` to something no other product has, and don't change it later
- set `folder` to its folder name in `originals/shop/`
- set `price` to a number, like `30`. `null` shows "$--" and can't be bought
- list its `sizes`, or use `[]` if it only comes in one
- if it comes in colors, list them in `colors`. `photos` is how that color's photo names start, so `ph-grn` uses `ph-grn-1`,
  `ph-grn-2` and so on. `swatch` is the color of its dot
- add its `id` to `shop-grid.json` where you want it. Give a spot a `photo` to make it a
  lifestyle photo, and `"big": true` to make it 2 x 2. `"zoom": 1.08` crops in to hide faded corners

Each item has its own link, like `/item#piti-hoodie/black`. To use hand-drawn gallery arrows,
replace `img/arrow-left.svg` and `img/arrow-right.svg`.

For the briefcase, add a photo of only the product named like the others but ending in
`-cart`, like `ph-grn-cart.jpg` or `black-crop-cart.jpg`. A PNG with no background looks best.
It won't show in the item's gallery. Without one, the briefcase uses the first photo.

When something runs out, add `"soldOut": true`. Once Square is connected it will keep count.

## Put it online

Cloudflare: Workers & Pages > create a **Pages** project > connect this GitHub repo.

- Build command: leave empty
- Build output directory: `Website`

After that, every push to `main` updates the site.

**Domain:** in the Pages project, open Custom domains and add it. Using the bare domain
(no `www`) means switching the domain's nameservers to Cloudflare. If the domain
has email on it, check that the MX and TXT records were copied over first.

## The cart

The briefcase cart works, but checkout isn't connected. The plan is Square:

1. Erik owns the Square account. Products and starting stock go in there.
2. A small Cloudflare Function checks prices and asks Square for a checkout page. Its
   private key goes in Cloudflare's settings. **Never put it in this repo.**
3. Test in Square's sandbox first: buying a size, selling out, and whether an in-person
   sale lowers the online stock.

Before that: the prices in `products.json` are made up. Replace them.
