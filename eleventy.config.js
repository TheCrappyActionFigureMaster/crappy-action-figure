// Eleventy configuration.
//   content/  the site's data: posts, pages, media and _data/*.json
//   src/      the code: layouts, listing pages, styles, scripts
import fs from 'node:fs';
import { PROTECTED_MARKER, protectPage } from './src/lib/protect.js';
import * as filters from './src/lib/filters.js';

const POST_GLOBS = ['content/posts/*.md', 'content/private/*.md'];
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

/** Split a list into pages of `size`, described the way the listing templates expect. */
function paginate(items, size, baseUrl, extra) {
  const total = Math.max(1, Math.ceil(items.length / size));
  return Array.from({ length: total }, (_, i) => ({
    ...extra,
    items: items.slice(i * size, (i + 1) * size),
    pageNumber: i + 1,
    totalPages: total,
    baseUrl,
    url: i === 0 ? baseUrl : `${baseUrl}page/${i + 1}/`,
  }));
}

export default function (eleventyConfig) {
  const site = readJson('content/_data/site.json');

  // Private post sources are gitignored but must still be built.
  eleventyConfig.setUseGitIgnore(false);
  for (const ignore of ['node_modules/**', '_site/**', 'README.md', 'DESIGN.md', '**/README.md']) eleventyConfig.ignores.add(ignore);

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
  const byNewest = (a, b) => b.date - a.date;
  eleventyConfig.addCollection('posts', (api) => api.getFilteredByGlob(POST_GLOBS).sort(byNewest));

  // collections["category-<slug>"]: newest first, e.g. for content/pages/random.md
  for (const slug of Object.keys(readJson('content/_data/categoryInfo.json'))) {
    eleventyConfig.addCollection(`category-${slug}`, (api) =>
      api.getFilteredByGlob(POST_GLOBS).filter(p => (p.data.categories || []).includes(slug)).sort(byNewest));
  }

  eleventyConfig.addCollection('categoryPages', (api) => {
    const posts = api.getFilteredByGlob(POST_GLOBS).sort(byNewest);
    const categoryInfo = readJson('content/_data/categoryInfo.json');
    const slugs = new Set([...Object.keys(categoryInfo), ...posts.flatMap(p => p.data.categories || [])]);
    return [...slugs].flatMap(slug => paginate(
      posts.filter(p => (p.data.categories || []).includes(slug)), site.postsPerPage,
      `/category/${slug}/`, { slug, category: categoryInfo[slug] || { name: slug } },
    ));
  });

  eleventyConfig.addCollection('tagPages', (api) => {
    const posts = api.getFilteredByGlob(POST_GLOBS).sort(byNewest);
    const tags = [...new Set(posts.flatMap(p => p.data.tags || []))].sort();
    return tags.flatMap(tag => paginate(posts.filter(p => p.data.tags.includes(tag)), site.postsPerPage, `/tag/${tag}/`, { tag }));
  });

  // old URL -> new URL, from each page's `aliases` plus content/_data/redirects.json
  eleventyConfig.addCollection('redirects', (api) => [
    ...api.getAll().flatMap(item => (item.data.aliases || []).map(from => ({ from, to: item.url }))),
    ...readJson('content/_data/redirects.json').filter(r => !r.copy),
  ]);

  // ---- filters (src/lib/filters.js)
  for (const [name, fn] of Object.entries(filters)) eleventyConfig.addFilter(name, fn);

  // ---- encrypt pages marked `protected: true` (the layout adds the marker)
  eleventyConfig.addTransform('protect', function (content) {
    if (!this.page.outputPath?.endsWith('.html') || !content.includes(PROTECTED_MARKER)) return content;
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
