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
| `products.json` | the shop |
| `videos.json` | videos. `youtube` is the part after `v=` in a YouTube link |
| `events.json` | events. Dates are `YYYY-MM-DD`, and events move to "past" by themselves |
| `site.json` | email, Instagram name (no @), and the store key |

`"draft": true` hides an item from the public. Drafts show on your own computer, or on
the live site with `?drafts` on the end of the address (`/shop?drafts`). It's hidden,
not secret: don't put anything private in a draft.

### Add photos

1. Put full-size photos in `originals/photos/` (product photos go in `originals/shop/`).
2. Run `npm run photos`.
3. For home page photos, fill in the empty `alt` descriptions in `photos.json`.

Product photos come out as `/img/shop/NAME-800.webp`. Use that as the product's `image`.

### Add a product

Copy a sample in `products.json`, then:

- give it an `id` that no other product has, and don't change it later
- leave `url` as it is. Snipcart reads that file to check prices at checkout
- put choices in `customFields`, separated by `|`, or use `[]` if there are none
- remove the `draft` line when it's ready

Stock is counted in the Snipcart dashboard, not here. When something runs out, add
`"soldOut": true` so the shop says so.

## Put it online

Cloudflare: Workers & Pages > create a **Pages** project > connect this GitHub repo.

- Build command: leave empty
- Build output directory: `Website`

After that, every push to `main` updates the site.

**Domain:** in the Pages project, open Custom domains and add it. Using the bare domain
(no `www`) means switching the domain's nameservers to Cloudflare. If the domain
has email on it, check that the MX and TXT records were copied over first.

## Open the store

1. Erik creates the Snipcart account, so he owns it. Test mode is free.
2. In Snipcart, set the default domain to the live site and connect a payment processor.
3. Put the **public test** key in `site.json` as `snipcartKey`. Never put a secret key in this repo.
4. Set shipping and taxes in Snipcart, and set stock for each product.
5. Delete the sample products. Place a test order, including one with a size and one
   for something out of stock.
6. Swap in the public live key.
