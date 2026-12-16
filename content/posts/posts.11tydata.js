// Defaults for every post in this folder. The URL is the file name without the date prefix.
export default {
  layout: 'post',
  permalink: (data) => `/${data.page.fileSlug}/`,
};
