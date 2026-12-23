# The design

White, black, greys; Times, with small mono labels; 1px lines. Strictly minimal, a bit of an old web page, the
cleverness in the details. Nothing fades or slides by itself: changes are hard cuts.

Three layers, none of which knows the others:

    src/design/home/        the home page
    src/design/page/        every inner page
    src/design/plain.css    the password prompt and the 404: a path home in the corner, one small framed box

Earlier rounds are in `drafts/` (not built); `drafts/round-5/theme/` is the first design whole: stretchable type, the
four absurd players, string headlines, the side column. `drafts/round-6/` has the layouts and home toys not chosen.

## The home page

One screen on a computer by composition: the statement across the top, the portrait in the middle, the whole site as a
tree on the right, the guestbook bottom left, contact and copyright bottom centre. An ordinary column on a phone.

- **The tree sorts** (`home/tree.js`): name by insertion sort, modified by merge sort, size by quicksort, every folder
  at once, each step shown.
- **The snake** (`home/snake.js`). An arrow key, W A S D, the space bar, or a click (a tap) on the portrait, lets it out (the four small arrows
  under the portrait are kept but not shown), and the whole page turns into blocks: the statement in big ones, the tree and the small print in single pixels,
  the portrait dithered. It eats whatever it runs over, part of a letter at a time (the guestbook too), and every bite
  with ink in it grows it one block, wearing that bite in negative. Holding the key it is going in makes it run. Biting
  itself, a click or Esc: Times again, with the bites cut out of it (the same ones, block for block) and the links
  working; the next snake goes on from there, and a new visit has the page whole. Nothing is said under the portrait.
  A bite belongs to the thing it is in, not to a place on the screen: a row of the tree keeps its bites when the tree is sorted.
  In the tree only ink is bitten, not the white around it: a date that turns up later where the snake has been is whole.
- **The bonsai** (`home/bonsai.js`, `home/bonsai/seasons.js`). The tree
  stands in the bottom right corner; its root, "crappy-action-figure.org/" (plain), is a seed: click it and a
  bonsai typed in Courier (after bonsai.sh), planted at the start of 2018 and growing slowly, grows in its place in two seconds. Or, above the sort, "b-tree": the site's tree is a balanced
  tree (every page at the same depth, as in a B-tree), the bonsai a bonsai tree. A click types it out to "bonsai tree",
  another to "balanced tree"; "b-tree" again whenever you come back (reload, another page or tab), till the first click. It stays put, the bonsai under it. It keeps the year: blossoms, butterflies and bees in spring;
  full leaves in summer; leaves turning and coming down in autumn, birds going over; bare wood and the dead leaves on
  the ground in winter. The weather is Taipei's, from Open-Meteo (no key; the years since 2018 from its archive, today live,
  kept a day in localStorage): rain on a day of 1 mm or more, a storm at 25 mm or a 40 km/h wind, snow on a day under
  10 °C that thaws in a few days, the day's wind in the breeze; without it, a weather of its own. The wood stays and grows a little taller every summer. In the wind
  the trunk and the main branches stand still, the twigs and leaves sway, slowly. A short line of days at its foot (a
  tick at each new year) takes it back to any day since. A day with a note has a blue butterfly (a link's blue) going
  round the tree, the note's title under the pointer; a click opens the note. It comes 0.3 s after the line of days
  stops, never while the bonsai grows up (`/design/home/bonsai/notes.json`, src/pages/notes-json.njk). `?days=N`, `?date=YYYY-MM-DD`, `?view=bonsai`.
  The toys of round 7 (glow, balloon, copier) are in `drafts/round-7/`.

## Inner pages

Colour: white, black, greys. Blue (`--link`, #0000ee, an old browser's) only for a link inside what was written;
everything else that can be clicked is black, underlined under the pointer.

Two kinds of inner page. A **page** (a project, a game, about) has a page of its own. A **blog collection** (a category
of `content/_data/categoryInfo.json`, at `/<slug>/`) prints its posts whole; they have no page of their own. Its
`type` says what its posts are: `gallery` (pictures and a few words), `photo` (one picture), `text` (words only).
There are no listing pages for projects and games: the home page and the menu link to each one.

`src/design/page/page.js` reads the markup into a small model and hands it to one layout of
`src/design/page/<folder>/N-name.js` + `.css`. Where a folder still has more than one, `?v=N` picks one, kept for the
tab; on localhost a row of numbers and the `[` `]` keys switch. At the moment every folder has one.

    text/      1 almanac    chosen. A frame a year: its days as dots, the written ones black, its notes as lines under them.
                            A year a page: /note/ the newest, /note/<year>/ the others, the years at the top, under the name
    gallery/   1 polaroid   chosen. One frame round the pictures and the words; centred, four across at most. Every
                            frame the same size: the name in two lines, three of words (whole lines), "more" opens
                            the rest over the picture
    photo/     1 big        chosen. Large squares, two across, nothing written
    page/      1 port       chosen. The page stands still and runs through one frame, whose right-hand line is the scrollbar.
                            Every block has its tag (fig. 1, § 1) on the line above it, and every block is the same
                            size (a picture's): longer words go on, a whole line at a time, in "§ 1 (cont.)"

A click on a picture in a gallery or photo layout opens the viewer (page.js `viewer`): white, grown out of the
picture, walking through the post's (or the page's) pictures. The posts in `photo` and `note` whose file names start
with `sample-` (`placeholder: true`) are stand-ins: replace them with real ones. The notes since 2018 in
`content/posts/sample-notes/` (short tips, each title after its tag: la, math, cs, hci, linux, gd, cg, bio, maker; a topic
for a run of days, others in between) are stand-ins too: the folder goes as a whole.

The home page has a guestbook in the bottom-left corner (`guestbook` in `content/pages/home.md`). Our own
(`home/guest.js`): the entries, newest on top, and one line under them to sign on: a name, something to say, Enter. No
account. The entries are kept by a small Cloudflare Worker with a D1 database, in `guestbook/` (its README says how
to put it online, and how to take an entry out); its address goes in `home.md` as `guestbook.api`. While that is
empty the box is a Chatango chat box instead (group `caforg`; its id and colours, from Chatango's embed code, are in
`home.md` too): once our own is online, the Chatango lines in `home.md`, `home.njk` and `home.css` can go.

## Files

    content/pages/home.md               home: statement, portrait, the tree's entries, contact, guestbook (data)
    src/_includes/layouts/home.njk      home markup (works without JS: an ordinary page)
    guestbook/                          the guestbook's server: a Cloudflare Worker (not part of the build)
    src/_includes/lock-screen.html      the password prompt (read when the server starts: restart after a change)
    src/pages/404.njk

## Known limits

- Without JavaScript the inner pages are the plain old markup, by design.
- Reduced motion: sorting jumps instead of animating.
- Tested in headless Chrome at desktop and phone sizes (touch emulated), not on real phones, Safari or Firefox.
