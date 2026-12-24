# Repository instructions

This repository is the static [bampouris.eu](https://www.bampouris.eu) site: a portfolio, a blog, and a learning library. It uses Astro 7, TypeScript, Tailwind CSS 4 through the Vite plugin, MDX, and Astro content collections. `.node-version`, `package.json`, `astro.config.ts`, and `tsconfig.json` are the sources of truth for versions, commands, and tooling.

## Workflow

- Keep the static deployment model. Add a dependency only when the request needs it.
- Commit, push, or open a pull request only when the user asks.
- Before lesson or course work, read `docs/lessons.md`. Public lesson content is a reviewed manual import from a private authoring source; keep private source paths, notes, records, and exports out of public files.
- Before naming or describing site concepts (positioning, areas of work, portfolio projects, blog articles, courses, lessons, course references), use the terms in `GLOSSARY.md`.

## Architecture

- Content collections and schemas: `src/content.config.ts`. Blog posts: `src/content/blog/`, rendered by `src/pages/blog/` and `src/layouts/BlogPost.astro`. Courses, lessons, and course references: `src/content/courses/`, `src/content/lessons/`, `src/content/course-references/`, served under `/courses/`.
- The learning library stays separate from the blog: lessons never go in `src/content/blog/` or `src/pages/rss.xml.js`.
- Components: shared in `src/components/`, homepage sections in `src/components/home/`, UI primitives (including `SectionHeader`) in `src/components/ui/`, lesson components in `src/components/lessons/`, lesson layouts in `src/layouts/Lesson*.astro`, quiz and demo scripts in `src/scripts/lessons/`.
- Styling: design tokens in `src/styles/global.css`, animations in `src/styles/animations.css`. Use scoped styles and the existing CSS custom properties, with `color-mix()` for tints of a token.
- Import from `src/` through the `@/*` alias.
- Let `pnpm lint` (Prettier and ESLint, including sorted imports and declarations) decide formatting. The pre-commit hook runs both on staged files.

### Theme

- `src/components/BaseHead.astro` owns all theme logic in one inline script: it sets `data-theme` on `<html>` before first paint, saves the choice in `localStorage`, and handles every `[data-theme-toggle]` button. `Header.astro` only renders the button.
- Write dark-mode rules as `:global(:where([data-theme="dark"])) .selector` in components, which keeps their specificity unchanged. Dark tokens live in `:root[data-theme="dark"]` in `global.css`, mirrored in a `prefers-color-scheme` block for visitors without JavaScript; edit both together.

### Positioning and shared site data

The site presents the owner as a software engineer building tools for AI coding agents, with front-end engineering second. Copy states what he builds, backed by facts from the linked repository READMEs, with technologies shown as small tags under each area of work. Positioning copy lives in several places; a change to it updates all of them:

- `src/components/home/Hero.astro` (label, headline, subheadline, badges)
- `src/components/home/WhatIBuild.astro` (`areas`)
- `src/consts.ts` (`SITE_TITLE` and `SITE_DESCRIPTION`, which also feed the RSS channel)
- `src/components/Footer.astro` tagline and the author card in `src/layouts/BlogPost.astro`
- Blog index and "Latest Writing" descriptions
- `public/og-default.png`, an image with the headline baked in; regenerate it when the headline changes

Project names and repositories come from `PROJECTS` in `src/consts.ts`; featured-project descriptions live in `fetchFeaturedProjects` in `src/utils/github.ts`. `public/favicon.svg` is the brand mark and also the header and footer logo.

Social profile links appear in the order GitHub, X, LinkedIn, with these URLs: `https://github.com/theoklitosBam7`, `https://x.com/theoklitosBam7`, `https://www.linkedin.com/in/theoklitosbam7/`.

## Verification

- TypeScript, Astro, content, or route changes: `pnpm build` (runs `astro check`, then the production build).
- Code or component changes: `pnpm lint`. It rewrites files across the repository, so run it when those writes fit the working tree.
- Visual changes: there is no browser test suite. Check the rendered pages in a browser, in both light and dark themes, at desktop and mobile widths.
- Lesson changes: run the checks in "Checks before publishing" in `docs/lessons.md`.
- Deployment changes: check "Cloudflare Pages deployment" in `README.md`, install with `pnpm install --frozen-lockfile`, and review the Pages preview before release. `netlify.toml` stays until the domain moves to Cloudflare.
