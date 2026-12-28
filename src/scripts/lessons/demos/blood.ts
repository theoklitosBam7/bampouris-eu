const getDemo = (root: HTMLElement, kind: string) => {
  const demo = root.querySelector<HTMLElement>(`[data-demo-kind="${kind}"]`);
  const output = demo?.querySelector<HTMLElement>("[data-demo-output]");
  return demo && output ? { demo, output } : undefined;
};

const onAction = (demo: HTMLElement, run: (action: string) => void) => {
  demo
    .querySelectorAll<HTMLButtonElement>("[data-demo-action]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        run(button.dataset.demoAction ?? "");
      });
    });
};

export const initializeBloodCounterDemo = (root: HTMLElement) => {
  const found = getDemo(root, "blood-counter");

  if (!found) {
    return;
  }

  const comparison = root.querySelector("[data-code-comparison]");
  // The lines of the comparison that handle each message.
  const bloodLines: Record<string, number> = { Add: 6, Reset: 7 };
  let count = 0;

  onAction(found.demo, (message) => {
    count = message === "Add" ? count + 1 : 0;
    found.output.textContent = `count = ${count}`;
    comparison?.dispatchEvent(
      new CustomEvent("comparison:show-line", {
        detail: { bloodLine: bloodLines[message] },
      }),
    );
  });
};

// What programs/reading-blood/blood/report printed for each argument.
const recordedRuns: Record<string, string> = {
  "": "Use since=YYYY-MM-DD",
  "since=2026-02-30": "Invalid date",
  "since=2026-12-22": "Runs: 2",
  "since=2026-12-24": "Runs: 0",
  today: "Use since=YYYY-MM-DD",
};

export const initializeBloodReportDemo = (root: HTMLElement) => {
  const found = getDemo(root, "blood-report");

  if (!found) {
    return;
  }

  onAction(found.demo, (argument) => {
    const command = argument ? `blood run -- ${argument}` : "blood run";
    found.output.textContent = `$ ${command}\n${recordedRuns[argument]}`;
  });
};
