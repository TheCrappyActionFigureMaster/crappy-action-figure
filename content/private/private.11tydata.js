// Password-protected posts. Only the encrypted *.md.enc files are committed; see README.md.
export default {
  layout: 'post',
  protected: true,
  permalink: (data) => `/${data.page.fileSlug}/`,
};
