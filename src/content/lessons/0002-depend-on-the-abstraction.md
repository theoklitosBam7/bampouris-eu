---
course: dependency-injection
title: Depend on the Abstraction
description: Replace concrete details with a small contract so a service can accept different implementations.
difficulty: Beginner
durationMinutes: 20
lessonNumber: 2
slug: 0002-depend-on-the-abstraction
objectives:
  - Explain why injecting a concrete class can leave a service tightly coupled.
  - Separate dependency injection (wiring) from dependency inversion (shape).
  - Define a small interface in the consumer's terms and let providers conform to it.
  - Test service logic with a hand-written fake that satisfies the interface structurally.
prerequisites:
  - You completed the first lesson, What Is a Dependency?, or you can write constructor injection.
  - You can read TypeScript interfaces and async methods.
publicationDate: 2026-11-29
updatedDate: 2026-11-29
learnerSources:
  - label: "Robert C. Martin: The Principles of OOD"
    href: http://www.butunclebob.com/ArticleS.UncleBob.PrinciplesOfOod
  - label: "Brett L. Schuchert: DIP in the Wild"
    href: https://martinfowler.com/articles/dipInTheWild.html
  - label: "Kent C. Dodds: Stop mocking fetch"
    href: https://kentcdodds.com/blog/stop-mocking-fetch
  - label: "Vitest: Mocking"
    href: https://vitest.dev/guide/mocking
authoringSource:
  course: dependency-injection-swe
  document: lessons/0002-depend-on-the-abstraction.html
  importedAt: 2026-11-29
status: published
topics:
  - abstractions
  - contracts
  - test doubles
aiAssistanceDisclosure: This lesson was manually adapted and reviewed for the public Astro site with AI assistance.
---

## Objectives

By the end of this lesson, you should be able to:

- Explain why a service that receives a concrete class can stay tightly coupled.
- Say how dependency injection and dependency inversion are different.
- Write a small interface in the consumer's terms and let providers conform to it.
- Test a business rule with a fake, without network access.

## Prerequisites

Complete the first lesson, [What Is a Dependency?](../0001-what-is-a-dependency/), or make sure that you can write constructor injection. You should be able to read TypeScript interfaces and async methods.

## 1. Name what you already did

