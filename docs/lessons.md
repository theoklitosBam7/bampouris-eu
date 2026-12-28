# Maintaining the learning library

This guide explains how to add a lesson to an existing course and how to add a
new course.

A course has one source. The dependency injection course is a reviewed copy of
a private authoring source, which remains canonical. Do not edit both locations
as a two-way sync. Adapt the source manually, review the public copy, and record
its origin in `authoringSource`.

The Blood course is written in this repository, so you edit it here and leave
out `authoringSource`. See "Comparison lessons".

## Adding a lesson to an existing course

1. Adapt the lesson from the canonical authoring source. Keep private notes,
   learning records, ZIP exports, and historical material out of `src/`.
2. Add the public lesson to `src/content/lessons/` as an `.mdx` file. Use a
   lower-case slug with letters, numbers, and single hyphens. Do not use the
   reserved segments `glossary`, `index`, `phrasebook`, or `resources`. Leave the lesson
   number out of the slug and the file name: `lessonNumber` sets the order,
   and a URL that holds the number is wrong when the order changes. If you
   rename a public lesson, add a 301 redirect from its old URL in
   `public/_redirects`, with and without the final slash.
3. Add a matching entry to the course's `plannedLessons` array in
   `src/content/courses/<course-slug>.md`. While the lesson is planned, the
   entry holds its summary: `lessonNumber`, `slug`, `status: planned`,
   `title`, `description`, `durationMinutes`, `difficulty`, and `topics`.
4. When you publish the lesson, the lesson file becomes the only source of its
   summary. Reduce the course entry to `lessonNumber`, `slug`, and
   `status: published`, and set the same `slug`, `lessonNumber`, and
   `status` in the lesson file. The build rejects a published entry with any
   other field. Leave out `durationMinutes`: see "Lesson duration".
5. Add the lesson's `objectives`, `prerequisites`, `publicationDate`,
   `updatedDate`, learner-facing `learnerSources`, AI disclosure, and a
   non-rendered `authoringSource` record.
6. Keep the lesson structure clear. Explain the idea before the examples. Add
   pitfalls, exercises, retrieval prompts, quizzes, demos, and further reading
   when they help. Label network-dependent examples. Keep runnable demos
   offline-safe. See "Lesson components" below.
7. Use course-relative links for references. From a lesson, link to
   `../glossary/` and `../resources/`. Do not copy absolute local paths or
   private source references into the lesson body.
8. Set the course entry to `published` only when the public lesson exists and
   passes review. Planned entries do not get lesson pages.

## Lesson components

Lesson pages pass these components to the MDX content, so a lesson uses them
without imports. They live in `src/components/lessons/`.

- `<Quiz title="..." questions={[...]} />` renders a retrieval quiz. Each
  question has `question`, `options` (at least two), `answer` (the index of the
  correct option), and `explain`. The build fails when the data is invalid.
- `<Reveal summary="...">` renders a disclosure with a model answer. Put
  Markdown inside it, with a blank line after the opening tag and before the
  closing tag.
- `<Demo kind="..." title="..." actions={[...]} initialOutput="..." />`
  renders an offline demonstration. `kind` must be registered in
  `src/scripts/lessons/demos/index.ts`, and the build fails when it is not.
  Each action is `{ action, label }`; the demo script reads `action` from
  `data-demo-action`. Add `networkNote={{ label, text }}` for a simulated
  network-dependent example. Markdown inside the component is the
  description.

Course references use the same approach. Write
`src/content/course-references/<course-slug>/glossary.mdx` and
`further-reading.mdx` in Markdown, with these components:

- `<TermList>` wraps the glossary terms.
- `<Term id="..." name="..." hint="..." interview="...">` renders one term.
  Markdown inside it is the definition. Keep `id` stable, because lessons link
  to `../glossary/#<id>`.
- `<ReferenceNote>` renders a highlighted note.
- `<SourceSection title="...">` renders a closing section, such as citations.

A course can also have a `phrasebook.mdx`. It renders `<Phrasebook course="..." />`,
a searchable list that reads `src/data/reading-blood-phrasebook.json`.

