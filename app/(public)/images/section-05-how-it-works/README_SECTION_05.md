# BakatKita — Section 5: How BakatKita Works

This package contains five individual stage illustrations plus one overview reference sheet.

## Files
1. `section5_step_01_discover_potential.png` — Discover Your Potential / Career Discovery (optional).
2. `section5_step_02_choose_career_path.png` — Choose Your Career Path.
3. `section5_step_03_skill_assessment.png` — Assess Your Skills.
4. `section5_step_04_learning_roadmap.png` — Build Your Learning Roadmap.
5. `section5_step_05_learn_and_grow.png` — Learn & Grow / E-Learning and progress.
6. `section5_overview_reference.png` — Original overview sheet for visual reference only; do not use it as a single card image.

## Suggested project location
`public/images/section-05-how-it-works/`

## Design palette
- Primary cyan: `#0891B2`
- Dark cyan: `#0E7490`
- Accent cyan: `#22D3EE`
- Light cyan: `#ECFEFF`
- Blue: `#2563EB`
- White: `#FFFFFF`
- Heading: `#0F172A`
- Body: `#334155`

## Implementation rules for Codex
- Use each step PNG as a separate illustration in its corresponding stage card.
- Keep stage titles, descriptions, numbers, arrows, and CTA text as HTML/CSS text, not baked into the image.
- Maintain a consistent image box ratio and use `object-fit: contain`.
- Desktop: five steps in a horizontal sequence if legible; otherwise use a responsive grid.
- Tablet: two or three columns; mobile: vertical sequence.
- Use subtle connector lines/arrows between steps where appropriate.
- Do not claim Career Discovery is mandatory. It is optional and users can skip it.
- Skill Assessment is required before enrollment and before a Personalized Learning Roadmap is available.
- Learning progress and completion must reflect real application data; do not invent progress figures.
- Do not change existing API, authentication, database schema, or business rules for this visual task.
- Avoid reproducing any text embedded in the overview sheet; use the approved product copy from the project blueprint.
