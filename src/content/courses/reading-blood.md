---
slug: reading-blood
title: Reading Blood for TypeScript Developers
description: Learn to read Blood, a compiled language without a garbage collector, by comparing it with TypeScript line by line.
difficulty: Intermediate
featuredComparison: reading-blood/errors
topics:
  - Blood
  - TypeScript
  - ownership
  - typed errors
objectives:
  - Read a Blood function signature and say what the function needs, changes, and can fail with.
  - Follow a value as functions borrow it, change it, and take it.
  - Compare what the Blood and TypeScript compilers catch, and what each lets through.
  - Read a complete command-line program in Blood, with its tests.
prerequisites:
  - You can read TypeScript functions, types, and promises.
  - You do not need to install Blood or know another compiled language.
publicationDate: 2026-12-28
updatedDate: 2026-12-28
learnerSources:
  - label: "Blood website"
    href: https://blood-lang.org/
  - label: "Blood repository"
    href: https://github.com/anomalyco/blood
  - label: "Giuseppe Gurgone: Blood for TypeScript developers (video, 10 minutes)"
    href: https://x.com/giuseppegurgone/status/2136445325997220075
  - label: "Giuseppe Gurgone: Blood for TypeScript developers, extended tour (video, 21 minutes)"
    href: https://x.com/giuseppegurgone/status/2136445329327485311
aiAssistanceDisclosure: An AI agent, Amp, wrote and revised most of this course. The main Blood programs were tested with the version shown in each lesson.
plannedLessons:
  - lessonNumber: 1
    section: Values and types
    slug: functions
    status: published
  - lessonNumber: 2
    section: Values and types
    slug: structs
    status: published
  - lessonNumber: 3
    section: Values and types
    slug: lists
    status: published
  - lessonNumber: 4
    section: Values and types
    slug: options
    status: published
  - lessonNumber: 5
    section: Values and types
    slug: refinements
    status: published
  - lessonNumber: 6
    section: What the compiler tracks
    slug: errors
    status: published
  - lessonNumber: 7
    section: What the compiler tracks
    slug: services
    status: published
  - lessonNumber: 8
    section: What the compiler tracks
    slug: ownership
    status: published
  - lessonNumber: 9
    section: What the compiler tracks
    slug: enums
    status: published
  - lessonNumber: 10
    section: Whole programs
    slug: complete-file
    status: published
  - lessonNumber: 11
    section: Whole programs
    slug: cleanup
    status: published
  - lessonNumber: 12
    section: Whole programs
    slug: json
    status: published
  - lessonNumber: 13
    section: Whole programs
    slug: tasks
    status: published
  - lessonNumber: 14
    section: Whole programs
    slug: generated-tests
    status: published
  - lessonNumber: 15
    section: Build a command
    slug: parsing
    status: published
  - lessonNumber: 16
    section: Build a command
    slug: filters
    status: published
  - lessonNumber: 17
    section: Build a command
    slug: command-line
    status: published
---

When a coding agent writes the code, your part is to read it. This course teaches you to read a language you have never written, by using the one you already know.

Each lesson puts a Blood program next to the TypeScript that does the same job. Select a line to see what it means and which TypeScript lines match. Then break the program and guess which compiler notices.

Blood is an early pre-alpha and its rules still change. It is a language to learn from, not one to ship.