Code fences take a file title and highlighted lines in their meta, as in
` ```ts title="after.ts" {2,5-7} `. The transformers in `astro.config.ts`
render them, in lessons and blog posts.

Write comparison tables as Markdown tables. In MDX prose, `{` and `<` start
expressions and tags, so put them in inline code or escape them.

When a lesson comes from a private source, `authoringSource` records its origin without becoming a citation for
learners:

```yaml
authoringSource:
  course: dependency-injection-swe
  document: lessons/0002-depend-on-the-abstraction.html
  importedAt: 2026-08-27
```

The document path must be relative. It must not contain an absolute path, `..`,
`NOTES.md`, `notes`, `learning-records`, or another private record.

## Lesson duration

The build calculates the duration of each published lesson in
`src/utils/lesson-duration.ts`, so it stays correct when the content changes.
A lesson file with `durationMinutes` fails the build. The total is:

- text at 200 words per minute, the same speed as blog articles;
- 5 seconds for each line of code that is not blank;
- 30 seconds for each quiz question or `<Reveal>`;
- 1 minute for each `<Demo>` or "Break it".

Put practice on the learner's own code under a `## Exercises` heading. The page
then shows "+ exercises" after the minutes, because that time varies too much
to estimate. When you add a new type of activity, add its time to the
calculation.

A planned lesson has no content yet, so its `durationMinutes` is your estimate.

## Comparison lessons

A comparison lesson puts a Blood program next to the TypeScript that does the
same job. Everything it needs is in this repository:

| Part                                     | Location                                            |
| ---------------------------------------- | --------------------------------------------------- |
| Title, description, objectives           | `src/content/lessons/reading-blood/<slug>.mdx`      |
| Notes, examples, question, video link    | `src/content/comparisons/reading-blood/<slug>.yaml` |
| Blood programs and their tests           | `programs/reading-blood/blood/`                     |
| TypeScript programs                      | `programs/reading-blood/typescript/`                |
| "Break it" programs and Blood's messages | `programs/reading-blood/mistakes/`                  |
| Phrasebook                               | `src/data/reading-blood-phrasebook.json`            |
| Blood version that the pages show        | `BLOOD_VERSION` in `src/consts.ts`                  |

### Change a comparison lesson

Edit the file and look at the page in `pnpm dev`. Then:

- After a change to a program, run `pnpm check:blood`. It needs `blood` on your
  `PATH`. It runs the Blood tests, checks, and lint, compares each saved
  "Break it" message with a new one, and runs `tsc` in strict mode.
- After a change to a "Break it" Blood program, run `pnpm check:blood --update`
  to save the new message. The TypeScript output, `typescriptOutput`, is written
  by hand, so run that program yourself.
- After you add or remove a line, check the notes. Blood needs one note for each
  line that is not blank, in the same order. `typescriptLines` lists the
  matching TypeScript lines, or is `[]` when there are none. The build finds a
  missing note or line, but it cannot tell that a number points to the wrong
  line.
- Set `updatedDate` in the lesson.

Write prose in the YAML file under `>-`, so that colons and quotes need no
escaping. Use `|-` for code. Backticks mark inline code.

### Add a comparison lesson

1. Add the programs: `blood/guide/<name>.blood`, `typescript/<name>.ts`, and
   `mistakes/<name>.blood` with `mistakes/<name>.ts`. Use a package other than
   `guide` when the program needs its own `main`. Add a test for the Blood
   program to a `*_tests.blood` file in the same package.
2. Run `pnpm check:blood --update`. It creates `mistakes/<name>.txt`. Blood must
   refuse the program. When only running it shows the mistake, create the `.txt`
   file first with the line `$ blood run` or `$ blood test`.
3. Copy an existing YAML file to `<slug>.yaml` and replace its content. `blood`,
   `typescript`, and `mistake.program` name the files without an extension.
4. Copy an existing lesson to `<slug>.mdx`. Set `comparison` to
   `reading-blood/<slug>`. The MDX body is optional and renders under the
   comparison, which suits a `<Demo>`.
5. Add the entry to `plannedLessons` in `src/content/courses/reading-blood.md`,
   with its `section`. When you insert a lesson, renumber the later ones in both
   places, and search the YAML files for text such as "lesson 6".

### Move to a new Blood version

1. Install the version and run `pnpm check:blood`. It reports the version
   difference and every message that changed.
2. Correct the programs, then run `pnpm check:blood --update`.
3. Read each changed message in `mistakes/` against its lesson.
4. Run `programs/reading-blood/blood/report` with the arguments in
   `src/scripts/lessons/demos/blood.ts`, because that demo replays its output.
5. Set `BLOOD_VERSION`.

`programs/` is outside Prettier and ESLint, because a new layout would move the
lines that the notes point to. `src/assets/grammars/blood/` holds the official
Blood grammar and its license.

Link to the videos of Giuseppe Gurgone instead of publishing transcripts. Their
text belongs to him.

## Adding a new course

1. Add `src/content/courses/<course-slug>.md`.
2. Use a safe course slug. It must be lower-case and contain only letters,
   numbers, and single hyphens. The reserved route segments are not allowed.
3. Define the course title, description, difficulty, topics, objectives,
   prerequisites, publication and update dates, learner sources, AI
   disclosure, authoring provenance, and ordered `plannedLessons`. Do not set
   a course duration: the site adds up the lesson durations.
4. Add each public lesson to `src/content/lessons/` with the same course slug.
   A lesson is identified by `(course, slug)`. The same lesson slug can appear
   in different courses, but not twice in one course.
5. Add optional course references under
   `src/content/course-references/<course-slug>/`:
   - `glossary.mdx` creates `/courses/<course-slug>/glossary/`.
   - `further-reading.mdx` creates `/courses/<course-slug>/resources/`.
   - `phrasebook.mdx` creates `/courses/<course-slug>/phrasebook/`.
6. Set `kind` to `glossary`, `further-reading`, or `phrasebook`, and use the same course slug
   in each reference. If a reference entry is absent, the site does not render
   a link to it.
7. For a long course, give each `plannedLessons` entry a `section`. Neighboring
   entries with the same section form a group on the course page and in the
   course map. Set `featuredComparison` to show a comparison on the course page.
8. Keep the course separate from the blog. Do not add lessons to
   `src/content/blog/` or to `src/pages/rss.xml.js`.
9. Do not set a course status. The site derives the course progress, such as
   "2 of 6 lessons published", from the `status` values in `plannedLessons`. It
   shows an "In progress" label until every lesson is published. Do not
   describe progress in the course text, because it does not update.

## Metadata and content rules

- `learnerSources` contains public citations and further reading. It is not an
  authoring provenance field.
- The lesson layout renders `objectives`, `prerequisites`, and
  `learnerSources`. Do not repeat them in the lesson body as `## Objectives`,
  `## Prerequisites`, or `## Citations` sections. Use `## Further reading` in
  the body only for annotated next steps.
- `authoringSource` records the canonical course, a source-relative document,
  and the import date. It is metadata only and is not rendered for learners.
- Use `Beginner`, `Intermediate`, or `Advanced` for difficulty.
- Keep lesson order explicit with positive, unique `lessonNumber` values.
- A published lesson must have a matching published entry in its course's
  `plannedLessons` array. The build rejects mismatches and duplicates.
- Keep private notes, learning records, absolute local paths, ZIP exports, and
  historical `x01` material out of public content.
- Do not add lesson-specific analytics, accounts, server progress, or backend
  endpoints for demos without a separate design decision.

## Checks before publishing

Run these commands from the project root:

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm build
```

Then review the rendered routes in the Cloudflare Pages preview or a local
production preview. Check:

- course and lesson links, glossary, further reading, and previous/next links;
- difficulty and topic filters;
- quiz feedback, retry behavior, and lesson completion after a full score;
- `pnpm check:blood`, when a Blood lesson changed;
- line selection, "Break it" guesses, and the phrasebook search;
- retrieval prompt disclosures;
- offline demos and labels for network-dependent examples;
- keyboard operation and visible focus;
- on a short phone screen, such as 390 by 664 pixels, the selected line of a
  comparison stays visible above its note;
- mobile layout, readable code, reduced motion, and print output;
- source links, AI disclosure, and feedback link;
- absence of authoring provenance and private paths from generated HTML;
- absence of lessons from the blog index, blog filters, and RSS output.

Before public release, complete the rights and attribution review for prose, code
examples, and third-party material. Learning library content is published under
the repository's MIT License, so import only material that you can publish
under it. Keep a lesson `planned` until that review
and the preview check are complete.

## Deployment settings

The site deploys to Cloudflare Pages with `pnpm build` and the `dist` output
directory. See the deployment section in the root `README.md` for the current
settings.
