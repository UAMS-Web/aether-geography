# Decision log

The canonical record of **why** this repository is the way it is: the reasoning and the **rejected alternatives** behind decisions that have closed. It is the guard against silently reopening a settled decision.

**Consult it before acting.** Before proposing a change, reopening a question, or picking an approach, check here first: the path under consideration may already be a decided-and-recorded one, or an explicitly rejected one. If it is, follow the record (or make the case to revisit it); do not quietly re-decide.

**When a seam closes, record the verdict in both places.** Capture the *what*, *why* and rejected alternatives **here** (the cross-ticket index) **and** in the GitHub issue's `## Decision` section (the per-ticket record), keeping the two in sync. This file does not replace the issue tracker, which stays the system of record for a single ticket's status.

See the [`design-decision-forks`](../.claude/rules/design-decision-forks.md) rule for how a fork is surfaced and driven to resolution before its verdict lands here.

## How to add an entry

Oldest first, one entry per closed decision, so **a new entry is appended to the end of the file**. Keep it terse; the issue carries the depth. Each entry is preceded by exactly one blank line, which `.claude/skills/decision-log/scripts/check-decision-log-order.mjs` enforces along with the date order. The file is marked `merge=union` in `.gitattributes`, so two branches that each append an entry merge without a conflict.

```markdown
## YYYY-MM-DD: <short decision title> (<#issue or area>)

**Decision.** <what was decided, in a sentence or two>

**Why.** <the reasoning that settled it>

**Rejected.** <the alternatives considered, and why each lost>

**Companion.** <link to the GitHub issue holding the full reasoning>
```

---

## 2026-11-28: The geographic locations collection is its own add-on (UAMS-Web/aether-geography#1)

**Decision.** `uams-web/aether-geography` (namespace `UAMSWeb\Aether\Geography`, like `aether-people`, `aether-redirects` and `aether-tables`) is a separate add-on that holds the `geographic_locations` collection. It was started from `UAMS-Web/statamic-addon-template`, and it carries no synced files until it is onboarded to the sync. It is MIT licensed (`LICENSE`, `"license": "MIT"`), the same as the other add-ons, ahead of UAMS legal's general decision (`UAMS-Web/uams-statamic#261`).

**Why.** `UAMS-Web/uams-statamic#1608` decided that every collection still in the site moves to an add-on, and placed `geographic_locations` in `aether-geography`. The collection is read from outside its own blueprint: the posts blueprints reach it through the `uamsweb_creativework_location` fieldset. A package of its own lets a consumer require the collection and release it independently, instead of reading it out of the site.

**Rejected.** Leaving the collection in the site (`UAMS-Web/uams-statamic#1608` moves every remaining collection). Putting it in `aether-clinical` (`UAMS-Web/uams-statamic#1606` left `geographic_locations` undecided, and `UAMS-Web/uams-statamic#1608` then settled it as its own add-on).

**Companion.** `UAMS-Web/aether-geography#1`, `UAMS-Web/uams-statamic#1606` and `UAMS-Web/uams-statamic#1608`.

## 2026-12-14: The `pest` job runs on Windows as well as Linux (#93)

**Decision.** `ci.yml` passes `windows-jobs: pest` to the shared chain. There is no macOS leg, and every other job stays on Linux.

**Why.** Windows and macOS are both supported development platforms. `tests/TestCase.php` carries workarounds for lock failures in parallel runs that occur only on Windows, and a Linux-only chain cannot exercise them.

**Rejected.** Linux only (nothing exercises the Windows workarounds). Windows and macOS (no failure or platform branch is known that only a macOS leg would show).

**Companion.** `UAMS-Web/aether-geography#93` and `UAMS-Web/aether-geography#95`.

## 2026-12-14: The `statamic/cms` floor is `^6.43.2` (#88)

**Decision.** `composer.json` requires `statamic/cms` `^6.43.2`, and the `Compatibility (lowest statamic/cms)` job fails unless that version is the one installed. The repository owner decided that every repository raises its floor to `^6.43.2`.

**Why.** `uams-web/patches-statamic-cms` requires `statamic/cms` at exactly 6.43.2, so no earlier version was installed or tested while the constraint read `^6.35`. The add-on needs one of that package's patches: unpatched at 6.35.0, two blueprint tests fail.

**Rejected.** Keeping `^6.35` and testing it by copying the patches aside and applying them at 6.35.0: the job passed that way, but it tests a combination no host can install through the patch package.

**Companion.** `UAMS-Web/aether-geography#88`.
