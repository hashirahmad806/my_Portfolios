# Glass-box agent: design

Approved in conversation on 2026-12-26. Changes revisions 5 and 6 of the portfolio redesign spec.

## Intent
A recruiter or client should see within a minute that Hashir engineers agents. Visitors operate the agent and inspect it.

## What the visitor gets
- **Hero:** name and text unchanged. The right side is a console: portrait in colour and "What do you need?" with three choices (invoice reminders, a clinic website, an AI hire). No auto-start.
- **One agent section** replaces the approval demo and the five-stage trace: plan, find proof, draft, approve, send. A 3D board, the matching real project, and an editable message.
- **X-ray:** a switch turns the board to wireframe and shows, per step, the rule, the data, the real source code and the time measured in this browser.
- **Approval:** nothing is sent until the visitor gives name and email and presses "Approve and send". No timed self-approval. It posts to the existing contact route; on failure the email link is offered.

## Rules
- Fixed rules, no live model, and the page says so.
- Motion off: the run goes straight to approval. No WebGL: the step list carries the run.

## Approaches
1. Glass-box agent (chosen): one idea, shows agent design, UI and backend.
2. X-ray on every section: mostly impresses developers.
3. Flight recorder of the visit: says less about client work.
