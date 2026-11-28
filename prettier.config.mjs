/** @type {import("prettier").Config} */
export default {
  plugins: ["prettier-plugin-astro"],
  astroCompressHTML: true,
  overrides: [
    {
      files: "*.astro",
      options: {
        parser: "astro",
      },
    },
  ],
};
