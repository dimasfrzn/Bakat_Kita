ALTER TABLE classes
  ADD UNIQUE KEY uq_classes_id_curriculum_version (id, curriculum_version_id);

ALTER TABLE enrollments
  ADD UNIQUE KEY uq_enrollments_id_class_curriculum_version (id, class_id, curriculum_version_id);
