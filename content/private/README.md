# Private posts

Password-protected posts. Only the encrypted `*.md.enc` files are committed; the
decrypted `*.md` files are gitignored.

- `npm run unlock` decrypts them so you can edit (also runs automatically before every build)
- `npm run lock` encrypts your edits back into `*.md.enc` — commit those
- `npm run vault:status` shows which files have unsaved edits

The password is read from `SITE_PASSWORD` (environment variable or a `.env` file in the
project root). It is the same password visitors type to open these posts on the site.

To add a private post, create `YYYY-MM-DD-slug.md` here (same front matter as a normal
post) and run `npm run lock`.
