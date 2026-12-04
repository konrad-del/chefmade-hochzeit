# Chefmade Hochzeit — launch-ready static one-pager

Planned live address: **https://hochzeit.chefmade.de/**

**TODO (engineering / CTO):** `https://chefmade.de/wedding` should **301-redirect** to `https://hochzeit.chefmade.de/`. This folder is a static, launch-ready copy of the English wedding page. Do not deploy it without a review.

The working mockup (with placeholders, the Mockup badge, and concept files) is unchanged in `/workspace/wedding-v2/`.

## Preview locally

```bash
cd /workspace/chefmade-hochzeit
python3 -m http.server 8768 --bind 127.0.0.1
# open http://127.0.0.1:8768/
```

- Main page: `index.html` (English, Option C full-bleed hero titled “Wedding Catering”, sample reviews under the hero, region chef section, included-v2 “What’s included” with hover explanations, optional extras as an accordion behind `addonrows`, filled case study, final calendar CTA)
- Hero + reviews shot: `/?shot=top` (pauses the marquee; caps the hero to the original 1440×900 fold height)
- Full-page screenshot helper: `/?shot=full` (caps the hero height so a tall window does not stretch `100vh`)
- “What’s included” section only: `/?shot=inkl` (forces the cards into their visible state)
- Case study section only, forced on: `/?shot=case`

### Region URLs for ads

The hero title stays “Wedding Catering” when no region is set. These URLs preselect a region on load and change the hero title to “Wedding Catering in {region}”:

- `https://hochzeit.chefmade.de/?region=copenhagen` — Copenhagen & Zealand (DK)
- `https://hochzeit.chefmade.de/?region=aarhus` — Aarhus & East Jutland (DK)
- `https://hochzeit.chefmade.de/?region=odense` — Odense & Funen (DK)
- `https://hochzeit.chefmade.de/?region=berlin` — Berlin & Brandenburg (DE)
- `https://hochzeit.chefmade.de/?region=hamburg` — Hamburg & Norddeutschland (DE)
- `https://hochzeit.chefmade.de/?region=munich` — München & Oberbayern (DE)
- `https://hochzeit.chefmade.de/?region=rhineland-ruhr` — Rheinland & Ruhrgebiet (DE)
- `https://hochzeit.chefmade.de/?region=rhine-main` — Rhein-Main & Rhein-Neckar (DE)

Hash equivalents also work, e.g. `#region-copenhagen` or `#region-rhine-main`. Unknown or missing values leave the generic title. **`?region=aalborg` is retired:** Aalborg & North Jutland is no longer a region, so that key now behaves like an unknown value (generic title, first region shown). Update any Ads URL that still uses it. The region list lives in one JS array, `window.WEDDING_REGIONS` in `js/app.js`; each entry has an `id`, a `market` (`dk` or `de`) and its chefs.

### Market switch (`window.MARKET`)

Eventually there will be one chefmade.dk page (Danish chefs) and one chefmade.de page (German chefs). They differ only in the reviews, “Our favourite wedding chefs in …” and “One wedding, start to finish”. For now everything is on one page. Those blocks carry `data-market="dk"` or `data-market="de"`:

- the reviews strip (`dk`: the current sample reviews are Danish; a German set does not exist yet)
- the region pills (grouped as Denmark / Germany), the pill groups, the panels and every chef card
- the “One wedding, start to finish” case study (`dk`: Oliver / Aarhus) and the calendar CTA band right after it (`dk`, so a `de` page does not show two CTA bands in a row)

`window.MARKET` is set in the inline head script and defaults to `"all"` (both markets visible, region pills grouped under “Denmark” and “Germany”). `?market=dk`, `?market=de` and `?market=all` are test hooks. With `dk` or `de` set, CSS hides every `data-market` block of the other market before first paint, the other market's region pills go with them, the group labels are dropped, and a `?region=` of the other market falls back to the first region of the market. **It stays `"all"` for now.** Later: derive it from the hostname (chefmade.dk gives `dk`; chefmade.de and hochzeit.chefmade.de give `de`) in the same head script. The live-hostname guard is independent: placeholders stay hidden on hochzeit.chefmade.de whatever the market.

