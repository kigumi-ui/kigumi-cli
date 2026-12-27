---
name: wa-upgrade
description: >
  Upgrade Kigumi to a newer Web Awesome version, complete across wrappers,
  new components, skills and docs. Use when bumping Web Awesome, when a
  `wa-upgrade` issue is picked up, or when asked what a Web Awesome release
  means for Kigumi.
user-invocable: true
allowed-tools: Read, Glob, Grep, Bash, Edit, Write, WebFetch
---

# Web Awesome Upgrade

The **ledger** drives this skill: one file, `.claude/plans/<date>-wa-<version>.md` (gitignored), with a row for every upstream change and a verdict on each. Three sources feed it, because each one misses what the others show: the changelog has behaviour but no silent API removals, the manifest has API but no behaviour, the rehearsal shows what breaks in Kigumi.

Steps 1 to 4 change no tracked file. Stop after step 4 when the question was only what a release means.

## 1. Check that the upgrade can land

- The Pro version must become available as `@kigumi-ui/webawesome-pro` before the bump can merge. Ask the user whether the license covers the release dates; the license rule is in the "Pro package" item of the version bump checklist in `AGENTS.md`.
- Target the newest version. Analyse each version in between on its own, ship once: a fix in a later version often undoes a regression from an earlier one.

Done when the target is agreed and the license question is answered or listed as open.

## 2. Fill the ledger, one version at a time

For each version step (3.14 -> 3.15, then 3.15 -> 3.16):

- **Changelog**: read https://webawesome.com/docs/resources/changelog in full, straight from the page. A summary drops entries.
- **API**: `pnpm check:wa-upgrade <from> <to>` lists new components and every name added, removed or deprecated.
- **Files**: `npm pack` both versions into a scratch directory and diff `dist/styles`, `dist/events/*.d.ts` and the dependencies in `package.json`.
- **JavaScript-only API**: for new components, list public properties without an attribute (`valueFormatter`, for example). `validate:cem-sync` names each described one on a wrapped component, but cannot see an unwrapped component's.

The Free package describes only Free components. Mark every Pro row "open until the Pro package is installed" and return to it in step 5.

Give each row one verdict:

| Verdict | Meaning                                         |
| ------- | ----------------------------------------------- |
| auto    | Ships with the package, Kigumi does nothing     |
| test    | Ships with the package, look at it in Storybook |
| change  | Kigumi must change; name the file               |

Done when every changelog entry and every line of the report has a row and a verdict. Grep the repo before writing "auto": our stories, Studio and skills use the changed names too.

## 3. Rehearse

`.claude/skills/wa-upgrade/scripts/rehearse.sh <version>` regenerates everything in a throwaway copy, then runs the Template typecheck, `validate:cem-sync` and the unit tests; it exits 1 when one fails. It works before the new Pro package exists by laying the new Free parts over the installed Pro version, so Pro-only components stay on the old version and the output lists them as NOT verified. Run it for the pinned version first: that baseline must be green, or the other results mean nothing.

Done when every red line of the target run maps to a ledger row, and the Pro rows stay open if the output says NOT verified.

## 4. Put the decisions to the user

These are the user's, each with options and a recommendation:

- A name that disappears from a wrapper (prop, method, value): keep it deprecated until the next major (`deprecated`, `deprecatedValues` or `deprecatedMethods` in the registry), or remove it and ship a major.
- Each new component: wrap now, or list in `INTENTIONALLY_UNWRAPPED` with the reason. Experimental status alone has not been a reason to wait.
- JavaScript-only API: how the wrapper offers it in each framework.
- A parent that finds children by tag name among its direct children: the Angular host element hides them (issue #146).
- Tier: compare the registry tier with what the Free package contains.

Split the work so everything that needs no Pro package merges first.

Done when no row still needs a decision.

## 5. Build

Work through "Checklist: Web Awesome Version Bump" in `AGENTS.md`, and for each new component "Checklist: Before Adding New Component" with the `generate-component-wrapper` skill. Install the Pro package first and close the open Pro rows with the same comparison against its manifest.

Done when both checklists are ticked and `pnpm validate:cem-sync` prints a pass with 0 warnings.

## 6. Agent surfaces

The generator updates `.claude/skills/shared/*-api-surface.md`. These are written by hand:

- `kigumi-compose-*` selection tables and examples: new components, replaced hand-built versions, deprecated values and part names.
- `kigumi-theme` references: tokens, source version.
- `llms.txt`: ships in the npm package; every registry component belongs in it.
- `docs/src/stories/AgentSkills.mdx` when Web Awesome changes its own skills (https://webawesome.com/docs/ai).

Compare facts with the skills in the package's `dist/skills/` and write the text in our own words.

Done when a grep for each deprecated name from the ledger finds no hand-written use, every new component is in a selection table and in `llms.txt`, and the evals of each changed skill have run.

## 7. Close the ledger

Every "change" row names its commit, every "test" row says what was looked at. Update this skill where the upgrade showed a gap.
