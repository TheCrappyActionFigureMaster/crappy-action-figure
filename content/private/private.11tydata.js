// Password-protected posts. Only the encrypted *.md.enc files are committed; see README.md.
// They have no page of their own: their category, which must be `protected` in categoryInfo.json, prints them whole.
export default {
  protected: true,
  permalink: false,
};