## Feature flags

Placeholder blocks stay in the HTML so they can be switched back on later, but visitors never see them until a flag is set to `true` **and** the bracketed copy has been replaced with real text.

The source of truth is `window.FEATURES` in the inline `<head>` script (mirrored at the top of `js/app.js`):

```js
window.FEATURES = {
  reviews: true,      // review marquee directly under the hero (sample reviews on staging)
  pricing: false,     // price and guest-range band
  casestudy: true,    // “One wedding, start to finish” bento in #einblicke
  faq: false,         // whole FAQ (questions without answers looked odd)
  addons: false,      // leftover form extras chips (the enquiry form has been removed)
  addonrows: true,    // “Make it yours” divider + Guest favourites / Around the venue accordion
  regionchefs: true,  // “Our favourite wedding chefs” section under the reviews
  webinar: false,     // “Free wedding webinar” link; stays off until a real URL exists
  email: false,       // [email] in the CTA and footer
  langtoggle: false,  // EN | DE | DA (DE and DA are still unwired placeholders)
  stagingPlaceholders: true  // allow sample reviews, placeholder chef cards, and leftover [brackets]
}
```

`reviews` is on for **staging only**, with six realistic but clearly fictional sample reviews (couple first names, city, short quote, five stars). An HTML comment in the markup reads `SAMPLE REVIEWS: replace with real ones before launch`. The cards stay on `data-placeholder`, so the live-hostname guard hides the whole strip on `hochzeit.chefmade.de`. **Replace them with real reviews, or set `reviews` to `false`, before a public launch.**

A live-hostname guard in the head script sets `stagingPlaceholders` to `false` and adds `html.hide-placeholders` whenever `location.hostname === 'hochzeit.chefmade.de'`. Elements marked `data-placeholder` (the sample reviews, placeholder chef cards, the Guest favourites / Around the venue block, leftover `[Month Year]` / `[Quote]` / `[Rating]`, and the webinar link) are then hidden with CSS before first paint, even if the feature flags are left on by mistake. A reviews strip that only contains placeholder cards is hidden in full. A placeholder-only `#einblicke` section would also be hidden in full; the case study now has real cards, so it stays visible on live, with only the leftover bracketed fields hidden.

`addonrows` is on for **staging only**. It reveals the “Make it yours” divider and a minimalist accordion of optional extras (Wine pairing, Oyster station, Live station, Dessert table, Service staff, Tableware & décor, Premium venues, Event styling, Event photography). Guest favourites is a two-column row with the list on the left and a cake photograph on the right; Around the venue is the mirror, with a set-table photograph on the left and the list on the right. On a small screen each block stacks with the image above the list. The accordion behaviour is unchanged. The whole block is still `data-placeholder`, so it never shows on `hochzeit.chefmade.de`. **Sign off the copy, or set `addonrows` back to `false`, before a public launch.**

`regionchefs` is on. Every region lists its real chef cards: a big photo (food or the chef at work), a round profile image over its lower edge, the chef name, the menu name, the courses and the price per person. The menu sits below the photo on a dark panel (cream text on `#111`), because menus of five to eight long courses do not stay legible over a photograph. Desktop shows the cards side by side (a single card is centred); on a small screen the row is a horizontal swipe. All the made-up sample chefs from the previous round are gone; only real data is used.

