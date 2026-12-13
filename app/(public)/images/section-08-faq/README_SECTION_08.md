# BakatKita — Section 8: FAQ

## Asset
- `section8_faq_mascot.png` — decorative 3D mascot with laptop, question-mark props and learning books.
- Use only as a supporting illustration. FAQ headings, questions, answers, icons, and accordion controls must be real HTML/CSS components.

## Suggested location
`public/images/section-08-faq/`

## Approved section content
Heading: "Punya Pertanyaan tentang BakatKita?"
Supporting copy: "Temukan jawaban dari pertanyaan yang sering diajukan agar kamu lebih memahami cara kerja platform BakatKita."

### A. Umum & Akun
1. Apa itu BakatKita dan siapa yang dapat menggunakannya?
2. Bagaimana cara membuat akun di BakatKita?

### B. Career Discovery & Learning Path
3. Apakah Career Discovery wajib dilakukan?
4. Bagaimana cara memilih Career Path yang sesuai dengan minat dan kemampuan?
5. Apakah saya dapat mengganti Career Path setelah memilihnya?

### C. Assessment & Personalized Roadmap
6. Apa itu Skill Assessment dan bagaimana cara kerjanya?
7. Bagaimana BakatKita menentukan Skill Gap pengguna?
8. Apakah hasil Skill Assessment dapat diperbarui jika kemampuan saya bertambah?
9. Bagaimana Personalized Learning Roadmap dibuat?

### D. Proyek, Progres & Pengembangan Diri
10. Bagaimana cara mengumpulkan tugas atau proyek di BakatKita?
11. Apakah saya dapat melihat riwayat perkembangan (learning progress) saya?

### E. Fitur AI CV & Resume Builder
12. Apakah saya bisa mengunggah CV untuk dianalisis oleh AI?
13. Bagaimana BakatKita membantu saya membuat Resume?

## Design palette
- Primary cyan: `#0891B2`
- Dark cyan: `#0E7490`
- Accent cyan: `#22D3EE`
- Light cyan: `#ECFEFF`
- White: `#FFFFFF`
- Heading: `#0F172A`
- Body: `#334155`

## Codex implementation instructions
- Use a clean two-column layout on desktop: FAQ intro and mascot illustration on the left, accordion list on the right.
- On tablet/mobile, stack intro/illustration and accordion vertically; avoid horizontal overflow.
- Use five category headings and all 13 approved questions above.
- Accordion rows should have clear open/close affordances, accessible button semantics, keyboard support, and subtle transitions.
- Keep all question and answer text in HTML/React, not embedded in the illustration.
- Do not add a certificate question.
- Do not claim unimplemented features (AI CV Review, Resume Builder, submission, progress history) are live. Answer transparently based on current implementation status.
- Preserve Career Discovery as optional.
- Skill Assessment remains required before enrollment and Personalized Learning Roadmap.
- Do not alter APIs, database schema, authentication, or business rules for this visual task.
