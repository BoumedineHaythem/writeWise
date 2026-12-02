// Content for Courses and Explore. Courses live in ./courses (one file per course); words are below.
// Lessons follow the model in ./lessonModel.js. Lessons in the first format are migrated on load.
import { migrateCourse } from './lessonModel.js';
import { EXTRA_WORDS } from './wordBank.js';
import writingFromPrompts from './courses/writingFromPrompts.js';
import writingEmails from './courses/writingEmails.js';
import writingScenarios from './courses/writingScenarios.js';
import opinionParagraph from './courses/opinionParagraph.js';
import examEssay from './courses/examEssay.js';
import writingANovel from './courses/writingANovel.js';
import shortStory from './courses/shortStory.js';
import promptEngineering from './courses/promptEngineering.js';

export const COURSES = [writingFromPrompts, writingEmails, writingScenarios, opinionParagraph, examEssay, promptEngineering, shortStory, writingANovel].map(migrateCourse);

export const TOPICS = ['Everyday', 'Work', 'Emails', 'Opinions', 'Stories', 'Travel', 'Feelings', 'Food', 'Nature', 'Technology', 'Academic'];
export const WORD_LEVELS = ['A2', 'B1', 'B2', 'C1'];

// `example` must contain `word` exactly: Practice hides it to make a fill-in-the-blank.
const BASE_WORDS = [
  { id: 'concise', word: 'concise', pos: 'adjective', level: 'B2', topic: 'Emails', definition: 'Giving a lot of information in a few clear words.', example: 'Keep your email concise so the reader can reply quickly.' },
  { id: 'courteous', word: 'courteous', pos: 'adjective', level: 'C1', topic: 'Emails', definition: 'Polite and respectful toward other people.', example: 'A courteous reply makes a good impression, even in a short message.' },
  { id: 'attach', word: 'attach', pos: 'verb', level: 'B1', topic: 'Emails', definition: 'To add a file to an email or message.', example: 'Please attach your CV to the email before you send it.' },
  { id: 'regarding', word: 'regarding', pos: 'preposition', level: 'B2', topic: 'Emails', definition: 'About; used to introduce the subject of a message.', example: 'I am writing regarding the meeting on Thursday.' },
  { id: 'follow-up', word: 'follow up', pos: 'phrasal verb', level: 'B2', topic: 'Emails', definition: 'To contact someone again about something you discussed earlier.', example: 'I will follow up with you on Monday if I hear nothing.' },
  { id: 'apologise', word: 'apologise', pos: 'verb', level: 'B1', topic: 'Emails', definition: 'To say that you are sorry about something.', example: 'I want to apologise for the late reply.' },
  { id: 'vivid', word: 'vivid', pos: 'adjective', level: 'B2', topic: 'Stories', definition: 'Producing strong, clear pictures in the mind.', example: 'She painted a vivid picture of the old market.' },
  { id: 'suspense', word: 'suspense', pos: 'noun', level: 'B2', topic: 'Stories', definition: 'An exciting feeling of waiting to find out what will happen.', example: 'The long silence filled the room with suspense.' },
  { id: 'reluctant', word: 'reluctant', pos: 'adjective', level: 'B2', topic: 'Stories', definition: 'Not wanting to do something and slow to do it.', example: 'He was reluctant to open the door.' },
  { id: 'glimpse', word: 'glimpse', pos: 'noun', level: 'B2', topic: 'Stories', definition: 'A very brief look at someone or something.', example: 'She caught a glimpse of a face in the window.' },
  { id: 'whisper', word: 'whisper', pos: 'verb', level: 'B1', topic: 'Stories', definition: 'To speak very quietly so that few people can hear.', example: 'They had to whisper so nobody would hear.' },
  { id: 'tension', word: 'tension', pos: 'noun', level: 'B2', topic: 'Stories', definition: 'A feeling of worry or excitement when something might go wrong.', example: 'You could feel the tension before the final scene.' },
  { id: 'appreciate', word: 'appreciate', pos: 'verb', level: 'B1', topic: 'Everyday', definition: 'To be thankful for something.', example: 'I really appreciate your help with my essay.' },
  { id: 'mention', word: 'mention', pos: 'verb', level: 'B1', topic: 'Everyday', definition: 'To say something briefly, without going into detail.', example: 'Did I mention that the lake is beautiful in autumn?' },
  { id: 'reliable', word: 'reliable', pos: 'adjective', level: 'B1', topic: 'Everyday', definition: 'Able to be trusted to do what you expect.', example: 'A reliable friend always replies when you need advice.' },
  { id: 'postpone', word: 'postpone', pos: 'verb', level: 'B2', topic: 'Everyday', definition: 'To move an event to a later time.', example: 'We had to postpone the meeting until next week.' },
  { id: 'evidence', word: 'evidence', pos: 'noun', level: 'B2', topic: 'Academic', definition: 'Facts or signs that show something is true.', example: 'Good writing supports every claim with evidence.' },
  { id: 'conclude', word: 'conclude', pos: 'verb', level: 'B2', topic: 'Academic', definition: 'To finish something, or to decide something after thinking about it.', example: 'You can conclude your essay with one strong sentence.' },
  { id: 'summarise', word: 'summarise', pos: 'verb', level: 'B2', topic: 'Academic', definition: 'To give the main points in a short form.', example: 'Try to summarise the article in two sentences.' },
  { id: 'impact', word: 'impact', pos: 'noun', level: 'B2', topic: 'Academic', definition: 'The strong effect that something has on someone or something.', example: 'One small habit can have a big impact on your writing.' },
];

export const WORDS = [...BASE_WORDS, ...EXTRA_WORDS];

export const getCourse = (id) => COURSES.find((c) => c.id === id);
export const getWord = (id) => WORDS.find((w) => w.id === id);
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

/** Replace the word in its example sentence with a blank, for Practice. */
export function maskWord(example, word) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return example.replace(new RegExp(escaped, 'i'), '____');
}

/** A new "word of the day" every calendar day. */
export function wordOfTheDay(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date - start) / 86400000);
  return WORDS[dayOfYear % WORDS.length];
}