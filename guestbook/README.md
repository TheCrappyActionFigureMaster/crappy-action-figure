# guestbook

The home page's guestbook: a visitor types a name and a line, no account. The page is static, so the entries live in a
small Cloudflare Worker (`worker.js`) with a D1 database (`schema.sql`). Both fit Cloudflare's free plan. This folder
is not part of the Eleventy build.

## Putting it online (once)

A free Cloudflare account is needed: <https://dash.cloudflare.com/sign-up>. Then, in this folder:

```sh
cd guestbook
npx wrangler@3 login                                              # 1. opens the browser: allow it
npx wrangler@3 d1 create guestbook                                # 2. prints a database_id: paste it into wrangler.toml
npx wrangler@3 d1 execute guestbook --remote --file=schema.sql    # 3. makes the table
npx wrangler@3 secret put ADMIN_KEY                               # 4. asks for a password of your own: it deletes entries
npx wrangler@3 deploy                                             # 5. prints the address, https://guestbook.<you>.workers.dev
```

Put that address in `content/pages/home.md` as `guestbook.api`, then build and push the site as usual.

(`wrangler@3` because this repo runs on Node 18; with Node 20 or newer plain `wrangler` works too.)

## Taking an entry out

On the home page, open the browser console once and type `localStorage.guestKey = 'the ADMIN_KEY'`. From then on, in
that browser only, every entry has a small × after its date.

Or from a terminal: `curl -X DELETE -H "Authorization: Bearer <ADMIN_KEY>" https://guestbook.<you>.workers.dev/<id>`.

## Trying it at home

```sh
npx wrangler@3 d1 execute guestbook --local --file=schema.sql
npx wrangler@3 dev                                                # http://localhost:8787
```

and set `guestbook.api` to `http://localhost:8787` while `npm start` runs.

## Changing the rules

The limits are the constants at the top of `worker.js` (lengths, 20 s between entries, 20 a day from one address, 200
an hour in all). After a change: `npx wrangler@3 deploy`.
