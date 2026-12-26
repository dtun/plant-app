# ADR-0004: No comments in code

- **Status:** Accepted
- **Date:** 2026-12-26

## Context

Most comments in this codebase restated the code beside them. Examples were section banners in `schema.ts`, doc blocks that repeated function names (`getCurrentMonth`: "Get current month"), and per-line color names. Some stood in for a missing type. `// 'free' | 'pro'` sat next to `Schema.String`. `// -1 for unlimited` explained a magic number. A few had drifted from the code or held untracked to-dos.

A handful did carry reasons that the code can't show. One explained why `use-keyboard-following-list.ts` opts out of React Compiler. Others covered how the AI SDK wraps errors, and why `failures.ts` never forwards `error.message`. Nothing checked any of them, so they could go stale without anyone noticing.

## Decision

Source files have no comments. The local ESLint rule `keeptend/no-comments` (`eslint-rules/no-comments.js`) reports every comment in JS and TS files. Mobile and web lint run it in CI. lint-staged runs it on every staged JS or TS file, root files included.

Tool directives stay, because they are instructions to a tool rather than prose: `eslint-disable`, `eslint-enable`, `@ts-expect-error`, `@ts-ignore`, `@ts-nocheck`, `@ts-check`, triple-slash references, `prettier-ignore`, and shebangs. Generated files (`.expo/`, `expo-env.d.ts`, `uniwind-types.d.ts`, `next-env.d.ts`, compiled Lingui catalogs) are ignored.

The rule is autofixable, so `eslint --fix` deletes comments. lint-staged runs it on every commit. A comment written in a staged file is removed at commit time, not rejected.

Put the reason somewhere a tool checks it, or where it stays tied to the change:

- A name: a function, variable, or test name that says what the comment said.
- A type: a literal union, a branded type, or a discriminated result in place of a sentinel.
- A test that fails when the reason stops holding.
- The commit message, for why a line changed. `git blame` leads to it.
- An ADR, for a decision that spans files.

## Consequences

- The rule covers JS and TS only. CSS, YAML, and shell comments are untouched.
- The reasons removed in `refactor: remove all code comments` survive only in git history. Some are pinned by tests. The "secret handling" suite in `handlers.test.ts` fails if provider error detail reaches a response. Failure mapping is tested against real SDK errors (ADR-0003). Others have no pin. These are the React Compiler opt-out (`"use no memo"`) in `use-keyboard-following-list.ts`, the scroll-to-end retry in `message-list-context.tsx`, and the missing `flexGrow` in `message-list.tsx`. Someone who "cleans up" one of those gets no warning.
- `lint-staged` deletes comments silently. An author who wants to keep a reason has to move it into one of the places above before committing.
