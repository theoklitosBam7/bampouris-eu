# Repository instructions

This is the source of [bampouris.eu](https://www.bampouris.eu), a static Astro site with a portfolio, a blog, and a learning library.

## Workflow

- Commit, push, or open a pull request only when the user asks. A push to `main` updates the live site.
- Keep the site static. Add a dependency only when the request needs it.
- Read `docs/lessons.md` before you add or change a course, a lesson, a course reference, or a file in `programs/`, and before you move to a new Blood version.
- Read `GLOSSARY.md` before you name or describe a site concept in copy, code, or docs, such as an area of work, a portfolio project, or a comparison lesson. Use its terms.

## Learning library

- Keep courses and the blog separate: lessons go in `src/content/lessons/`, and `src/content/blog/` and the RSS feed hold only blog articles.
- The dependency injection course is a reviewed manual import from a private authoring source. Keep that source's paths, notes, records, and exports out of public files.
- The Blood course is written in this repository. Its notes in `src/content/comparisons/` point to line numbers in `programs/`, so keep the line layout there and update the notes when a line moves.

## Code conventions

- Import from `src/` through the `@/*` alias.
- Let `pnpm lint` decide formatting and the order of imports, object keys, and props.
- Style components with scoped styles and the custom properties in `src/styles/global.css`. Use `color-mix()` for a tint of a token.

### Theme

- The inline script in `src/components/BaseHead.astro` owns all theme logic. Any button with `data-theme-toggle` works without more code.
- In components, write dark-mode rules as `:global(:where([data-theme="dark"])) .selector`, which leaves the specificity unchanged.
- `global.css` holds the dark tokens twice: in `:root[data-theme="dark"]`, and in a `prefers-color-scheme` block for visitors without JavaScript. Edit both together. When `--color-bg-primary` changes, also update `THEME_COLORS` in `BaseHead.astro`.

## Positioning and shared site data

The site presents the owner as a software engineer who builds tools for AI coding agents, with front-end engineering second. Copy says what he builds and takes its facts from the READMEs of the linked repositories. Technologies appear only as small tags under each area of work.

The positioning copy is repeated in these places. When it changes, check every one:

- `src/components/home/Hero.astro`: label, headline, subheadline, and badges
- `src/components/home/WhatIBuild.astro`: `areas`
- `src/consts.ts`: `SITE_DESCRIPTION`, which is also the RSS description
- `src/components/Footer.astro`: tagline; `src/layouts/BlogPost.astro`: author role and author card
- Section descriptions: `src/pages/blog/index.astro`, and `LatestPosts.astro` and `FeaturedProjects.astro` in `src/components/home/`
- `public/og-default.png`, which has the headline drawn in the image, and its alt text, `DEFAULT_IMAGE_ALT` in `BaseHead.astro`

Other shared data:

- Project names and repositories: `PROJECTS` in `src/consts.ts`. Featured project descriptions: `fetchFeaturedProjects` in `src/utils/github.ts`.
- `public/favicon.svg` is also the logo in the header and footer.
- Social links appear in the order GitHub, X, LinkedIn. The header, hero, footer, and blog author card each hold their own copy of the URLs.

## Verification

Run every check that matches the change, and report any check that you could not run.

- Code, content, routes, or configuration: `pnpm build`, which also runs `astro check`.
- Code or components: `pnpm lint`. It rewrites files across the repository, so compare `git status` before and after.
- Appearance: there is no browser test suite. Look at each changed page in a browser, in light and dark themes, at desktop and mobile widths.
- `programs/`: `pnpm check:blood`. It needs the `blood` compiler on the `PATH`; the site build does not.
- Lessons and courses: "Checks before publishing" in `docs/lessons.md`.
- Deployment: "Cloudflare Pages deployment" in `README.md`. Install with `pnpm install --frozen-lockfile`, and review the Pages preview before release.
