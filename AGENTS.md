# Agent Instructions

## Done Means Verified
- Never say "done", "locked", "verified" or "merged and live" unless you checked it yourself in this session against the real source (GitHub master, the live site, the database), not your local copy.
- For UI work: before calling it done, screenshot each changed screen at 1440px and 390px wide, check fonts, minimum text size and alignment against DESIGN.md, fix any mismatch, and attach the screenshots as proof.
- Checkpoint every hour: while working, commit and push a "WIP: checkpoint <what's in progress>" save to your branch at least every hour, only if there are real changes since the last push, and after each real step (a feature working, a test passing). Never wait for the session to end. The last push time is how Ramon sees progress and when work stopped.

## Clickable Mock
**Clickable mock (option):** For any UI work, offer a clickable mock alongside Design Picks: root `mock.html`, opening with no install or server, running the real screens with made-up data only, with `open-mock.command` / `open-mock.bat` launchers.
Include Desktop (full 1440 layout scaled to fit) and Mobile (phone frame) buttons plus shortcuts to each main screen; refresh it with every screen change and check both modes before saying it's done.
Offer to put it live on Vercel (the project's normal Vercel setup) so anyone with the link can view it and it redeploys on every push for live updates while presenting; fake data only, and turn on Vercel password protection if the project is private.
When a UI change is pushed, ask: 'Want to present the latest version?'; if yes, open the live Vercel link or `mock.html` in presentation mode (full screen, with the Desktop/Mobile toggle) and keep it updating with each later push without restarting.

## Startup Check: Map and Design First
- Also at startup, if the brand has a DESIGN.md but no stylescape or brand deck (in RB112278/style-guides/brands/<brand>/ or the repo's design/ folder), ask first: '<Brand> has no stylescape or brand deck yet. Want me to build them from the locked DESIGN.md? (Say skip to pass.)'
  Ask once and keep working without waiting for an answer. If Ramon says "skip" or "not now", continue the job and don't ask again that session.
  If yes and DESIGN.md exists, build brand-deck.html straight from its locked colors, type and buttons, with no new directions unless Ramon asks, and PR it to style-guides/brands/<brand>. Never invent colors outside the locked palette.
