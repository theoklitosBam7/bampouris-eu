import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// Reads the line ranges of a code fence such as ```ts {1,4-6} into line numbers.
function getHighlightedLines(meta = ""): Set<number> {
  const metaWithoutStrings = meta.replace(/"[^"]*"/g, "");
  const ranges = metaWithoutStrings.match(/\{([\d\s,-]+)\}/)?.[1] ?? "";
  const lines = new Set<number>();

  for (const range of ranges.split(",")) {
    const [start, end = start] = range.split("-").map(Number);

    for (let line = start; line <= end; line++) {
      lines.add(line);
    }
  }

  return lines;
}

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
          // Marks the lines named in `{1,4-6}` of a code fence.
          name: "line-highlight",
          line(node, lineNumber) {
            if (getHighlightedLines(this.options.meta?.__raw).has(lineNumber)) {
              this.addClassToHast(node, "highlighted");
            }
          },
        },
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
