// Data of category.njk that depends on the listing. A protected listing is encrypted whole (src/lib/protect.js).
export default {
  eleventyComputed: {
    title: (data) => data.listing?.label,
    protected: (data) => Boolean(data.listing?.protected),
    image: (data) => (data.listing?.protected ? undefined : data.listing?.cover),
  },
};
