# crappy-action-figure.org

Personal site of 裘世綱 (Shih Kang Chiu), built with [Eleventy](https://www.11ty.dev/).
It was migrated from a WordPress static export; the URLs are kept. The look is a design layer
(`src/design/`, described in `DESIGN.md`) drawn over the old WordPress markup.

## Layout

```
content/                  ← the data: everything you write or upload
├── posts/                  blog posts, one Markdown file each: YYYY-MM-DD-slug.md
├── private/                password-protected posts (encrypted, see content/private/README.md)
├── pages/                  standalone pages: about, project pages, home (its ledger is in the front matter), random
├── media/YYYY/MM/          images, videos, 3D models, PDFs  → served at /media/…
└── _data/
    ├── site.json           site title, URL, author, footer, SEO defaults
    ├── menu.json           the navigation menu
    ├── categoryInfo.json   category names, cover banners, intro text, thumbnail shape
    └── redirects.json      extra old URLs to redirect (WordPress archives, CV links)

src/                      ← the code: how the data is turned into pages
├── _includes/layouts/      page templates (post, page, project, home, random, base)
├── _includes/partials/     header, menu, footer, post cards, pagination, …
├── pages/                  generated pages: category & tag listings, redirects, sitemap, 404
├── assets/                 css/, js/, fonts/, images/, vendor/  → served at /assets/…
├── design/                 the design layer: theme.css + theme.js and the scripts they load  → served at /design/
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
categories: [tech]
tags: [tech]
image: /media/2026/12/cover.jpg   # thumbnail in listings
excerpt: Optional text for listings; otherwise the start of the post is used.
---

Text in **Markdown**. HTML blocks (copied from the old WordPress editor) work too.
```

The URL is the file name without the date: `/my-post/`. Put its images in
`content/media/2026/12/`.

### Renaming a URL

Rename the file and add the old address to its front matter so links keep working:

```yaml
aliases: ["/old-url/"]
```

### Password-protected pages

Any post in `content/private/`, or any page with `protected: true`, is encrypted at build
time and shows a password prompt. See `content/private/README.md`.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it
to GitHub Pages. One-time setup in the GitHub repository:

1. Settings → Secrets and variables → Actions → add `SITE_PASSWORD`.
2. Settings → Pages → Source: **GitHub Actions**.
