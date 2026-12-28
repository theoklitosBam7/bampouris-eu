import {
  initializeBloodCounterDemo,
  initializeBloodReportDemo,
} from "@/scripts/lessons/demos/blood";
import { initializeCheckoutTestsDemo } from "@/scripts/lessons/demos/checkout-tests";
import { initializeDependencyInjectionDemo } from "@/scripts/lessons/demos/dependency-injection";
import {
  initializeCompositionRootDemo,
  initializeInjectionFormsDemo,
  initializeProviderScopesDemo,
  initializeReactWiringDemo,
} from "@/scripts/lessons/demos/recorded-wiring";

type DemoInitializer = (lessonRoot: HTMLElement) => void;

const demoInitializers: Record<string, DemoInitializer> = {
  "blood-counter": initializeBloodCounterDemo,
  "blood-report": initializeBloodReportDemo,
  "checkout-tests": initializeCheckoutTestsDemo,
  "composition-root": initializeCompositionRootDemo,
  "dependency-injection": initializeDependencyInjectionDemo,
  "injection-forms": initializeInjectionFormsDemo,
  "provider-scopes": initializeProviderScopesDemo,
  "react-wiring": initializeReactWiringDemo,
};
const initializedLessonRoots = new WeakSet<HTMLElement>();

export const isLessonDemoKind = (kind: string) =>
  Object.hasOwn(demoInitializers, kind);

export const initializeLessonDemos = () => {
  document
    .querySelectorAll<HTMLElement>("[data-lesson-page]")
    .forEach((root) => {
      if (initializedLessonRoots.has(root)) {
        return;
      }

      initializedLessonRoots.add(root);

      const demoKinds = new Set(
        Array.from(root.querySelectorAll<HTMLElement>("[data-lesson-demo]"))
          .map((demo) => demo.dataset.demoKind)
          .filter((kind): kind is string => Boolean(kind)),
      );

      demoKinds.forEach((kind) => {
        const initializeDemo = demoInitializers[kind];

        if (initializeDemo) {
          initializeDemo(root);
        }
      });
    });
};
