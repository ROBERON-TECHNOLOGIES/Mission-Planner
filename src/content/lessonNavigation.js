export function getAdjacentLessons(lessons, lessonId) {
  const currentIndex = lessons.findIndex((lesson) => lesson._id === lessonId)
  return {
    index: currentIndex,
    previous: currentIndex > 0 ? lessons[currentIndex - 1] : null,
    next: currentIndex >= 0 && currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null,
  }
}
