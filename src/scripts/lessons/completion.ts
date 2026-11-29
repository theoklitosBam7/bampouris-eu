export const getLessonCompletionKey = (course: string, lesson: string) =>
  `lesson-completion:${course}:${lesson}`;

const isLessonComplete = (course: string, lesson: string) => {
  try {
    return (
      window.localStorage.getItem(getLessonCompletionKey(course, lesson)) ===
      "complete"
    );
  } catch {
    return false;
  }
};

export const showCompletedLessons = () => {
  document
    .querySelectorAll<HTMLElement>("[data-completion-course]")
    .forEach((card) => {
      const { completionCourse, completionLesson } = card.dataset;
      const marker = card.querySelector<HTMLElement>("[data-lesson-completed]");

      if (!completionCourse || !completionLesson || !marker) {
        return;
      }

      const isComplete = isLessonComplete(completionCourse, completionLesson);
      card.classList.toggle("is-complete", isComplete);
      marker.hidden = !isComplete;
    });
};
