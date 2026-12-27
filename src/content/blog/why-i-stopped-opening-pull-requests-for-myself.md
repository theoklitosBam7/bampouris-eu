---
title: "Why I stopped opening pull requests for myself"
description: "How AI coding agents changed the way I maintain my own GitHub repositories, and why I still review, test and sign the code I ship."
pubDate: "2026-12-27"
heroImage: "./images/why-i-stopped-opening-pull-requests-for-myself.png"
tags: ["ai-agents", "code-review", "workflow"]
---

In early December, I opened [a pull request on tb-pi-package](https://github.com/theoklitosBam7/tb-pi-package/pull/77) to improve the way the repository handled pull requests. The release notes came from squash commit subjects, so I added a CI check to enforce Conventional Commit titles and breaking-change markers. An incorrectly titled PR could end up in the wrong section of the changelog.

It was a sensible change for the workflow I had at the time. A few weeks later, the question I find myself asking is whether I need to open a pull request in the first place.

Most of the GitHub repositories I maintain are my own projects. I decide what to build, work with coding agents to implement it, review the result and decide when it is ready. Increasingly, I do all of that before I push to `main`. I have no reason to create a PR simply to approve my own work.

## What Thorsten Ball made me reconsider

I have been following Thorsten Ball's writing on the way the Amp team builds software. In his October talk, [How Thorsten Ball Uses Amp](https://ampcode.com/time-capsules/6?t=1530), he explains why the team pushes directly to `main`, even though agents produce much of the code. He returned to the subject in [a December post](https://x.com/thorstenball/status/2134975873790967939) about pull requests in personal projects.

The argument that resonates with me is about the cost of making a change. When an agent can implement a small feature, run tests and show me the result in one session, the rest of the workflow deserves another look.

A PR used to give me a place to bring a completed change to someone else's attention. That still makes sense when several people need to coordinate. On a project I maintain alone, I often know the change is ready before the PR exists. Opening the PR, waiting for its checks and squash-merging it becomes a second way to express a decision I have already made.

Thorsten also talks about asking agents to demonstrate that their changes work and spending more review time on the code whose failure matters most. That part is more interesting to me than the absence of PRs. If I can reproduce a bug, see a regression test fail, observe it passing after the fix and try the result in the running application, I have something useful to review.

I do not need to adopt every aspect of Amp's workflow for this idea to apply to mine. Amp has its own infrastructure, production visibility and rollout controls. I work on a different set of projects, often on my Mac, using tools such as pi, Codex and Amp.

## I still review the code

In November, I wrote [What Makes an AI Coding Agent Worth Trusting](https://www.bampouris.eu/blog/agents-worth-trusting/). I described my use of repository instructions, small commits, an independent reviewer, browser verification and an action policy for risky operations.

I have also invested in PR-based review tooling. I set up Kitsos Reviews, a separate GitHub App identity for posting review findings. On [Markdown Studio's Mermaid insertion PR](https://github.com/theoklitosBam7/markdown-studio/pull/184), the reviewer compared two revisions using a matrix of 16 insertion cases. The first fix brought the number of passing cases from three to twelve. The [follow-up review](https://github.com/theoklitosBam7/markdown-studio/pull/184#pullrequestreview-6319069395) identified four remaining failures, and another fix addressed nested Markdown and unclosed fences before the PR was merged. A green checkmark on the general test suite would not have answered the same question about nested Markdown.

What I want from reviews like that is a complete pass, with reproducible findings grouped together, and a follow-up that checks the same failures against the fix. I would rather not discover a different pre-existing problem on every iteration. There is real value in the evidence whether the review is posted on GitHub or happens before the commit leaves my machine.

I still stand by those practices. What has changed is where I do the review.

A separate agent can read a working-tree diff or a local commit as easily as it can read a GitHub pull request. For example, I can let an implementer complete a task, pass the diff and the original requirements to a reviewer in a fresh session, then ask the implementer to address all confirmed findings. The reviewer does not need write access, and I don't expect it to find a problem just because I asked for a review.

My [pi package](https://github.com/theoklitosBam7/tb-pi-package) already gives me these building blocks. The implementer, reviewer and scout have distinct jobs and separate contexts. I can use a different model for the review when the risk warrants it.

I also want evidence specific to the change. A one-line CSS fix needs a different check from a change to an agent's permission handling. A browser screenshot may be useful for the first; for the second I need to read the decision logic and test denial, failure and unexpected input. An agent's confidence is not a test result.

## Verdict Kit changed my default

[Verdict Kit](https://github.com/theoklitosBam7/tb-verdict-kit) is where my move to direct-to-main development became most explicit. Its [AGENTS.md](https://github.com/theoklitosBam7/tb-verdict-kit/blob/main/AGENTS.md) defines the workflow: changes land directly on `main`, with the verification commands run again before each commit. It also requires a failing test before implementing changes to executable behavior. That is my workflow as the maintainer; outside contributors still submit pull requests and go through the project's contribution checks.

For source changes, the prescribed checks are:

```bash
pnpm run lint:check
pnpm run fmt:check
pnpm run typecheck
pnpm run build
pnpm test
```

The [CI workflow](https://github.com/theoklitosBam7/tb-verdict-kit/blob/main/.github/workflows/ci.yml) runs checks on pushes to `main` as well as pull requests. It also packages and installs Verdict Kit on two Node.js majors. That matters for something distributed as an npm package and used through an SDK, CLI and MCP server.

I care about the behavior at those entry points. Does the installed package actually work? Does the CLI return the expected exit code? Does the MCP server keep diagnostics out of its protocol output? A conventional PR approval tells me much less about those questions than targeted integration tests.

The release process also no longer needs a PR title as its source of truth. In Verdict Kit, I use [git-cliff](https://github.com/theoklitosBam7/tb-verdict-kit/blob/main/cliff.toml) to draft release notes from the user-facing commits since the last version tag. I review that draft before tagging. The history does the job I previously assigned to squash PR titles.

Verdict Kit itself is a good reminder that trust has limits. Its action policy can recommend allowing, reviewing or blocking a tool call. It does not grant authorization. The host's native permissions, sandbox and confirmation steps remain in charge. The same principle applies to agents and Git: removing a PR step is not permission for an agent to push without my approval.

## What I put in place of the PR gate

Here is the process I want an agent to follow on my own repositories before a direct push:

1. Start from the latest `main` and inspect the state of the working tree. Preserve unrelated work.

2. Read the relevant `AGENTS.md` and the requirements. Make a change small enough to test and revert.

3. Run focused regression tests, then the project's prescribed checks. For UI work, exercise the actual interface in a browser or native application.

4. Review the diff. For consequential code, use a separate reviewer and verify its findings before fixing them.

5. Inspect the staged changes, create a signed commit and push only when authorized. Never force-push shared `main`.

6. Verify the commit on GitHub, watch CI, and check the deployment or package as appropriate.

There is an important difference between checking a change before a push and receiving a CI result afterward. In a direct-to-main workflow, CI cannot prevent a broken commit from entering the branch. If it fails, I need to address it before releasing, either with a small verified fix or a signed revert. And if a repository deploys automatically from `main`, I have to be especially careful about when that deployment can happen.

## Protect `main` without requiring PRs

I recently configured [a GitHub ruleset for Katharografo](https://github.com/theoklitosBam7/katharografo/rules/30557445), my tool for converting Greeklish to Greek on the user's own device. The ruleset requires verified commit signatures and linear history. It blocks force pushes and deletion of `main`. It does not require opening a pull request.

Those rules protect the properties of the branch that matter to me. A signed commit gives me a verifiable signing identity; it does not certify that the implementation is correct. The tests still matter. The local checks matter even more when a repository does not yet have a required CI status check.

I prefer signing on my Mac with the signing configuration I already use. Keeping a clean, linear history also makes it easier to understand the agent's work after the fact. I want a commit to explain what changed and why. If the code is doing something surprising, that explanation belongs in the relevant documentation or architecture decision record as well.

The Amp team has published [its own approach to change controls](https://ampcode.com/notes/thats-not-soc-2-compliant). Restricted push access, signatures, CI and a linkable record of agent work are examples of controls that do not inherently need a PR. I find that more constructive than debating whether one GitHub feature should be mandatory for every team.

## Where I still want pull requests

[Markdown Studio](https://github.com/theoklitosBam7/markdown-studio) is one project where I deliberately keep the PR workflow. Its existing review and release process is tied to pull requests, and I see no reason to rip that out just to be consistent with a newer repository.

PRs are also useful when someone else contributes. Recently, a contributor opened [a PR proposing a short promotional video](https://github.com/theoklitosBam7/markdown-studio/pull/206). It changed the README rather than application code. The PR gave us a natural place to discuss whether a recording of the actual editor would be more useful to visitors.

A contribution from a fork is different from a change I have commissioned in my trusted working tree. Before running it, I inspect the diff and pay particular attention to workflows, install scripts, dependencies and binaries. I keep GitHub's fork workflow approval gate enabled and prefer isolated checks without secrets or a signing identity. If I need to integrate an unsigned contribution locally to satisfy branch protections, I want to preserve the contributor's attribution.

I also still value a separate branch when experimenting with a large refactor or coordinating parallel implementations. I can work on that branch without opening a PR. The branch and the review interface are separate decisions.

## Start with the controls, not the ceremony

I am not proposing that every engineering team remove its PR requirement. It may be the right approval mechanism for a shared service, a sensitive change or an organization with a separate release owner. The cost of getting a change wrong is not the same everywhere.

But I would encourage maintainers of personal projects to look at their last few pull requests. What did the PR itself accomplish? Did it bring in another person, provide a required check or serve a release process? Or did it just ask me to merge something I had already reviewed?

If the answer is the latter, I would rather spend that time making the codebase easier for an agent to understand, adding a good regression test and improving the evidence I receive before a push.

For my projects, that is the direction I am taking. `main` is where completed work belongs. A pull request remains a useful tool when it solves a real problem, and it no longer has to be the default.