- **DK (menus from Konrad's brief, in their original language, prices as “… kr. pr. person”):** Copenhagen & Zealand: Davide & Aaron (“Italian Style”, 800) and Nikolaj (“Den store essentielle oplevelse”, 1295). Aarhus & East Jutland: Mark (“Lækker 3 retters menu”, 500) and Niklas (“Bryllupsmenu”, 700, the same card as in Odense). Odense & Funen: Niklas and Mikkel.
- **Mikkel (Odense chef 2) is missing:** the brief gave no menu or image source. His card is a `data-placeholder` shell, so it shows on staging but is hidden on hochzeit.chefmade.de, where Odense then shows Niklas alone.
- **DE (one chef per region, as featured on the chefmade.de/private-dining/<region> page; menu name, courses and price as shown there, in German):** Berlin & Brandenburg: Matias Diaz Silva (“EXPERIENCE KLEIN”, ab 145 € pro Person). Hamburg & Norddeutschland: Flemming Borgwardt (“Seasonal Menu – 5 Gänge”, ab 220 € pro Person). München & Oberbayern: Juli (“Eat Different. Gourmet Tasting Menü”, ab 170 € pro Person; the menu page itself says “Signature Tasting Menü” and 160 EUR / Person). Rheinland & Ruhrgebiet: Jakob (“Essenz des Herbstes”, ab 155 € pro Person). Rhein-Main & Rhein-Neckar: Antoine (“Mediterrane Fine-Dining Reise”, ab 117 € pro Person).
- Images live in `assets/img/chefs/` (`<chef>-avatar.webp` about 240 px, `<chef>-big.webp` up to 1200 px wide).
- On the live hostname the placeholder cards are hidden. If a selected region then has no visible chef, the chef row is hidden and a small “Talk to our wedding experts” calendar CTA is shown instead. If every card were a placeholder, the whole section would hide on live.

`webinar` is **off**. The “Free wedding webinar” link sits next to the calendar CTAs with `href="[Webinar link]"` and `data-placeholder`. Turn the flag on and drop `data-placeholder` only when a real URL exists.

`casestudy` is on. `#einblicke` is filled with a real wedding: chef Oliver Bendi (no Michelin star, `data-michelin="false"`), couple Kristian & Julia, venue “Private villa, Aarhus”, the translated menu, and “DKK 985 per person” with the included list. `[Month Year]`, `[Quote]` and `[Rating]` stay behind `data-placeholder`. `[Guests]` and `[€ total]` are kept in the markup but hidden. A second chef (`[Chef name 2]`) is hidden by default. Do not set `data-michelin="true"` unless that restaurant really holds a Michelin star.

To simulate the live guard on staging, open `/?hostname=hochzeit.chefmade.de`. That hook can only turn the guard on; it cannot turn it off on the real hostname.

Each block is marked `data-feature="<flag>"` and ships with the `hidden` attribute. A short blocking script at the end of `<body>` un-hides a block only when its flag is `true`. CSS `[data-feature][hidden] { display: none !important; }` is in the `<head>` so flagged blocks never flash, even if a utility `display` rule would otherwise win.

To restore a block later: add the real copy, set the matching flag to `true` in the head script (and keep `js/app.js` reading `window.FEATURES`), then check the page.

The six “Always included” cards are always visible: Consultation & planning, Your personal menu, Tasting beforehand, Professional service, Logistics & timeline, and Backup plan. Each card shows the photo (or the cream Backup plan tile) plus the title and a gold “Included” badge. On hover (desktop) and tap or focus (mobile and keyboard) the image darkens and a short explanation fades in. Consultation & planning also has a “Free & non-binding” badge and a “Book a free consultation” button to the calendar link below. A scroll fade-in is used; any `?shot` parameter freezes it so screenshots render fully.

The primary CTA, “Talk to our wedding experts”, opens `https://calendar.app.google/d9tpBwHNuPxtKbaC8` in a new tab. It is used on the hero, after What’s included, after the case study, and in the final section. A “Free wedding webinar” link sits next to it, behind `webinar: false`.

The three-step enquiry form (“Tell us about your wedding”) has been **removed** from the page. Links that used to go to `#anfrage` now go to the calendar URL. `buildHandoffUrl()` is still in `js/app.js` and was not edited; with the form gone it has no remaining caller in the UI. The CTO can delete the function and the rest of the form-handoff path when ready. Tracking params are still captured into `localStorage` on landing (`chefmade_wedding_tracking`).

## Oliver Bendi photo

The portrait used on the case study and the Aarhus chef card is `assets/img/oliver-bendi.webp`, taken from Oliver’s Chefmade profile (`https://chefmade.dk/oliver-bendi`). This text-only patch cannot include the binary file; copy `oliver-bendi.webp` into `assets/img/` when applying the patch.

- Profile page: https://chefmade.dk/oliver-bendi
- Official avatar (224×224 crop): https://fra1.digitaloceanspaces.com/chefspace/media/cache/74/32/7432c13524554051b26ecd8675d0c0ca.jpg
- Same photograph, wider gallery crop used on the page (374×256): https://fra1.digitaloceanspaces.com/chefspace/media/cache/53/3c/533ca57694171b3f091b2ad18eb45c97.jpg

Included-card and hero photographs are the existing Chefmade CDN assets already in `assets/img/`, originally from https://chefmade.dk/wedding (fra1.digitaloceanspaces.com/chefspace). `tailored-menu.webp` on that page is an 81×81 icon, not a photograph, so it was not added. No higher-resolution original of Oliver’s portrait was published on the profile page; the 374×256 crop is the largest face photo available there.

## gclid / tracking handoff

On landing, `gclid`, `gbraid`, `wbraid` and `utm_*` query params are still copied into `localStorage` (`chefmade_wedding_tracking`). The enquiry form that used to build a `/dinings/create` URL is no longer on the page, so that handoff is currently unused. `buildHandoffUrl()` itself is unchanged.

**TODO (engineering / CTO):** The form UI is gone; decide whether to remove `buildHandoffUrl` and the leftover form helpers from `js/app.js`.

## Copy / design rules used

- **English first** (`html lang="en"`). Informal *you / your*.
- Language toggle is **EN | DE | DA** (EN active) but hidden until `langtoggle` is true. It is not wired up. Section strings for “What’s included” live in `js/app.js`: English in `I18N.en`, German in `I18N.de` (IMMER / INKLUSIVE, GÄSTE- / LIEBLINGE, RUND UM / DIE LOCATION, Optional, Mehr erfahren, and the item titles). Case-study strings are in the same objects (e.g. DE: “Eine Hochzeit von A bis Z”, “Menü”, “Preis”, “pro Person”, “Gäste”). `I18N.da` uses `[DA]` placeholders only — no Danish copy was invented.
- No “100,000 guests”, no “Michelin-level”, no “<24h”, no Michelin mention.
- No Mockup badge. The footer is `© Chefmade ApS` plus the year.
- The word “Included” is only used for the six confirmed items: Consultation & planning, Your personal menu, Tasting beforehand, Professional service, Logistics & timeline, Backup plan.
- Trust line: `1,000+ weddings · 5.00 (Trustpilot)` (period, with a thousands comma). Use exactly “1,000+ weddings”.
- Contact: phone and WhatsApp `+49 15510 915140`. No email until a real address is confirmed (`info@chefmade.dk` is wrong for this page).

## What’s on the page

Kept: Option C hero (full-bleed `wedding-plan.webp`, no plating frame, title “Wedding Catering”, no photo caption), the sample-review carousel directly under the hero, the “Our favourite wedding chefs” region section, the three benefit tiles (moved to sit just before How it works), the problem / promise section (four questions on the left, no “The problem” heading; a visually hidden “Common worries about wedding catering” heading remains for accessibility), the included-v2 “What’s included” section (hover explanations, plus the cream optional accordion via `addonrows`), the case-study bento in `#einblicke` (“One wedding, start to finish”, via `casestudy`, now filled with Oliver Bendi / Kristian & Julia), how-it-works, the final calendar CTA with phone / WhatsApp, and the footer.

Hidden behind flags (see above): price band, FAQ, leftover form extras (`addons`), the webinar link, contact email, language toggle, sample reviews, placeholder chef cards, and the optional extras block on the live hostname.

## Shots

Renders from this folder:

- `shots/top-desktop.png` — hero plus the full reviews carousel, 1440×~1300 (`?shot=top`)
- `shots/top-mobile.png` — hero plus the carousel, 390 wide (`?shot=top`)
- `shots/hero-compare.png` — original Option C hero (`hero-c.html`) on the left, the new English hero on the right
- `shots/casestudy-desktop.png` — case study only, 1440 wide (`?shot=case`)
- `shots/casestudy-mobile.png` — case study only, 390 wide (`?shot=case`)
- `shots/full-desktop.png` — full page, 1440 wide (`?shot=full`)
- `shots/problem-desktop.png` — problem / promise section, 1440 wide, with ~100px of the reviews carousel above (`?shot=problem`)
- `shots/problem-mobile.png` — problem / promise section, 390 wide (`?shot=problem`)
- `shots/included-v2-main-desktop.png` — “What’s included” on the main page, 1440 wide (`?shot=inkl`)
- `shots/included-v2-main-mobile.png` — “What’s included” on the main page, 390 wide (`?shot=inkl`)
- `shots/dec1-full-desktop.png` — full page, 1440 wide (`?shot=full`)
- `shots/dec1-full-mobile.png` — full page, 390 wide (`?shot=full`)
- `shots/dec1-hero-aarhus.png` — hero with `?region=aarhus&shot=top`
- `shots/dec1-regions.png` — region chef section
- `shots/dec1-included-hover.png` — included cards with one card in the hover state
- `shots/dec1-addons-open.png` — optional extras with one row expanded
- `shots/dec1-casestudy.png` — case study
- `shots/dec1-final-cta.png` — final CTA
- `shots/dec1-live-guard.png` — `?hostname=hochzeit.chefmade.de`, confirming sample reviews and placeholders are hidden
- `shots/r2-hero-default.png` — hero, default title, 1440 wide
- `shots/r2-hero-aarhus.png` — hero with `?region=aarhus`
- `shots/r2-regions-aarhus-desktop.png` — Aarhus region, 1440 wide
- `shots/r2-regions-copenhagen-desktop.png` — Copenhagen region, 1440 wide
- `shots/r2-regions-aarhus-mobile.png` — Aarhus region, 390 wide
- `shots/r2-regions-copenhagen-mobile.png` — Copenhagen region, 390 wide
- `shots/r2-live-guard.png` — `?hostname=hochzeit.chefmade.de` (Aarhus shows Oliver only; Copenhagen shows the calendar CTA)
- `shots/r3-regions-aarhus-desktop.png` — Aarhus region, 1440 wide, sample chef plus Oliver
- `shots/r3-regions-copenhagen-desktop.png` — Copenhagen region, 1440 wide, two sample chefs
- `shots/r3-regions-aarhus-mobile.png` — Aarhus region, 390 wide
- `shots/r3-regions-copenhagen-mobile.png` — Copenhagen region, 390 wide
- `shots/r3-live-guard.png` — `?hostname=hochzeit.chefmade.de`, Copenhagen fallback CTA
- `shots/r3-live-guard-aarhus.png` — live guard with `?region=aarhus`, Oliver only
- `shots/r3-addons-desktop.png` — optional extras with Guest favourites and Around the venue photo rows, 1440 wide
- `shots/r3-addons-mobile.png` — optional extras, 390 wide
- `shots/dkde-chefs-<region>-desktop.png` / `-mobile.png` — region section for copenhagen, aarhus, odense, berlin (desktop also for hamburg, munich, rhineland-ruhr, rhine-main)
- `shots/dkde-market-dk-*.png` / `dkde-market-de-*.png` — `?market=dk` and `?market=de`
- `shots/dkde-live-guard*.png` — `?hostname=hochzeit.chefmade.de` for odense, copenhagen and berlin

## Package

`/workspace/hochzeit-chefmade-v2-launch.tar.gz` contains this folder without `shots/`.
## Staging notes (remove at launch)

This copy is hosted as a **non-indexed staging app** (`chefmade-hochzeit-staging`) on DigitalOcean App Platform. It must not be indexed, and the custom domain `hochzeit.chefmade.de` is not attached yet.

Staging-only changes, **remove before go-live**:

- `<meta name="robots" content="noindex,nofollow">` on every HTML page
- `robots.txt` with `User-agent: *` / `Disallow: /`

The source is a separate GitHub repo (`konrad-del/chefmade-hochzeit`), not the gift-card repo, so a push here cannot rebuild gavekort or gutschein.

Do not attach the live domain, add DNS, or switch on the `/wedding` 301 until Konrad confirms launch.
