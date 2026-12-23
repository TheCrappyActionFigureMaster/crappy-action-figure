// Eleventy configuration.
//   content/  the site's data: posts, pages, media and _data/*.json
//   src/      the code: layouts, listing pages, styles, scripts
import fs from 'node:fs';
import { PROTECTED_MARKER, protectPage } from './src/lib/protect.js';
import * as filters from './src/lib/filters.js';

const POST_GLOBS = ['content/posts/*.md', 'content/posts/sample-notes/*.md', 'content/private/*.md'];   // sample-notes: stand-ins, to go
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

/**
 * Every blog collection: a category of content/_data/categoryInfo.json, at /<slug>/ (or its `url`). Its posts have no
 * page of their own; it prints them whole, newest first, `perPage` (site.json, by type) to a page; a `text` one a year
 * to a page (/<slug>/ the newest year, /<slug>/<year>/ the others).
 * Its `type` (gallery, photo, text) picks the design: src/design/page/<type>/. Projects and games are plain pages
 * (content/pages), linked one by one from the home page and the menu; there is no listing of them.
 */
function listings(api, site) {
  const posts = api.getFilteredByGlob(POST_GLOBS).sort((a, b) => b.date - a.date);
  const categoryInfo = readJson('content/_data/categoryInfo.json');
  const slugs = new Set([...Object.keys(categoryInfo), ...posts.flatMap(p => p.data.categories || [])]);
  const blogs = [...slugs].map((slug) => {
    const info = categoryInfo[slug] || { name: slug };
    const items = posts.filter(p => (p.data.categories || []).includes(slug));
    // The listing prints whole posts, so one private post in a public category would publish it.
    const leak = !info.protected && items.find(p => p.data.protected);
    if (leak) throw new Error(`${leak.inputPath} is private, but its category "${slug}" is not "protected" in content/_data/categoryInfo.json.`);
    return { ...info, kind: info.type || 'gallery', slug, label: info.label || info.name, baseUrl: info.url || `/${slug}/`, items };
  });
  return blogs.filter(list => list.items.length).flatMap((list) => {   // an empty collection gets no page
    if (list.kind === 'text') {                                           // words only: a year a page, the newest first
      const years = [...new Set(list.items.map(p => p.date.getFullYear()))];
      const urls = years.map((y, n) => (n ? `${list.baseUrl}${y}/` : list.baseUrl));
      return years.map((y, i) => ({
        ...list,
        count: list.items.length,
        items: list.items.filter(p => p.date.getFullYear() === y),
        pageNumber: i + 1,
        pages: urls,
        pageNames: years.map(String),
        url: urls[i],
      }));
    }
    const size = site.perPage[list.kind] || 9, total = Math.max(1, Math.ceil(list.items.length / size));
    return Array.from({ length: total }, (_, i) => ({
      ...list,
      count: list.items.length,
      items: list.items.slice(i * size, (i + 1) * size),
      pageNumber: i + 1,
      pages: Array.from({ length: total }, (_, n) => (n ? `${list.baseUrl}page/${n + 1}/` : list.baseUrl)),
      url: i ? `${list.baseUrl}page/${i + 1}/` : list.baseUrl,
    }));
  });
}

export default function (eleventyConfig) {
  const site = readJson('content/_data/site.json');

  // Private post sources are gitignored but must still be built.
  eleventyConfig.setUseGitIgnore(false);
  for (const ignore of ['node_modules/**', '_site/**', 'drafts/**', 'guestbook/**', 'README.md', 'DESIGN.md', '**/README.md']) eleventyConfig.ignores.add(ignore);

  // The design scripts rewrite the page in the browser, so a rebuild must reload it, not patch its HTML in place.
  eleventyConfig.setServerOptions({ domDiff: false });

  // ---- static files
  eleventyConfig.addPassthroughCopy({ 'content/media': 'media' });
  eleventyConfig.addPassthroughCopy({ 'src/assets': 'assets' });
  eleventyConfig.addPassthroughCopy({ 'src/design': 'design' });
  eleventyConfig.addPassthroughCopy({ 'src/static/CNAME': 'CNAME', 'src/static/.nojekyll': '.nojekyll' });
  // files whose old WordPress URL must keep working (e.g. the CVs): copy them there as well
  for (const r of readJson('content/_data/redirects.json').filter(r => r.copy)) {
    eleventyConfig.addPassthroughCopy({ [`content${r.to}`]: r.from.replace(/^\//, '') });
  }

  // ---- Markdown: give generated headings and lists the same classes the WordPress editor used
  eleventyConfig.amendLibrary('md', (md) => {
    md.set({ html: true, breaks: false, linkify: false, typographer: false });
    for (const rule of ['heading_open', 'bullet_list_open', 'ordered_list_open']) {
      md.renderer.rules[rule] = (tokens, idx, options, env, self) => {
        tokens[idx].attrJoin('class', rule === 'heading_open' ? 'wp-block-heading' : 'wp-block-list');
        return self.renderToken(tokens, idx, options);
      };
    }
  });

  // ---- collections
  eleventyConfig.addCollection('listings', (api) => listings(api, site));

  // old URL -> new URL: where each post lives now, the old tag pages, each page's `aliases`, content/_data/redirects.json
  eleventyConfig.addCollection('redirects', (api) => {
    const lists = listings(api, site), out = [];
    for (const list of lists) {
      for (const post of list.items) {
        for (const from of [`/${post.fileSlug}/`, ...(post.data.aliases || [])]) out.push({ from, to: `${list.url}#${post.fileSlug}` });
      }
      const old = [`/category/${list.slug}/`, ...new Set(list.items.flatMap(p => p.data.tags || []).map(t => `/tag/${t}/`))];
      for (const base of old) out.push({ from: list.url.replace(list.baseUrl, base), to: list.url });
    }
    for (const item of api.getAll()) {
      if (item.url) out.push(...(item.data.aliases || []).map(from => ({ from, to: item.url })));
    }
    out.push(...readJson('content/_data/redirects.json').filter(r => !r.copy));
    const taken = new Set([...lists.map(l => l.url), ...api.getAll().map(i => i.url)]);
    return out.filter(r => !taken.has(r.from) && taken.add(r.from));
  });

  // ---- filters (src/lib/filters.js)
  for (const [name, fn] of Object.entries(filters)) eleventyConfig.addFilter(name, fn);

  // ---- encrypt pages marked `protected: true` (the layout adds the marker)
  eleventyConfig.addTransform('protect', function (content) {
    if (typeof this.page.outputPath !== 'string' || !this.page.outputPath.endsWith('.html') || !content.includes(PROTECTED_MARKER)) return content;
    return protectPage(content, site);
  });

  return {
    templateFormats: ['md', 'njk'],
    markdownTemplateEngine: false, // post bodies are plain Markdown/HTML, never templates
    htmlTemplateEngine: 'njk',
    dir: {
      input: '.',
      includes: 'src/_includes',
      layouts: 'src/_includes/layouts',
      data: 'content/_data',
      output: '_site',
    },
  };
}
