// Content for Courses and Explore. Courses live in ./courses (one file per course); words are below.
// Lessons follow the model in ./lessonModel.js. Lessons in the first format are migrated on load.
import { migrateCourse } from './lessonModel.js';
// the word list lives in ./words.js; re-exported here so existing imports keep working
export { TOPICS, WORD_LEVELS, WORDS, getWord, maskWord, wordOfTheDay } from './words.js';
import writingFromPrompts from './courses/writingFromPrompts.js';
import writingEmails from './courses/writingEmails.js';
import writingScenarios from './courses/writingScenarios.js';
import opinionParagraph from './courses/opinionParagraph.js';
import examEssay from './courses/examEssay.js';
import writingANovel from './courses/writingANovel.js';
import shortStory from './courses/shortStory.js';
import promptEngineering from './courses/promptEngineering.js';

export const COURSES = [writingFromPrompts, writingEmails, writingScenarios, opinionParagraph, examEssay, promptEngineering, shortStory, writingANovel].map(migrateCourse);


export const getCourse = (id) => COURSES.find((c) => c.id === id);
export const getLesson = (courseId, lessonId) => getCourse(courseId)?.lessons.find((l) => l.id === lessonId);
/** Finished lesson ids that still exist in the course (a retired lesson's old progress is not counted). */
export const finishedLessons = (course, completed) =>
  (completed?.[course.id] || []).filter((id) => course.lessons.some((l) => l.id === id));
/**
 * The lesson to suggest for a writing problem (see writingIssues.js): the first lesson that teaches it,
 * in course order, preferring one the learner has not finished. Archived courses are never suggested.
 */
export function lessonForIssue(issueId, completed = {}) {
  const options = COURSES.filter((c) => !c.archived).flatMap((course) =>
    course.lessons.filter((l) => l.teaches?.includes(issueId)).map((lesson) => ({ course, lesson }))
  );
  const pick = options.find(({ course, lesson }) => !(completed[course.id] || []).includes(lesson.id)) ?? options[0];
  if (!pick) return null;
  return {
    courseId: pick.course.id,
    courseTitle: pick.course.title,
    lessonId: pick.lesson.id,
    lessonTitle: pick.lesson.title,
    finished: (completed[pick.course.id] || []).includes(pick.lesson.id),
  };
}
export const courseMinutes = (course) => course.lessons.reduce((sum, l) => sum + l.minutes, 0);
