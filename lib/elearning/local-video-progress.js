export function videoCompletionKey(userId, programId, stageId, lessonId) {
  return `bakatkita.video-completion.v1:${encodeURIComponent(userId)}:${encodeURIComponent(programId)}:${encodeURIComponent(stageId)}:${encodeURIComponent(lessonId)}`;
}

export function readCompletedLessonIds(userId, programId, stageId, lessons) {
  if (typeof window === "undefined") return [];
  try {
    return lessons
      .filter((lesson) => window.localStorage.getItem(videoCompletionKey(userId, programId, stageId, lesson.id)) === "ended")
      .map((lesson) => lesson.id);
  } catch {
    return [];
  }
}

export function markLessonVideoCompleted(userId, programId, stageId, lessonId) {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(videoCompletionKey(userId, programId, stageId, lessonId), "ended");
    return true;
  } catch {
    return false;
  }
}
