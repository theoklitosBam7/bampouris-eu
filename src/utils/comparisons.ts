import type { CollectionEntry } from "astro:content";

type ComparisonEntry = CollectionEntry<"comparisons">;

const programs = import.meta.glob<string>(
  "/programs/*/{blood,mistakes,typescript}/**/*.{blood,ts,txt}",
  { eager: true, import: "default", query: "?raw" },
);

// Joins the notes of a comparison with the program files that it names.
export const loadComparison = ({ data, id }: ComparisonEntry) => {
  const [course] = id.split("/");

  const readProgram = (file: string) => {
    const path = `/programs/${course}/${file}`;
    const code = programs[path];

    if (code === undefined) {
      throw new Error(`Comparison "${id}" needs the missing file ${path}.`);
    }

    return code.trim();
  };

  const bloodPath = `blood/${data.blood}.blood`;
  const typescriptPath = `typescript/${data.typescript}.ts`;
  const bloodCode = readProgram(bloodPath);
  const typescriptCode = readProgram(typescriptPath);
  const typescriptCodeLines = typescriptCode.split("\n");
  const bloodLines = bloodCode
    .split("\n")
    .flatMap((line, index) => (line ? [index + 1] : []));

  if (bloodLines.length !== data.notes.length) {
    throw new Error(
      `Comparison "${id}" has ${data.notes.length} notes, but ${bloodPath} has ${bloodLines.length} lines of code. Write one note for each line that is not blank.`,
    );
  }

  data.notes.forEach(({ title, typescriptLines }) => {
    const missingLine = typescriptLines.find(
      (line) => !typescriptCodeLines[line - 1],
    );

    if (missingLine) {
      throw new Error(
        `Comparison "${id}": the note "${title}" points to line ${missingLine} of ${typescriptPath}, which is blank or missing.`,
      );
    }
  });

  const mistakePath = `mistakes/${data.mistake.program}`;

  return {
    ...data,
    blood: { code: bloodCode, file: bloodPath.split("/").at(-1) },
    mistake: {
      ...data.mistake,
      blood: {
        code: readProgram(`${mistakePath}.blood`),
        output: readProgram(`${mistakePath}.txt`),
      },
      typescript: {
        code: readProgram(`${mistakePath}.ts`),
        output: data.mistake.typescriptOutput,
      },
    },
    notes: data.notes.map((note, index) => ({
      ...note,
      bloodLine: bloodLines[index],
    })),
    typescript: {
      code: typescriptCode,
      file: typescriptPath.split("/").at(-1),
    },
  };
};

export type Comparison = ReturnType<typeof loadComparison>;
