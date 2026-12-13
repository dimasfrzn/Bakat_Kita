# Sprint 5B-L — Verifier and Physical Contract Status

## Result

Implemented a pure, backward-compatible specification status extension in `bakatkita-db/db/schema-verifier-core.js` and added it to the planned target contract. The legacy contract format remains accepted when the optional extension is absent. No database client or application runtime code was added.

The extension distinguishes `MISSING SPECIFICATION`, `PROPOSED`, `DECIDED`, and `BLOCKED`. Every emitted item carries source decision, evidence source, expected state, verification status, blocker, dependency, completeness, review status, and reviewer. `DECIDED` continues to mean a decision about the specification; its default physical verification state remains `NOT VERIFIED`.

## Contract inventory

The target contract now declares required table objects for programs, program_skills, curriculum_versions, lessons, lesson_resources, lesson_progress, and lesson_reflections; mandatory categories include columns, keys, FKs, checks, generated columns, indexes, triggers, service invariants, and timestamp policy. It also requires migration-ledger and K-41 specifications. The manifest records known table-level states; missing category objects are explicitly reported as `MISSING SPECIFICATION`. Existing `catalog_complete:false` remains unchanged.

This does **not** close the physical schema. Completion also requires actual table definitions in the target `tables` array for every required target table, in addition to explicit reviewed manifest records. Exact columns, keys, FK tuples and actions, indexes, CHECKs, generated expressions, triggers, timestamps, service invariants, and ledger expectations still require explicit reviewed definitions. K-41-dependent Lessons/progress remain blocked. Proposed DDL is not inferred.

## Test evidence and limits

Pure unit tests cover status classification, missing inventory items, reviewed-complete synthetic specifications, blocked K-41, incorrect `catalog_complete:true`, plus metadata fixtures for column type/signedness, nullability/default, PK/UNIQUE, ordered FK, parent candidate key, child index, CHECK enforcement/expression, generated expressions, trigger inventory, migration ledger, and historical tuple matches/mismatches. These tests compare supplied fixtures only; they are not MySQL tests and do not establish database behavior.

## Review finding

`catalog_complete` is allowed only when each required target table is represented in the target `tables` array and all required objects are explicit, `DECIDED`, complete, reviewed, attributable to a source/evidence, have an expected state, and remain `NOT VERIFIED` physically. The flag means specification inventory completeness only. The target contract remains partial and physical schema freeze remains blocked.
