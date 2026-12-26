# Glass-box agent Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (inline).

**Goal:** One operable, inspectable agent replaces `AgentDemo.astro` and `Trace.astro`.
**Architecture:** Pure run logic in `lib/agent.ts`; a small store read by one 3D board; one Astro section owns the DOM.
**Spec:** `../specs/2026-12-26-glass-box-agent-design.md`

## Global Constraints
- No new dependencies. No live model. Nothing sends without the visitor's submit.
- Commit only when Hashir asks.

## Review Focus
- Choosing another need while a message is sending: ignored.
- Edited draft, then run reaches the gate: the edit is kept.
- Failed send: back to waiting, text kept, email link offered.
- Content from Sanity with other slugs: proof chosen by keywords.
- Motion off / no WebGL: the run still completes.

- [ ] Task 1: `lib/agent.ts` (`STEPS`, `NEEDS`, `start`, `tick`, `approve`, `settle`, `stage`, `findProof`, `draft`, `sourceOf`), tests first in `tests/unit/agent.test.ts`.
- [ ] Task 2: `components/Agent.astro`, hero console, `lib/board.ts`, `scene/board.ts`; delete the old demo, trace and their libs.
- [ ] Task 3: e2e tests in `tests/e2e/agent.spec.ts`, update old ones, check desktop and phone.
