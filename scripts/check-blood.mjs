// Checks the programs of the Blood course with the real compilers.
// Usage: pnpm check:blood            compares the compiler messages with the saved ones
//        pnpm check:blood --update   saves the new messages
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const course = path.join(root, "programs/reading-blood");
const mistakes = path.join(course, "mistakes");
const isUpdate = process.argv.includes("--update");
const problems = [];

const run = (command, args, cwd) => {
  const result = spawnSync(command, args, { cwd, encoding: "utf8" });

  if (result.error) {
    throw new Error(`Could not run ${command}. Is it installed?`, {
      cause: result.error,
    });
  }

  return { ...result, output: result.stdout + result.stderr };
};

const expectSuccess = (label, command, args, cwd) => {
  const { output, status } = run(command, args, cwd);
  console.log(`${status === 0 ? "ok    " : "FAILED"} ${label}`);

  if (status !== 0) {
    problems.push(`${label}\n${output.trim()}`);
  }
};

const checkVersion = () => {
  const constants = fs.readFileSync(path.join(root, "src/consts.ts"), "utf8");
  const expected = constants.match(/BLOOD_VERSION = "([^"]+)"/)?.[1];
  const installed = run("blood", ["--version"], root).output.split(" ")[1];

  if (installed !== expected) {
    problems.push(
      `The site says Blood ${expected}, but Blood ${installed} is installed. When every other check passes, change BLOOD_VERSION in src/consts.ts.`,
    );
  }
};

const checkPackages = () => {
  const packages = path.join(course, "blood");

  for (const name of fs.readdirSync(packages)) {
    for (const verb of ["test", "check", "lint"]) {
      expectSuccess(
        `blood ${verb} (${name})`,
        "blood",
        [verb],
        path.join(packages, name),
      );
    }
  }
};

// Each mistake must fail. The first line of its saved output names the command.
const checkMistake = (file) => {
  const name = path.basename(file, ".blood");
  const savedPath = path.join(mistakes, `${name}.txt`);
  const saved = fs.existsSync(savedPath)
    ? fs.readFileSync(savedPath, "utf8")
    : "";
  const verb = saved.match(/^\$ blood (\w+)/)?.[1] ?? "check";
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "blood-mistake-"));

  fs.writeFileSync(
    path.join(folder, "package.blood"),
    'Package { name: "mistake", entry: "main" }\n',
  );
  fs.copyFileSync(
    path.join(mistakes, file),
    path.join(folder, "mistake.blood"),
  );
  const { output, status } = run("blood", ["--no-color", verb], folder);
  fs.rmSync(folder, { recursive: true });

  const message = output.split("\nbacktrace:")[0].split("\n  stack:")[0].trim();
  const current = `$ blood ${verb}\n${message}\n`;

  if (status === 0) {
    problems.push(`mistakes/${file}: Blood accepts this program now.`);
  } else if (current !== saved && isUpdate) {
    fs.writeFileSync(savedPath, current);
    console.log(`saved  mistakes/${name}.txt`);
  } else if (current !== saved) {
    problems.push(
      `mistakes/${name}.txt is out of date. Run pnpm check:blood --update, then read the lesson again. Blood now says:\n${current}`,
    );
  } else {
    console.log(`ok     mistakes/${file}`);
  }
};

checkVersion();
checkPackages();
fs.readdirSync(mistakes)
  .filter((file) => file.endsWith(".blood"))
  .forEach(checkMistake);
expectSuccess(
  "tsc (typescript)",
  path.join(root, "node_modules/.bin/tsc"),
  ["--project", path.join(course, "typescript")],
  root,
);

if (problems.length > 0) {
  console.error(`\n${problems.join("\n\n")}`);
  process.exitCode = 1;
}
