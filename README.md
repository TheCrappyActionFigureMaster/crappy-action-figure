# crappy-action-figure.org

Personal site of 裘世綱 (Shih Kang Chiu), built with [Eleventy](https://www.11ty.dev/).
It was migrated from a WordPress static export; the URLs are kept. The look is a design layer
(`src/design/`, described in `DESIGN.md`) drawn over the old WordPress markup.

## Layout

```
content/                  ← the data: everything you write or upload
├── posts/                  blog posts, one Markdown file each: YYYY-MM-DD-slug.md
├── private/                password-protected posts (encrypted, see content/private/README.md)
├── pages/                  standalone pages: about, project pages, home (its ledger is in the front matter)
├── media/YYYY/MM/          images, videos, 3D models, PDFs  → served at /media/…
└── _data/
    ├── site.json           site title, URL, author, footer, SEO defaults
    ├── menu.json           the navigation menu
    ├── categoryInfo.json   categories: name, `type` (gallery, photo, text), intro, share picture; `protected: true` encrypts it
    └── redirects.json      extra old URLs to redirect (WordPress archives, CV links)

src/                      ← the code: how the data is turned into pages
├── _includes/layouts/      page templates (page, project, home, base)
├── _includes/partials/     header, menu, footer, design tags
├── pages/                  generated pages: blog collections (one per category, at /<slug>/), redirects, sitemap, 404
├── assets/                 css/, js/, fonts/, images/, vendor/  → served at /assets/…
├── design/                 the design: home/, page/ (inner pages), plain.css (lock screen, 404)  → served at /design/
├── lib/                    build helpers (filters, page encryption)
└── static/                 CNAME, .nojekyll

scripts/vault.mjs         lock/unlock the private posts
eleventy.config.js        build configuration
```

## Working on the site

```sh
npm install
echo 'SITE_PASSWORD=…' > .env   # needed to build the protected pages
npm start                        # local preview at http://localhost:8080
npm run build                    # writes the site to _site/
```

### Writing a post

Create `content/posts/2026-12-31-my-post.md`:

```markdown
---
title: My post
date: 2026-12-31T10:00:00+00:00
categories: [note]
---

Text in **Markdown**. HTML blocks (copied from the old WordPress editor) work too.
```

A post has no page of its own: its category prints it whole, newest first, `perPage` (site.json) to a page. Its
address is `/note/#my-post` (the file name without the date), and `/my-post/` redirects there. How it looks
depends on its category's `type`: `gallery` (pictures and a few words), `photo` (one picture), `text` (words only). Put its images in
`content/media/2026/12/`. Where a post has several pictures, a short line right after them becomes their caption.

Projects are the opposite: one file each in `content/pages/` (`layout: project`), one page each, linked from the
home page (`content/pages/home.md`, the ledger) and the menu (`menu.json`). There is no listing of them.

### Renaming a URL

Rename the file and add the old address to its front matter so links keep working:

```yaml
aliases: ["/old-url/"]
```

### Password-protected pages

Any post in `content/private/` (its category must be `protected` in `categoryInfo.json`, or the build stops), or any page with `protected: true`, is encrypted at build
time and shows a password prompt. See `content/private/README.md`.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it
to GitHub Pages. One-time setup in the GitHub repository:

1. Settings → Secrets and variables → Actions → add `SITE_PASSWORD`.
2. Settings → Pages → Source: **GitHub Actions**.
