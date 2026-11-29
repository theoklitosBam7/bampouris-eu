# Public Portfolio, Blog, and Learning Library

The public site of a software engineer who builds tools for AI coding agents. It has three separate parts: a portfolio of his work, a blog, and a learning library of technical courses.

## Language

### Portfolio and positioning

**Positioning**:
The short statement of who the site owner is and what he builds, repeated across the public site. It leads with what he builds and the evidence for it, not with a list of technologies.
_Avoid_: Bio, tech stack

**Area of work**:
A category of the owner's work, presented with a description, **Technology tags**, and the **Portfolio projects** that give evidence for it.
_Avoid_: Skill, expertise, service

**Portfolio project**:
A selected piece of work presented as evidence of an **Area of work**. It is separate from a **Course** and from a **Blog article**.
_Avoid_: Project (when referring to a published portfolio item), repo

**Featured project**:
A **Portfolio project** chosen for prominent display, with a curated description.
_Avoid_: Showcase, highlight

**Technology tag**:
A label that names a technology used in an **Area of work** or **Portfolio project**. It is supporting detail, never the headline of the **Positioning**.
_Avoid_: Tech stack, skill, logo wall

### Blog

**Blog article**:
A long-form editorial publication on the blog, also called a post. It may relate to a learning topic, but it is not a **Lesson**.
_Avoid_: Lesson, tutorial (when referring to the content type)

### Learning library

**Learning library**:
The public collection of **Courses**. It is separate from the blog.
_Avoid_: Lessons (when referring to the whole collection), blog

**Course**:
An ordered set of **Lessons** with a purpose, **Learning objectives**, **Prerequisites**, a **Difficulty**, and **Course references**.
_Avoid_: Course shell, learning path (when naming the domain object)

**Course landing page**:
The learner-facing overview of a **Course**: its purpose, scope, outcomes, **Prerequisites**, **Course sequence**, and **Course references**, shown before the learner opens a **Lesson**.
_Avoid_: Course shell

**Course sequence**:
The ordered progression of **Lesson entries** within a **Course**.
_Avoid_: Curriculum (when referring only to the ordered lesson list)

**Lesson entry**:
An item in a **Course sequence** that identifies and summarises one **Lesson**, whether it is a **Planned lesson** or a **Published lesson**.
_Avoid_: Lesson (when referring only to a roadmap item), lesson card

**Lesson**:
A learner-facing instructional unit within a **Course** that explains one bounded subject. It can include examples, practice, pitfalls, and references.
_Avoid_: Lesson entry, blog article

**Planned lesson**:
A **Lesson entry** whose learner-facing instructional content is not yet available.
_Avoid_: Draft lesson, unavailable lesson

**Published lesson**:
A **Lesson** whose learner-facing instructional content is available as part of a **Course**.
_Avoid_: Live lesson, available lesson

**Pilot**:
A limited first release of a **Course**, used to test the course format before more material is published.
_Avoid_: Difficulty, lesson status, beta

**Course lifecycle**:
The release state of a **Course**: **Pilot** or published. It is distinct from **Lesson availability**.
_Avoid_: Lesson status

**Lesson availability**:
The state of an individual **Lesson entry**: planned or published. It is distinct from the **Course lifecycle**.
_Avoid_: Course status

### Learning design

**Difficulty**:
A broad classification of learner level: beginner, intermediate, or advanced. It indicates the expected level of the material and does not replace **Prerequisites**.
_Avoid_: Prerequisite

**Prerequisite**:
Knowledge or experience a learner should have before beginning a **Course** or **Lesson**.
_Avoid_: Difficulty

**Learning objective**:
A capability the learner gains by completing a **Course** or **Lesson**. It describes an outcome, not only a subject.
_Avoid_: Topic, subject

**Topic**:
A subject label used to classify or discover learning content. It does not state what the learner will be able to do.
_Avoid_: Learning objective, learning outcome

**Quiz**:
A short knowledge check that gives immediate correctness feedback, an explanation, and an opportunity to retry.
_Avoid_: Assessment (when referring to a short lesson knowledge check)

**Retrieval prompt**:
A prompt that asks the learner to recall or explain a concept before showing a model answer.
_Avoid_: Say-it-aloud prompt, quiz

**Demonstration**:
A runnable or inspectable example that shows how a concept works.
_Avoid_: Production example

**Offline-safe demonstration**:
A **Demonstration** that can be understood or run without a backend or network connection.
_Avoid_: Mocked demo

**Network-dependent example**:
An example whose operation depends on an external service or network connection, labelled as such for learners. It is distinct from an **Offline-safe demonstration**.
_Avoid_: Offline demo

### References and origin

**Course reference**:
A learner-facing reference attached to a **Course**: a **Course glossary** or **Further reading**.
_Avoid_: Source, bibliography

**Course glossary**:
A **Course reference** that defines the important terms for a **Course** or **Lesson**.
_Avoid_: Glossary (without a qualifier), reference page

**Further reading**:
A **Course reference** that lists **Learning resources** chosen for further study. It is not a record of where the course or lesson originated.
_Avoid_: Source (without a qualifier), bibliography

**Learning resource**:
An external item that supports further study, such as documentation, an article, or a book. It belongs in **Further reading**, not in a **Source traceability record**.
_Avoid_: Authoring source

**Authoring source**:
The original instructional material from which a public **Course** or **Lesson** is prepared. It is distinct from the **Learning resources** in **Further reading**.
_Avoid_: Curated source

**Source traceability record**:
A record of where public learning material came from, pointing to its **Authoring source**. It is not a learner-facing reference.
_Avoid_: Source (without a qualifier), further reading, citation
