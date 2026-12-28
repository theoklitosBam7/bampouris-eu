# bampouris-eu

This repository contains the source for [bampouris.eu](https://www.bampouris.eu/).
It is a portfolio and blog built with [Astro](https://astro.build/), TypeScript,
Tailwind CSS, MDX, and Astro content collections.

## Features

### Design and UX

- Gradient hero with badges and a scroll indicator
- "What I build" cards with tool tags and project links
- Scroll reveals, hover states, and small interface transitions
- Light and dark themes: follows the system setting, with a header switch that
  saves the choice in `localStorage`
- Responsive layouts for mobile and desktop

### Technical features

- Astro 7 generates static pages with zero client JavaScript by default
- Tailwind CSS v4 through the Vite plugin
- TypeScript across components and content collections
- MDX support for content that needs components
- Sitemap, RSS feed, Open Graph, and canonical metadata
- Image optimization through Astro

### Content

- Markdown blog posts with frontmatter, tags, and syntax highlighting
- Learning library with courses, lessons, glossaries, and further reading
- Blood course with line-by-line TypeScript comparisons and a phrasebook
- Portfolio section with featured projects
- Homepage section with the latest blog posts

## Project structure

```text
├── public/
│   ├── blog-placeholder-*.jpg      # Blog post thumbnails
│   ├── favicon.svg                 # Brand mark, used as favicon and logo
│   ├── favicon.ico                 # Favicon for older browsers
│   ├── apple-touch-icon.png        # iOS home screen icon
│   ├── og-default.png              # Default social share image
│   ├── _headers                    # HTTP headers that Pages sends
│   ├── _redirects                  # Redirects from old addresses
│   └── avatar-anime-1.jpg          # Profile image
├── docs/
│   └── lessons.md                   # Learning library maintenance guide
├── programs/                        # Programs that the Blood lessons show
├── scripts/check-blood.mjs          # Checks those programs with the compilers
├── src/
│   ├── assets/fonts/                 # Bundled site fonts
│   ├── assets/grammars/              # Syntax highlighting for Blood
│   ├── data/                         # Phrasebook for the Blood course
│   ├── components/
│   │   ├── home/
│   │   │   ├── Hero.astro             # Hero section
│   │   │   ├── FeaturedProjects.astro # Portfolio showcase
│   │   │   ├── LatestPosts.astro      # Blog listing
│   │   │   └── WhatIBuild.astro       # Areas of work with project links
│   │   ├── lessons/
│   │   │   ├── LessonFilters.astro    # Difficulty and topic filters
│   │   │   └── SourceList.astro       # Learner-facing source links
│   │   ├── ui/
│   │   │   ├── Button.astro           # Reusable button
│   │   │   ├── Card.astro             # Card container
│   │   │   ├── SectionHeader.astro    # Homepage section heading
│   │   │   └── Tag.astro              # Badge component
│   │   ├── BaseHead.astro             # Head metadata
│   │   ├── Footer.astro               # Site footer
│   │   ├── FormattedDate.astro        # Date formatting
│   │   ├── Header.astro               # Navigation header
│   │   └── RelatedLinks.astro         # Related blog and lesson links
│   ├── consts.ts                       # Site constants
│   ├── content.config.ts              # Content collection schemas
│   ├── content/
│   │   ├── blog/                      # Markdown blog posts
│   │   ├── comparisons/               # Notes for the Blood comparison lessons
│   │   ├── courses/                   # Course metadata and lesson order
│   │   ├── course-references/         # Glossaries and further reading
│   │   └── lessons/                   # Public lesson content
│   ├── layouts/
│   │   ├── BlogPost.astro             # Blog post layout
│   │   ├── LessonPage.astro           # Lesson layout and interactions
│   │   └── LessonReferencePage.astro  # Glossary and resource layout
│   ├── pages/
│   │   ├── index.astro                # Homepage
│   │   ├── 404.astro                  # Page for unknown addresses
│   │   ├── blog/                       # Blog routes
│   │   └── courses/                   # Learning library routes
│   ├── rss.xml.js                     # Blog RSS feed
│   ├── env.d.ts                        # Astro type declarations
│   ├── scripts/lessons/               # Quiz and demo browser scripts
│   ├── styles/                        # Global styles and animations
│   └── utils/                         # Route and lesson helpers
├── .node-version                      # Node.js version, local and on Pages
├── astro.config.ts                    # Astro configuration
├── package.json                       # Dependencies and scripts
├── pnpm-lock.yaml                     # Locked dependency versions
├── pnpm-workspace.yaml                # pnpm settings
├── prettier.config.mjs                # Prettier configuration
├── tsconfig.json                      # TypeScript configuration
└── LICENSE                            # Project license
```

### Component architecture

- `src/components/home/` contains homepage sections.
- `src/components/ui/` contains shared UI components.
- Components use scoped styles where possible.
- CSS custom properties hold the shared design tokens.

## Getting started

Use the Node.js version in `.node-version` and the pnpm version in the
`packageManager` field of `package.json`. The repository pins both versions for
local work and deployment builds.

1. Install dependencies:

   ```sh
   pnpm install --frozen-lockfile
   ```

2. Start the development server:

   ```sh
   pnpm dev
   ```

   Open [localhost:4321](http://localhost:4321) in a browser.

3. Build for production:

   ```sh
   pnpm build
   ```

4. Preview the production build:

   ```sh
   pnpm preview
   ```

### Cloudflare Pages deployment

The Cloudflare Pages project needs these settings:

- Build command `pnpm build`.
- Build output directory `dist`.
- Environment variable `PNPM_VERSION`, for production and preview builds. Keep it equal to the `packageManager` field in `package.json`, because Pages has its own default pnpm version.

Pages reads the Node.js version from `.node-version`. Redirects are in
`public/_redirects` and HTTP headers in `public/_headers`. Pages shows
`src/pages/404.astro` for unknown addresses.

The build produces static files. Each push to `main` updates the live site, and
other branches get preview deployments. Review the learning library routes in
the preview before merging. Complete the lesson rights and attribution review before
public release.

For the workflow for adding lessons and courses, see
[Maintaining the learning library](./docs/lessons.md).

The learning library is separate from the blog. Add courses, lessons, glossaries,
and further reading under `src/content/`; do not add lessons to the blog or its
RSS feed.

## Content management

### Blog posts

Add Markdown files to `src/content/blog/` to create blog posts. Each post
supports frontmatter:

```yaml
---
title: "Post Title"
description: "A brief description"
date: 2025-01-01
tags: ["astro", "tailwind", "webdev"]
draft: false
---
# Your content here
```

### Learning library

Add course metadata to `src/content/courses/`, public lessons to
`src/content/lessons/`, and optional glossaries or further reading to
`src/content/course-references/`. The library is published under `/courses/` and
does not add lessons to the blog or its RSS feed. See
[Maintaining the learning library](./docs/lessons.md) before adding content.

### Featured projects

Project names and repositories are stored in the `PROJECTS` list in
`src/consts.ts`. The featured projects and their descriptions are set in
`fetchFeaturedProjects` in `src/utils/github.ts`; stars and languages come from
the GitHub API at build time.

### What I build

The areas of work, their tool tags, and their project links are stored in the
`areas` array in `src/components/home/WhatIBuild.astro`.

## Scripts

| Command            | Description                                                  |
| ------------------ | ------------------------------------------------------------ |
| `pnpm install`     | Install dependencies                                         |
| `pnpm dev`         | Start the development server                                 |
| `pnpm build`       | Type-check and build the site in `./dist/`                   |
| `pnpm preview`     | Preview the production build locally                         |
| `pnpm astro ...`   | Run an Astro CLI command                                     |
| `pnpm lint`        | Format files and run ESLint                                  |
| `pnpm check:blood` | Check the Blood course programs; needs `blood` on the `PATH` |

## Customization

### Styling

- Edit `src/styles/global.css` for design tokens and global styles.
- Edit `src/styles/animations.css` for animation rules.
- Tailwind CSS 4 uses the Vite plugin and CSS directives in component styles.

### Content collections

Edit `src/content.config.ts` to configure the content collections. Astro then
provides typed access to the Markdown content.

## Tech stack

| Technology                                    | Purpose                  |
| --------------------------------------------- | ------------------------ |
| [Astro 7](https://astro.build/)               | Static site generation   |
| [Tailwind CSS v4](https://tailwindcss.com/)   | Utility-first CSS        |
| [TypeScript](https://www.typescriptlang.org/) | Type safety              |
| [MDX](https://mdxjs.com/)                     | Markdown with components |
| [ESLint](https://eslint.org/)                 | Code linting             |
| [Prettier](https://prettier.io/)              | Code formatting          |
| [pnpm](https://pnpm.io/)                      | Package management       |

## Browser support

The site supports current evergreen browsers:

- Chrome and Edge, last two versions
- Firefox, last two versions
- Safari, last two versions
- Mobile Safari and Chrome Mobile

## License

[MIT](./LICENSE) License (c) 2026
[Theoklitos Bampouris](https://github.com/theoklitosBam7)

The MIT License covers the whole site, including its content. This includes the
learning library: the text and code examples of courses, lessons, and course
references in `src/content/courses/`, `src/content/lessons/`, and
`src/content/course-references/`.
