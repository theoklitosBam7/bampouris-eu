const TYPESCRIPT_KEY = "comparison-typescript";
const BAND_END = 6;
// A longer match would push the note out of its panel on a phone.
const MAX_COPIED_LINES = 3;

type Move = { focus?: boolean; reveal?: boolean };

const readTypescriptChoice = () => {
  try {
    return window.localStorage.getItem(TYPESCRIPT_KEY) !== "hidden";
  } catch {
    return true;
  }
};

const saveTypescriptChoice = (visible: boolean) => {
  try {
    window.localStorage.setItem(TYPESCRIPT_KEY, visible ? "shown" : "hidden");
  } catch {
    // Storage can be blocked; the choice then lasts for this page only.
  }
};

const getRanges = (lines: number[]) => {
  const ranges: [number, number][] = [];

  lines.forEach((line) => {
    const lastRange = ranges.at(-1);

    if (lastRange && line === lastRange[1] + 1) {
      lastRange[1] = line;
    } else {
      ranges.push([line, line]);
    }
  });

  return ranges;
};

const initializeComparison = (root: HTMLElement) => {
  const bands = root.querySelector<SVGSVGElement>("[data-bands]");
  const step = root.querySelector<HTMLElement>("[data-step]");
  const toggle = root.querySelector<HTMLElement>("[data-toggle-typescript]");
  const moveButtons = [
    ...root.querySelectorAll<HTMLButtonElement>("[data-move]"),
  ];
  const getLine = (pane: string, line: number) =>
    root.querySelector<HTMLElement>(
      `[data-pane="${pane}"] [data-line="${line}"]`,
    );
  const notes = [...root.querySelectorAll<HTMLElement>("[data-note]")].map(
    (element) => {
      const bloodLine = Number(element.dataset.bloodLine);

      return {
        bloodLine,
        element,
        row: getLine("blood", bloodLine),
        typescriptLines: (element.dataset.typescriptLines ?? "")
          .split(",")
          .filter(Boolean)
          .map(Number),
      };
    },
  );
  const linksLines = root.dataset.linkLines !== undefined;
  let current = 0;

  if (!bands || !step || !toggle) {
    return;
  }

  // Draws a thread for each linked line, and a filled band for the selected one.
  const drawBands = (animate = false) => {
    const box = bands.getBoundingClientRect();

    if (!box.width) {
      return;
    }

    const { width } = box;
    const middle = width / 2;
    const getEdges = (row: HTMLElement | null) => {
      const rowBox = row?.getBoundingClientRect();
      return rowBox
        ? { bottom: rowBox.bottom - box.top, top: rowBox.top - box.top }
        : { bottom: 0, top: 0 };
    };
    let threads = "";
    let selected = "";

    notes.forEach(({ row, typescriptLines }, index) => {
      const from = getEdges(row);
      const fromCenter = (from.top + from.bottom) / 2;

      if (index === current && typescriptLines.length === 0) {
        const end = middle - BAND_END;
        selected += `<path class="stub" d="M0 ${fromCenter}H${end}"/><circle class="stub" cx="${end}" cy="${fromCenter}" r="3"/>`;
      }

      getRanges(typescriptLines).forEach(([first, last]) => {
        const { top } = getEdges(getLine("typescript", first));
        const { bottom } = getEdges(getLine("typescript", last));
        const center = (top + bottom) / 2;

        if (index === current) {
          selected += `<path fill="url(#band-fill)" d="M0 ${from.top}C${middle} ${from.top} ${middle} ${top} ${width} ${top}V${bottom}C${middle} ${bottom} ${middle} ${from.bottom} 0 ${from.bottom}Z"/>`;
        } else {
          threads += `<path class="thread" d="M0 ${fromCenter}C${middle} ${fromCenter} ${middle} ${center} ${width} ${center}"/>`;
        }
      });
    });

    bands.innerHTML = `<defs><linearGradient id="band-fill"><stop class="from"/><stop class="to" offset="1"/></linearGradient></defs>${threads}<g class="${animate ? "flow" : ""}">${selected}</g>`;
  };

  const showNote = (index: number, { focus, reveal }: Move = {}) => {
    current = index;

    notes.forEach(({ element, row }, noteIndex) => {
      const isCurrent = noteIndex === index;
      element.hidden = !isCurrent;
      row?.classList.toggle("is-selected", isCurrent);
      row?.setAttribute("aria-pressed", String(isCurrent));
      // One tab stop for the whole program; the arrow keys move between lines.
      row?.setAttribute("tabindex", isCurrent ? "0" : "-1");
    });

    const { element, row, typescriptLines } = notes[index];
    element.parentElement?.scrollTo(0, 0);
    root
      .querySelectorAll<HTMLElement>('[data-pane="typescript"] button.line')
      .forEach((line) => {
        line.classList.toggle(
          "is-selected",
          typescriptLines.includes(Number(line.dataset.line)),
        );
      });

    step.textContent = `Step ${index + 1} of ${notes.length}`;
    moveButtons.forEach((button) => {
      button.disabled = !notes[index + Number(button.dataset.move)];
    });

    if (focus) {
      row?.focus({ preventScroll: true });
    }

    if (reveal) {
      row?.scrollIntoView({ block: "nearest" });
    }

    drawBands(true);
  };

  const selectNote = (index: number, move?: Move) => {
    if (!notes[index]) {
      return;
    }

    showNote(index, move);

    if (linksLines) {
      window.history.replaceState(null, "", `#line-${notes[index].bloodLine}`);
    }
  };

  const showTypescript = (visible: boolean) => {
    root.classList.toggle("is-blood-only", !visible);
    toggle.setAttribute("aria-checked", String(visible));
    drawBands();
  };

  const openLinkedLine = () => {
    const line = Number(window.location.hash.match(/^#line-(\d+)$/)?.[1]);
    const index = notes.findIndex(({ bloodLine }) => bloodLine === line);

    if (index >= 0) {
      showNote(index, { reveal: true });
    }
  };

  // Gives each note a copy of its TypeScript lines, for screens that stack the panes.
  notes.forEach(({ element, typescriptLines }) => {
    const target = element.querySelector<HTMLElement>("[data-matching-lines]");

    if (target) {
      target.textContent =
        typescriptLines.length > MAX_COPIED_LINES
          ? `${typescriptLines.length} lines match in the TypeScript below.`
          : typescriptLines
              .map((line) => getLine("typescript", line)?.textContent ?? "")
              .join("\n");
      target.hidden = false;
    }
  });

  notes.forEach(({ row }, index) => {
    row?.addEventListener("click", () => selectNote(index));
  });

  root
    .querySelectorAll<HTMLElement>('[data-pane="typescript"] button.line')
    .forEach((line) => {
      const lineNumber = Number(line.dataset.line);
      const matches = notes.flatMap(({ typescriptLines }, index) =>
        typescriptLines.includes(lineNumber) ? [index] : [],
      );

      // Several notes can share a line. Another click goes to the next of them.
      line.addEventListener("click", () => {
        selectNote(matches[(matches.indexOf(current) + 1) % matches.length]);
      });
    });

  root
    .querySelector('[data-pane="blood"]')
    ?.addEventListener("keydown", (event) => {
      const { key, target } = event as KeyboardEvent;
      const change = { ArrowDown: 1, ArrowUp: -1 }[key];

      if (!change || !(target as HTMLElement).matches("button.line")) {
        return;
      }

      event.preventDefault();
      selectNote(current + change, { focus: true, reveal: true });
    });

  moveButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectNote(current + Number(button.dataset.move), { reveal: true });
    });
  });

  toggle.addEventListener("click", () => {
    const visible = root.classList.contains("is-blood-only");
    showTypescript(visible);
    saveTypescriptChoice(visible);
  });

  root.querySelectorAll<HTMLElement>("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      await navigator.clipboard.writeText(button.dataset.copy ?? "");
      button.classList.add("is-copied");
      window.setTimeout(() => button.classList.remove("is-copied"), 1600);
    });
  });

  // Demonstrations use this event to point at the line that they run.
  root.addEventListener("comparison:show-line", (event) => {
    const { bloodLine } = (event as CustomEvent<{ bloodLine: number }>).detail;
    selectNote(notes.findIndex((note) => note.bloodLine === bloodLine));
  });

  showTypescript(readTypescriptChoice());
  showNote(0);
  new ResizeObserver(() => drawBands()).observe(root);
  void document.fonts.ready.then(() => drawBands());

  if (linksLines) {
    openLinkedLine();
    window.addEventListener("hashchange", openLinkedLine);
  }
};

export const initializeComparisons = () => {
  document
    .querySelectorAll<HTMLElement>("[data-code-comparison]")
    .forEach(initializeComparison);
};
