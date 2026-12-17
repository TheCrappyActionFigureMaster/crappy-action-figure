# 11 — Brutalist, one screen

The owner's pick from the first ten, combined: the look of **05 Brutalist Elastic**, a player bar at the
bottom of every page (first the era seek bar of **04**; now four absurd players, see below), the visible
sorting of **07 Index of**, the rubber type of 05 made louder, and the
string letters of the old p5 home page on every headline. Plus one hard rule: **nothing scrolls.**

## Layout: one screen, and nothing cut in half

The owner first asked for no scrolling at all; long pages were split into screens and turned like a book.
In practice that cut paragraphs and pictures in half, so inner pages now work like this:

- **Wide screens** (≥ 900 × 540): every page is still one screen. On the left, fixed, a side column with
  the headline (strung), the date, and the page's **chapters** (its section headings, h1-h3, listed by
  `design/pages.js`; the one being read is marked with →). On the right, the article, which scrolls on its
  own between the two fixed lines. Click a chapter, or use the bar's `← 2 / 5 →` (or ← →), to jump.
  The wheel anywhere scrolls the article; Space / Page Up / Down / Home / End work without clicking in it.
- **Phones**: an ordinary page that scrolls between the masthead and the bar; the bar's arrows jump chapters.
- **Contact sheet:** a post that is mostly photographs (≥ 6 pictures, under 40 words per picture) shows them
  in narrow columns (≈ 220 px; 2 on a phone), many to a screen. Click one: the site's lightbox opens it.

The home page is one screen by composition: the statement across the top, the portrait dead centre, the
whole site as one sortable index on the right, the ways to reach him and the copyright at the bottom centre.

## The three interactions

1. **The play button is never a play button** (`design/play.js` + `design/play-*.js/.css`). The bar at
   the bottom of every page looks like a player stopped at the end of a clip: `▶ ───● 20:26 / 20:26`. On
   every page load one of four is picked at random (never the same twice in a row; `?play=<name>` forces one):
   - **jumprope** — ▶ and two invisible kids swing the timeline; the dog has to jump it (Space / click / tap).
   - **blind** — the knob is the pull cord of a roller blind: pull it up and the page rolls up over its own
     source code; let go and it falls back down by itself (there is no catch).
   - **ghost** — ▶ replays *you*: a ghost cursor redoes everything you did on this page, at double speed.
   - **statues** — ▶ starts Red Light, Green Light: while your mouse is still, one to three words at a time
     waddle a few steps towards it and stop dead; move the mouse and whoever was walking is caught.
2. **Visible sorting** (`design/sort.js`). The home index headers (Name / Kind / Modified / Size) and
   "Sort by Date / Title" on archives really sort, step by step: insertion, bubble, merge and quicksort,
   with the comparisons and moves counted (in the bar on the home page, under the list on archives) and an
   optional `[♪]`. The headers are drawn as controls: red, underlined, ⇅; black-on-red under the hand; the
   column in charge is a black block with ↑ or ↓. On archives the date order is the order WordPress filed
   the posts in (password-protected posts carry no date).
3. **Rubber type, louder** (`design/theme.js` §4). Press any big word and drag: it stretches (much further
   than in 05), rings longer on release, and every word nearby sways from the shock. Past ~80 % of the
   screen it trembles, then **tears**: the letters fly loose, bounce off the window edges and the bar, and
   are reeled home on springs.
4. **Strung headlines** (`design/strings.js`). Every page headline (and "Locked 已上鎖", and 404) is drawn as
   vertical strings, cut from the real glyphs column by column. Sweep the mouse through it: the strings are
   picked up, carried, and slip off and twang — the old CHIU sketch, for any text in any script. A wrong
   password and the 404 strum them by themselves.

## Inner pages

Colour: white, black, greys. Blue (`--link`, #0000ee, an old browser's) only for a link inside what was written;
everything else that can be clicked is black, underlined under the pointer.

Two kinds of inner page. A **page** (a project, a game, about) has a page of its own. A **blog collection** (a category
of `content/_data/categoryInfo.json`, at `/<slug>/`) prints its posts whole; they have no page of their own. Its
`type` says what its posts are: `gallery` (pictures and a few words), `photo` (one picture), `text` (words only).
There are no listing pages for projects and games: the home page and the menu link to each one.

`src/design/page/page.js` reads the markup into a small model and hands it to one layout of
`src/design/page/<folder>/N-name.js` + `.css`. Where a folder still has more than one, `?v=N` picks one, kept for the
tab; on localhost a row of numbers and the `[` `]` keys switch.

    text/      1 ledger     chosen. One frame round the list, hairlines between, the years as bands; small type;
                            an open post's words close inside the frame
    gallery/   1 polaroid   chosen. One frame round the pictures and the words; centred, four across at most
    photo/     1 big        large squares, nothing written       } centred, four across at most;
               2 mat        each square in a white mat in a frame } still to choose
               3 label      framed, with number, name, day        }
    page/      1 tag        in use: every block framed alike, pictures too, a caption inside its frame, and a tag on
                            the top line: fig. 1, 2… for pictures, § 1, 2… for words. Other frame styles (same
                            script, CSS only), still to compare:
               2 boxed      the same frames, no tags
               3 window     an old window: striped title bar with a close box, a hard shadow
               4 crop       no box: crop marks at the corners, as on a printer's proof

A click on a picture in a gallery or photo layout opens the viewer (page.js `viewer`): white, grown out of the
picture, walking through the post's (or the page's) pictures. The posts in `photo` and `note` whose file names start
with `sample-` (`placeholder: true`) are stand-ins: replace them with real ones.

Once chosen, delete the other layouts and trim `LAYOUTS` in `page.js`.

The home page has a guestbook in the bottom-left corner (`guestbook` in `content/pages/home.md`): a Chatango chat box,
as on littlewren.neocities.org. Until a Chatango group name is filled in, it is not shown. Earlier rounds are in `drafts/`
(`page-layouts/`, `page-layouts-2/`, `category-layouts/`, `category-layouts-2/`; not built). The older side column
(`pages.js`, the `?read=` variants, the WordPress stylesheets) now only serves the lock screen, or nothing.

## Files

    content/pages/home.md               home: statement, portrait, the ledger rows, contact links (data)
    src/_includes/layouts/home.njk      home markup (works without JS: an ordinary page)
    src/pages/404.njk
    src/_includes/partials/design-theme.njk   the two tags that load the layer (base layout, home, 404; lock screen has its own copy)
    src/design/theme.css    look, the two fixed lines, home, side column and reading pane, contact sheet, lock screen
    src/design/theme.js     masthead, bar, page repairs, rubber engine (+ tearing, shock), meter; loads the rest
    src/design/pages.js     side column + reading pane: headline, chapters, following the reader, keys and wheel
    src/design/play.js      picks this page's player at random and loads it
    src/design/play-*.js    the four players (jumprope, blind, ghost, statues), each with its own .css
    src/design/strings.js   string headlines
    src/design/sort.js      the sorting algorithms and their player

## Known limits

- Without JavaScript the site is ordinary scrolling pages (restyled), by design.
- The 3D model on About and YouTube embeds keep their own sizes, capped at one screen.
- Headlines smaller than 34 px stay plain type: too few strings to draw a letter.
- Reduced motion: no tearing, no shock, no strings motion; sorting jumps instead of animating; each player has a calmer version.
- Tested in headless Chrome at 1280×800 and 390×844 (touch emulated), not on real phones, Safari or Firefox.
