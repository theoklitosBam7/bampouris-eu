import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://www.bampouris.eu",
  compressHTML: true,
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [mdx(), sitemap()],
  markdown: {
    syntaxHighlight: "shiki",
    shikiConfig: {
      theme: "dracula",
      wrap: true,
      transformers: [
        {
          // Shows the `title="file.ts"` of a code fence as a caption.
          name: "code-title",
          root(root) {
            const title =
              this.options.meta?.__raw?.match(/title="([^"]+)"/)?.[1];
            const pre = root.children[0];

            if (!title || pre?.type !== "element") {
              return;
            }

            const preStyle = String(pre.properties.style ?? "");
            const captionStyle = preStyle
              .split(";")
              .filter((declaration) =>
                /^\s*(background-color|color)\s*:/.test(declaration),
              )
              .join(";");

            root.children = [
              {
                children: [
                  {
                    children: [{ type: "text", value: title }],
                    properties: {
                      class: "code-block-title",
                      style: captionStyle,
                    },
                    tagName: "figcaption",
                    type: "element",
                  },
                  pre,
                ],
                properties: { class: "code-block" },
                tagName: "figure",
                type: "element",
              },
            ];
          },
        },
      ],
    },
  },
});
