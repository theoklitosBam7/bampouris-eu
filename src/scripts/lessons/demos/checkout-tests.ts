interface PriceApi {
  price(id: string): Promise<number>;
}

type TestCase = {
  expected: number;
  id: string;
  label: string;
  quantity: number;
};

const testCases: TestCase[] = [
  {
    label: "single item passes through",
    id: "p-042",
    quantity: 1,
    expected: 1290,
  },
  {
    label: "two items, still full price",
    id: "p-042",
    quantity: 2,
    expected: 2580,
  },
  {
    label: "bulk discount applies at ten",
    id: "p-042",
    quantity: 10,
    expected: 11610,
  },
  {
    label: "other product, no discount",
    id: "p-007",
    quantity: 2,
    expected: 998,
  },
];

const fakePrices: Record<string, number> = {
  "p-007": 499,
  "p-042": 1290,
};
let demoCounter = 0;
const initializedDemoRoots = new WeakSet<HTMLElement>();

class CheckoutService {
  constructor(private readonly api: PriceApi) {}

  async finalPrice(id: string, quantity: number): Promise<number> {
    const unit = await this.api.price(id);
    const gross = quantity >= 10 ? unit * quantity * 0.9 : unit * quantity;
    return Math.round(gross * 100) / 100;
  }
}

const fakeApi: PriceApi = {
  price: async (id) => fakePrices[id],
};

const simulatedRealApi: PriceApi = {
  price: async () => {
    throw new Error("network unavailable (simulated; no request sent)");
  },
};

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) {
    return `${error.name}: ${error.message || "unknown error"}`;
  }

  return String(error);
};

const runTestCase = async (checkout: CheckoutService, testCase: TestCase) => {
  try {
    const actual = await checkout.finalPrice(testCase.id, testCase.quantity);
    const passed = actual === testCase.expected;
    const mark = passed ? "✓ pass" : "✗ FAIL";

    return {
      line: `${mark} ${testCase.label}. Expected ${testCase.expected}, got ${actual}.`,
      passed,
    };
  } catch (error) {
    return {
      line: `✗ FAIL ${testCase.label}. ${getErrorMessage(error)}`,
      passed: false,
    };
  }
};

export const initializeCheckoutTestsDemo = (lessonRoot: HTMLElement) => {
  lessonRoot
    .querySelectorAll<HTMLElement>(
      '[data-lesson-demo][data-demo-kind="checkout-tests"]',
    )
    .forEach((root) => {
      if (initializedDemoRoots.has(root)) {
        return;
      }

      const output = root.querySelector<HTMLElement>("[data-demo-output]");
      const buttons = Array.from(
        root.querySelectorAll<HTMLButtonElement>("[data-demo-action]"),
      );

      if (!output || buttons.length === 0) {
        return;
      }

      initializedDemoRoots.add(root);

      const networkButton = root.querySelector<HTMLButtonElement>(
        '[data-demo-action="network"]',
      );
      const networkNote = root.querySelector<HTMLElement>(
        "[data-demo-network-note]",
      );

      if (networkButton && networkNote) {
        const noteId =
          networkNote.id || `lesson-checkout-demo-note-${++demoCounter}`;
        networkNote.id = noteId;
        networkButton.setAttribute("aria-describedby", noteId);
      }

      let isRunning = false;

      buttons.forEach((button) => {
        button.addEventListener("click", async () => {
          const action = button.dataset.demoAction;

          if (isRunning || (action !== "fake" && action !== "network")) {
            return;
          }

          isRunning = true;
          buttons.forEach((demoButton) => {
            demoButton.disabled = true;
          });

          const usingFake = action === "fake";
          const checkout = new CheckoutService(
            usingFake ? fakeApi : simulatedRealApi,
          );
          const dependencyName = usingFake
            ? "fakeApi (no network)"
            : "realApi (simulated; no request sent)";
          const lines = [
            `$ vitest run checkout.test.ts   # dependency: ${dependencyName}`,
          ];
          let passedCount = 0;

          for (const testCase of testCases) {
            const result = await runTestCase(checkout, testCase);
            lines.push(result.line);

            if (result.passed) {
              passedCount += 1;
            }
          }

          const failedCount = testCases.length - passedCount;
          lines.push(
            failedCount === 0
              ? `  ${passedCount} passed`
              : `  ${failedCount} failed. A test that needs the network tests the world, not the rule.`,
          );
          output.textContent = lines.join("\n");

          isRunning = false;
          buttons.forEach((demoButton) => {
            demoButton.disabled = false;
          });
        });
      });
    });
};
