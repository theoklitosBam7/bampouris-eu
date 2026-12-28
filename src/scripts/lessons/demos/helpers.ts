export const getDemo = (root: HTMLElement, kind: string) => {
  const demo = root.querySelector<HTMLElement>(`[data-demo-kind="${kind}"]`);
  const output = demo?.querySelector<HTMLElement>("[data-demo-output]");
  return demo && output ? { demo, output } : undefined;
};

export const onAction = (demo: HTMLElement, run: (action: string) => void) => {
  demo
    .querySelectorAll<HTMLButtonElement>("[data-demo-action]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        run(button.dataset.demoAction ?? "");
      });
    });
};