The first lesson ended with `PriceService` receiving a function of type `(id: string) => Promise<number>`. Look at that type again. It describes **what is needed**: an id goes in and a price comes out. It says nothing about HTTP, URLs, or JSON. You already depended on an [abstraction](../glossary/#abstraction), but the lesson did not use that word.

Many real codebases use a different version. The dependency is injected, but it is **concrete**:

```ts title="trap.ts"
class HttpPriceClient {
  async price(id: string): Promise<number> {
    const response = await fetch(`/api/price/${id}`);
    return (await response.json()).priceUsd;
  }
}

class PriceService {
  // Injected, but it names a concrete class.
  constructor(private readonly client: HttpPriceClient) {}
}
```

The wiring is correct, because the dependency still arrives from outside. But the coupling moved with it. `PriceService` still knows that there is exactly one price source, that the source is HTTP-shaped, and that its class is `HttpPriceClient`. If you add a cached source, a batching client, or a WebSocket feed, the **consumer** must change its own signature. Injection moved the dependency. It did not loosen the [coupling](../glossary/#coupling).

> **The interview trap.** "We use dependency injection, so our code is decoupled." This is not automatically true. Injection is a **technique** (wiring). Inversion is a **principle** (shape). You can inject concrete classes everywhere and stay tightly coupled.

## 2. Invert the arrow

The [Dependency Inversion Principle](../glossary/#dip), from Robert C. Martin, says: _depend on abstractions, not on concretions_. In practice, describe the need in the **consumer's** terms, and let both sides point at that description.

```ts title="after.ts"
// What PriceService needs, in its own terms, not in HTTP terms.
interface PriceApi {
  price(id: string): Promise<number>;
}

class PriceService {
  constructor(private readonly api: PriceApi) {}
}
```

Now compare which module points at which:

<div class="compare-table-wrapper">
  <table class="compare-table">
    <thead>
      <tr>
        <th>Version</th>
        <th>Arrows</th>
        <th>A new price source means</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Before (concrete)</td>
        <td><code>PriceService</code> → <code>HttpPriceClient</code></td>
        <td>Edit the consumer's signature.</td>
      </tr>
      <tr>
        <td>Inverted (abstract)</td>
        <td><code>PriceService</code> → <code>PriceApi</code> ← <code>HttpPriceClient</code></td>
        <td>Write a new class. The consumer does not change.</td>
      </tr>
    </tbody>
  </table>
</div>

The arrow in the middle shows the _inversion_. The concrete client now points **up at the abstraction that the consumer defined**. Before, the consumer pointed down at the client. The details serve the policy, not the other way around.

TypeScript helps here too. Any object with a `price(id)` method satisfies `PriceApi`. Because TypeScript uses [structural typing](../glossary/#interface), a price source does not need to write `implements PriceApi`. Small abstractions are cheap. But do not abstract everything: that is a failure mode, and a later lesson in this course discusses it.

> **The one line to remember.** DI is how the dependency arrives. DIP is what the dependency points at. Wiring compared with shape. Say them together: "injected _and_ abstract: a technique plus a principle."

## 3. Write your first test with a fake

This is where the principle pays off. The checkout service below has a real business rule: 10% off for ten items or more, rounded to cents. It depends only on the abstraction:

```ts title="checkout.ts"
interface PriceApi {
  price(id: string): Promise<number>;
}

class CheckoutService {
  constructor(private readonly api: PriceApi) {}

  async finalPrice(id: string, qty: number): Promise<number> {
    const unit = await this.api.price(id);
    const gross = qty >= 10 ? unit * qty * 0.9 : unit * qty;
    return Math.round(gross * 100) / 100;
  }
}
```

In a real project with [Vitest](https://vitest.dev/guide/mocking), the test needs no network. Because of structural typing, the fake also needs no `implements`:

```ts title="checkout.test.ts"
const fakeApi = {
  price: async (id: string) => ({ "p-042": 1290, "p-007": 499 })[id]!,
};

test("10% discount starts at ten items", async () => {
  const checkout = new CheckoutService(fakeApi);
  expect(await checkout.finalPrice("p-042", 10)).toBe(11610); // 1290 × 10 × 0.9
});
```

The demonstration below runs the same four test cases twice. The first run uses the fake. The second run uses a real API. The `CheckoutService` is the same in both runs.

<div
  class="lesson-demo"
  data-demo-kind="checkout-tests"
  data-lesson-demo
>
  <div class="lesson-demo-heading">
    <span class="lesson-interaction-label">Offline demonstration</span>
    <h4>Run the checkout tests against two dependencies</h4>
  </div>
  <p>
    The service and the test cases stay the same. Only the injected
    <code>PriceApi</code> changes.
  </p>
  <p class="lesson-demo-note" data-demo-network-note>
    <strong>Simulated network-dependent example.</strong> This page has no price
    API, so the real API run does not send a request. It simulates the network
    failure that a test against real infrastructure gets when the service is not
    available.
  </p>
  <div class="lesson-demo-controls">
    <button data-demo-action="fake" type="button">
      Run tests with fake
    </button>
    <button data-demo-action="network" type="button">
      Run tests with real API (simulated)
    </button>
  </div>
  <pre
    aria-atomic="true"
    aria-live="polite"
    class="lesson-demo-output"
    data-demo-output
    role="status"
  >$ waiting. Choose a dependency to test against.</pre>
</div>

The second run fails. Understand why this is important: when a test needs the network, it stops testing your rule and starts testing the world. Such tests are slow, unreliable, and do not run offline. The fake keeps the test focused on your logic. The [test double](../glossary/#test-double) is the return on the design work that [inversion](../glossary/#dip) asked for.

## 4. Retrieve the idea

Try to answer these questions before you open the model answers:

1. What does dependency inversion require that injection alone does not?
2. In the `after` version, which code owns the `PriceApi` abstraction?
3. Why can the fake satisfy `PriceApi` without `implements`?
4. What does the failure of the real API run prove?

<div class="lesson-quiz" data-lesson-quiz>
  <script type="application/json">
    {
      "title": "Four-question retrieval quiz",
      "questions": [
        {
          "question": "What does dependency inversion require that injection alone does not?",
          "options": [
            "Depend on an abstraction, not a concretion",
            "Depend on a framework, not a library",
            "Depend on a singleton, not a factory",
            "Depend on an import, not a global"
          ],
          "answer": 0,
          "explain": "Injection changes how the dependency arrives. Inversion changes what it points at. You can inject a concrete class and stay tightly coupled."
        },
        {
          "question": "In the after version, which code owns the PriceApi abstraction?",
          "options": [
            "The consumer, PriceService, defines it",
            "The provider, HttpPriceClient, defines it",
            "The test runner, Vitest, configures it",
            "The framework, Angular, injects it"
          ],
          "answer": 0,
          "explain": "The consumer describes its need in its own terms, and providers conform. That ownership flips the arrow: details point up at the policy."
        },
        {
          "question": "Why can the fake satisfy PriceApi without writing implements?",
          "options": [
            "TypeScript checks shape structurally, so declarations are not required",
            "TypeScript erases interfaces at runtime, so nothing remains to check",
            "The compiler accepts any function that returns plain numbers",
            "The fake inherits the interface through prototype delegation"
          ],
          "answer": 0,
          "explain": "With structural typing, any object with a price(id) method fits PriceApi. A declared implements clause is documentation, not a requirement."
        },
        {
          "question": "The real API run failed. What does that failure prove?",
          "options": [
            "A test that needs infrastructure tests the world",
            "The discount rule is wrong and needs a fix",
            "The fake has the same bug as the real API",
            "The interface is too narrow for production use"
          ],
          "answer": 0,
          "explain": "The rule is the same in both runs. Only the dependency is different. A test that needs the network tests the world, not your logic."
        }
      ]
    }
  </script>
  <noscript>
    <p>Enable JavaScript to answer this quiz and receive feedback.</p>
  </noscript>
</div>

<details class="lesson-reveal">
  <summary>Show model answers</summary>
  <ol>
    <li>Dependency inversion requires the service to depend on an abstraction, not on a concrete class. Injection only changes how the dependency arrives.</li>
    <li>The consumer, <code>PriceService</code>, defines <code>PriceApi</code> in its own terms. Providers such as <code>HttpPriceClient</code> conform to it.</li>
    <li>TypeScript checks shapes structurally. Any object with a matching <code>price(id)</code> method satisfies the interface.</li>
    <li>A test that needs real infrastructure tests the world, not the business rule. The rule did not change between the two runs.</li>
  </ol>
</details>

<details class="lesson-reveal">
  <summary>"Dependency inversion is..." Finish the sentence</summary>
  <p>It is the principle of depending on abstractions, not on concretions. The consumer defines the interface it needs, and providers conform to it. Robert C. Martin named the principle. It flips the arrow so that details point up at the policy.</p>
</details>

<details class="lesson-reveal">
  <summary>DI compared with DIP, in one sentence</summary>
  <p>DI is wiring: dependencies arrive from outside. DIP is shape: dependencies point at abstractions. The goal is injected <em>and</em> abstract. Injected but concrete is the common half-measure.</p>
</details>

## Exercises

1. Find a service in your code that receives a concrete class through its constructor. Write down which details of that class the service actually uses.
2. Write an interface that names only those details, in the service's terms. Change the constructor parameter to that interface.
3. Write a fake as a plain object literal, without `implements`. Use it to test one business rule of the service.
4. Draw the arrows before and after the change. Which module now owns the abstraction?

## Further reading

- [DIP in the Wild, Brett L. Schuchert](https://martinfowler.com/articles/dipInTheWild.html). This article gives the wiring, direction, and shape framing that this course uses. It also shows where DIP is useful in practice: time, logging, and repositories.
- [The Principles of OOD, Robert C. Martin](http://www.butunclebob.com/ArticleS.UncleBob.PrinciplesOfOod). This is DIP from the engineer who named it.
- [Stop mocking fetch, Kent C. Dodds](https://kentcdodds.com/blog/stop-mocking-fetch). It explains why a hand-written fake is better than patching globals.
- Review the [course glossary](../glossary/) and the [further reading](../resources/) before the next lesson, Inversion of Control.

## Citations

- Martin, [The Principles of OOD](http://www.butunclebob.com/ArticleS.UncleBob.PrinciplesOfOod). This page defines DIP: "depend on abstractions, not on concretions."
- Schuchert, [DIP in the Wild](https://martinfowler.com/articles/dipInTheWild.html). This article explains the wiring and shape framing.
- Dodds, [Stop mocking fetch](https://kentcdodds.com/blog/stop-mocking-fetch). This article explains fakes compared with patched globals.
- Vitest, [Mocking](https://vitest.dev/guide/mocking). This guide covers test doubles when a hand-written fake is not sufficient.
