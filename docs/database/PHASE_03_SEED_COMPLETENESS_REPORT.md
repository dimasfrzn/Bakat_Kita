# Phase 03 Program 01 Seed Completeness

## Source and structural records

The repository source is `data/curriculum/learning_roadmap.json`, cross-checked against the approved Program 01 curriculum documentation. It defines HTML & CSS Fundamentals, five stages, 25 required Materials, five quizzes with five questions each, answer keys, and the final project title Responsive Website. The idempotent structural seeder creates one Program, one DRAFT curriculum version, one DRAFT Class, five Modules, 25 Materials, five required quizzes, 25 questions, 100 answer options, and one project. It preserves source question keys and ordering. It does not publish the Program.

The owner-approved internal pilot price is explicitly `price_idr = 0`. This is a free pilot decision, not approval to launch a public commercial offering. The seeder treats zero as a valid price, checks an existing Program 01 price for exact equality, and stops with a clear conflict if the stored value differs. It does not overwrite conflicting data. Other Program prices are unchanged; `NULL` continues to mean undecided.

## Available but incomplete source

- Material titles and short descriptions exist for all 25 lessons. No lesson has an approved instructional body. Five entries are marked PROPOSED and the remaining 20 have no editorial approval status.
- The source contains a repeated `video1.mp4` reference, and a static MP4 exists in the application tree. There is no verified mapping to a `files` row/storage key or approved HTTP(S) URL. No asset mapping is seeded.
- The 25 quiz questions, four answer options each, correct answer keys, and 75% passing threshold exist. No question explanations are supplied.
- Responsive Website exists as a project title only. The source does not define a project brief, rubric, criteria weights, or approval threshold. The seeded project has a null brief; no rubric is invented.
- No verified mentor owner is available in the inspected database. The draft Class remains unassigned.
- The approved K-41 rule is represented as required Material state criteria `START` then `COMPLETE`; the database stores STARTED/COMPLETED state and JSON evidence. The service must enforce the transition and evidence. No fabricated finer-grained lesson checklist is added.

## Publication blockers

Publication remains blocked until each Material has approved body/editorial status and a legitimate resource decision; quiz explanations are reviewed; the project brief and rubric/approval criteria are approved; a qualified owner is assigned; and the final Class/version passes completeness checks. Price is decided only for the internal pilot. Program, curriculum version, and Class remain DRAFT. The transaction seeder reports the gaps and exits with readiness status BLOCKED while retaining the structural draft rows.

## Scratch validation observation

On fresh isolated MySQL 8.4.3 scratch, first execution inserted exactly 1 Program, 1 version, 1 Class, 5 Modules, 25 Materials, 5 quizzes, 25 questions, 100 options, and 1 project. The read-back price was zero and Program/version/Class remained DRAFT. Repeated execution inserted zero rows, updated zero rows, skipped 164 matching records, and reported zero conflicts. Publication readiness remained BLOCKED. No seed ran against the configured development database.
