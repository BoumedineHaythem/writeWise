// Onboarding choices and the first prompts that go with them.

export const LEVELS = [
  { id: 'beginner', label: 'Beginner', cefr: 'A2', desc: 'I can write short, simple sentences.' },
  { id: 'intermediate', label: 'Intermediate', cefr: 'B1–B2', desc: 'I can write a paragraph, with some mistakes.' },
  { id: 'advanced', label: 'Advanced', cefr: 'C1', desc: 'I write well and want to polish my style.' },
];

export const GOALS = [
  { id: 'school', label: 'School', desc: 'Essays, homework and class writing', icon: 'book' },
  { id: 'work', label: 'Work', desc: 'Emails, reports and messages', icon: 'briefcase' },
  { id: 'exam', label: 'An exam', desc: 'IELTS, TOEFL, Cambridge and others', icon: 'clock' },
  { id: 'confidence', label: 'Confidence', desc: 'Write more easily, every day', icon: 'spark' },
];

// A few first prompts for each goal and level: short, personal and easy to start.
const PROMPTS = {
  school: {
    beginner: [
      'Describe your favourite subject at school. What do you do in class?',
      'Write about your best friend at school. What do you like doing together?',
    ],
    intermediate: [
      'Which subject do you find most useful, and why? Give two examples.',
      'Describe a school trip or project you remember. What did you learn from it?',
    ],
    advanced: [
      'Should homework be optional? Give your opinion and answer one argument on the other side.',
      'Which book or text studied in class changed how you think? Explain how.',
    ],
  },
  work: {
    beginner: [
      'Write a short email to a colleague to say you will be late tomorrow, and why.',
      'Describe your job or the job you want. What do you do every day?',
    ],
    intermediate: [
      'Write an email to your manager asking for a day off next week. Explain the reason politely.',
      'Describe a problem you solved at work or in a project, step by step.',
    ],
    advanced: [
      'Write an email suggesting one change that would improve your team’s work. Explain the benefits.',
      'Describe the best manager or teacher you have had, and what made them effective.',
    ],
  },
  exam: {
    beginner: [
      'Describe your home town. What can visitors see and do there?',
      'Write about a day last week. What did you do in the morning, afternoon and evening?',
    ],
    intermediate: [
      'Some people prefer to live in a city, others in the countryside. Which do you prefer, and why?',
      'Describe a skill you would like to learn and explain why it is important to you.',
    ],
    advanced: [
      'Technology has made people less patient. To what extent do you agree?',
      'Should governments spend more on public transport than on roads? Discuss both views and give your opinion.',
    ],
  },
  confidence: {
    beginner: [
      'Describe your morning today. What did you eat and what did you do?',
      'Write about a place you like to go. Why do you like it?',
    ],
    intermediate: [
      'Describe a place that makes you feel peaceful. What do you see, hear and feel there?',
      'Write about something small that made you happy this week.',
    ],
    advanced: [
      'Write about a moment when you changed your mind about something important.',
      'Describe a tradition from your culture to someone who has never seen it.',
    ],
  },
};

/** The first prompts for a goal and level (falls back to "confidence" and "intermediate"). */
export function firstPrompts(goal, level) {
  const byGoal = PROMPTS[goal] || PROMPTS.confidence;
  return byGoal[level] || byGoal.intermediate;
}
