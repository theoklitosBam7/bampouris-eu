import { type CollectionEntry, getEntry } from "astro:content";

import { type Comparison, loadComparison } from "@/utils/comparisons";
import { getCourseSequence } from "@/utils/lessons";
import { WORDS_PER_MINUTE } from "@/utils/reading-time";

type Course = CollectionEntry<"courses">;
type Lesson = CollectionEntry<"lessons">;

type LessonParts = {
  // Things to try: a demo or a "Break it" guess
  activities: number;
  code: string[];
  // Things to answer: a quiz question or a retrieval prompt
  questions: number;
  text: string[];
};

const SECONDS_PER_CODE_LINE = 5;
const SECONDS_PER_QUESTION = 30;
const SECONDS_PER_ACTIVITY = 60;

const countWords = (text: string) =>
  text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

const countCodeLines = (code: string) =>
  code.split("\n").filter((line) => line.trim()).length;

const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0);

const getBodyParts = (body: string): LessonParts => {
  const code: string[] = [];
  const quizText: string[] = [];
  let activities = 0;
  let questions = 0;

  const prose = body
    .replace(/^```.*\n([\s\S]*?)^```/gm, (_, block: string) => {
      code.push(block);
      return "";
    })
    .replace(/^<Quiz\b[\s\S]*?>$/gm, (quiz) => {
      questions += quiz.match(/\bquestion:/g)?.length ?? 0;
      quizText.push(...(quiz.match(/"(?:[^"\\]|\\.)*"/g) ?? []));
      return "";
    })
    .replace(/^<Demo\b[\s\S]*?>$/gm, () => {
      activities += 1;
      return "";
    })
    .replace(/^<Reveal\b.*>$/gm, () => {
      questions += 1;
      return "";
    })
    .replace(/<[^>]+>/g, "");

  return { activities, code, questions, text: [prose, ...quizText] };
};

const getComparisonParts = ({
  blood,
  examples,
  mistake,
  notes,
  question,
  realProgram,
  typescript,
}: Comparison): LessonParts => {
  const cases = examples.flatMap((example) => example.cases ?? []);

  return {
    activities: 1,
    code: [
      blood.code,
      typescript.code,
      mistake.blood.code,
      mistake.blood.output,
      mistake.typescript.code,
      mistake.typescript.output,
      ...examples.flatMap((example) => [
        example.blood,
        example.typescript ?? "",
      ]),
      ...cases.map(({ code }) => code),
      realProgram?.blood ?? "",
      realProgram?.typescript ?? "",
    ],
    questions: 1,
    text: [
      ...notes.flatMap(({ text, title }) => [title, text]),
      mistake.title,
      mistake.why,
      ...examples.flatMap(({ text, title }) => [title, text]),
      ...cases.flatMap(({ label, result }) => [label, result]),
      realProgram?.text ?? "",
      question.question,
      ...question.options,
      question.explain,
    ],
  };
};

const getLessonDuration = async ({ body = "", data }: Lesson) => {
  const parts = [getBodyParts(body)];

  if (data.comparison) {
    parts.push(
      getComparisonParts(loadComparison(await getEntry(data.comparison))),
    );
  }

  const words = sum(parts.flatMap(({ text }) => text.map(countWords)));
  const codeLines = sum(parts.flatMap(({ code }) => code.map(countCodeLines)));
  const seconds =
    (words / WORDS_PER_MINUTE) * 60 +
    codeLines * SECONDS_PER_CODE_LINE +
    sum(parts.map(({ questions }) => questions)) * SECONDS_PER_QUESTION +
    sum(parts.map(({ activities }) => activities)) * SECONDS_PER_ACTIVITY;

  return {
    // Exercises use the learner's own code, so their time is not in the minutes.
    hasExercises: /^## Exercises$/m.test(body),
    minutes: Math.max(1, Math.round(seconds / 60)),
  };
};

export const formatDuration = (minutes: number, hasExercises = false) => {
  const time =
    minutes >= 60
      ? `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}m` : ""}`
      : `${minutes} minutes`;

  return hasExercises ? `${time} + exercises` : time;
};

export const getLessonDurationLabel = async (lesson: Lesson) => {
  const { hasExercises, minutes } = await getLessonDuration(lesson);
  return formatDuration(minutes, hasExercises);
};

// Planned lessons have no content to measure, so they add their own estimate.
export const getCourseDurationLabel = async (
  course: Course,
  lessons: Lesson[],
) => {
  const durations = await Promise.all(
    getCourseSequence(course, lessons).map((entry) =>
      entry.lesson
        ? getLessonDuration(entry.lesson)
        : { hasExercises: false, minutes: entry.durationMinutes },
    ),
  );

  return formatDuration(
    sum(durations.map(({ minutes }) => minutes)),
    durations.some(({ hasExercises }) => hasExercises),
  );
};
