-- Migration 0007: data referensi (system_settings dan 8 badge MVP)
-- Hanya data konstan yang dibutuhkan aplikasi. Konten (skill, soal, kelas) masuk seed terpisah, bukan migration skema.

INSERT INTO system_settings (setting_key, setting_value, description) VALUES
  ('quiz.pass_percent', '70', 'Nilai lulus quiz (persen)'),
  ('quiz.max_attempts_per_day', '3', 'Maksimal percobaan quiz per hari WIB'),
  ('review.approve_score', '75', 'Skor minimal rubrik untuk Approved'),
  ('review.max_revisions', '3', 'Maksimal revisi (total pengiriman = revisi + 1)'),
  ('review.extra_attempts_default', '2', 'Jatah pengiriman tambahan di REVISION_LIMIT'),
  ('review.sla_working_days', '3', 'SLA review (hari kerja)'),
  ('review.escalate_working_days', '5', 'Eskalasi ke admin (hari kerja)'),
  ('assessment.retake_cooldown_days', '7', 'Jeda ulang assessment per career path (hari)'),
  ('upload.max_mb', '10', 'Ukuran maksimal file unggahan (MB)');

INSERT INTO achievements (code, name, description, trigger_event, condition_type, threshold) VALUES
  ('FIRST_DISCOVERY', 'Penjelajah', 'Pertama kali menyelesaikan Career Discovery.', 'DISCOVERY_COMPLETED', 'FIRST_TIME', NULL),
  ('FIRST_ASSESSMENT', 'Tahu Posisi', 'Pertama kali menyelesaikan Skill Assessment.', 'ASSESSMENT_COMPLETED', 'FIRST_TIME', NULL),
  ('FIRST_QUIZ_PASS', 'Lulus Perdana', 'Quiz pertama yang lulus.', 'QUIZ_PASSED', 'FIRST_TIME', NULL),
  ('PERFECT_QUIZ', 'Nilai Sempurna', 'Skor 100% pada percobaan mana pun.', 'QUIZ_PASSED', 'SCORE_AT_LEAST', 100),
  ('FIRST_PROJECT', 'Proyek Pertama', 'Project pertama yang approved.', 'PROJECT_APPROVED', 'FIRST_TIME', NULL),
  ('CLEAN_PASS', 'Sekali Jadi', 'Approved pada attempt 1.', 'PROJECT_APPROVED', 'ATTEMPT_AT_MOST', 1),
  ('MODULE_3', 'Tiga Modul', 'Total 3 modul COMPLETED.', 'MODULE_COMPLETED', 'COUNT_AT_LEAST', 3),
  ('PATH_DONE', 'Career Path Selesai', 'Semua modul COMPLETED dan sertifikat terbit.', 'ENROLLMENT_COMPLETED', 'FIRST_TIME', NULL);
