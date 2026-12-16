// Defaults for standalone pages. Paginated pages get /<slug>/page/N/ for page 2 onwards.
export default {
  layout: 'page',
  permalink: (data) => {
    if (data.permalinkOverride) return data.permalinkOverride;
    const n = data.pagination?.pageNumber || 0;
    return n ? `/${data.page.fileSlug}/page/${n + 1}/` : `/${data.page.fileSlug}/`;
  },
};
