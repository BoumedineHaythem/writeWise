export default {
  id: 'exam-essay',
  title: 'Exam-style essays (B2 level)',
  tagline: 'Plan, write and check an essay against the clock.',
  level: 'Upper intermediate',
  lessons: [
    {
      schemaVersion: 2,
      id: 'read-task',
      title: 'Read the task like an examiner',
      minutes: 10,
      targetSkill: { id: 'task-coverage', label: 'Covering every point of the exam task' },
      teaches: ['off-task'],
      goal: 'By the end you can list every point an essay task requires and check your essay covers each one.',
      learn: {
        text:
          'Many lost marks come from not answering every part of the question, not from grammar. Read the task like an examiner. Underline every point you must cover, including any notes you are given; in Cambridge B2 First, for example, you must write about two given notes plus one idea of your own. Check the word count and your time: 140-190 words in B2 First, or at least 250 words in about 40 minutes for IELTS Writing Task 2. Decide your opinion before you start. Finally, ask who the reader is and how formal you should be.',
        keyIdea: 'Cover every point in the task, or you cannot get top marks.',
      },
      model: {
        text:
          'Task: "Some people say that shopping online is better than shopping in stores. Do you agree?" Notes: 1. price 2. experience 3. (your own idea). Write 140-190 words.\n\nMy checklist: give my opinion; write about price; write about experience; add my own idea (the environment); stay between 140 and 190 words; use a neutral, formal tone.',
        annotations: [
          { quote: 'Do you agree?', note: 'The essay must give a clear opinion.' },
          { quote: '1. price 2. experience 3. (your own idea)', note: 'Three points to cover. Missing one costs marks.' },
          { quote: 'add my own idea (the environment)', note: 'The writer chose the third point before writing.' },
          { quote: 'stay between 140 and 190 words', note: 'The word limit is part of the task.' },
        ],
      },
      together: {
        kind: 'choose',
        question: 'Task notes: "1. cost 2. health 3. your own idea". An essay talks well about cost and health. What is the problem?',
        options: [
          { text: 'There is no problem.', correct: false, why: 'The third note is required.' },
          { text: 'It does not include an idea of the writer\'s own, so a required point is missing.', correct: true, why: 'Every note in the task must be covered for top marks.' },
          { text: 'It should only talk about cost.', correct: false, why: 'All points need to be covered.' },
        ],
      },
      write: {
        prompt:
          'Task: "Some people think young people should do a year of volunteer work before university. Do you agree?" Notes: 1. experience 2. money 3. your own idea. Begin with a short list of the points you must cover, then write the essay.',
        targetWords: 170,
        tips: ['Write your checklist of points first.', 'Choose your own idea before you start the essay.'],
        usefulWords: ['I agree that', 'In terms of', 'Another factor is', 'In conclusion'],
        checklist: [
          'I give a clear answer to the question.',
          'I wrote about every note in the task, including my own idea.',
          'My essay is within the word limit.',
          'My tone fits the reader: neutral and fairly formal.',
        ],
      },
      remember: [
        {
          question: 'Where do many lost exam marks come from?',
          options: ['Not answering every part of the task', 'Using short words', 'Handwriting'],
          answer: 0,
          explain: 'Cover every point in the task, or you cannot get top marks.',
        },
        {
          question: 'A B2 First essay task gives two notes and says "your own idea". How many points must you cover?',
          options: ['One', 'Two', 'Three'],
          answer: 2,
          explain: 'Both notes plus one idea of your own.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'plan-five',
      title: 'Plan in five minutes',
      minutes: 10,
      targetSkill: { id: 'essay-structure', label: 'A four-paragraph essay structure with one job per paragraph' },
      goal: 'By the end you can plan a four-paragraph essay in five minutes, with one clear job for each paragraph.',
      learn: {
        text:
          'Five minutes of planning saves time later and keeps the essay organised. Use four paragraphs, each with one job. Introduction: rewrite the question in your own words and give your view. Body paragraph 1: one main point, with a reason and an example. Body paragraph 2: a second point, with a reason and an example, or the other side and your answer. Conclusion: sum up and restate your view. Write the plan as short notes, not full sentences. Then, while you write, tick each part off so nothing is forgotten.',
        keyIdea: 'Four paragraphs, one job each.',
      },
      model: {
        text:
          'Intro: online shopping popular; I partly agree.\nP1: price - cheaper online, compare easily (e.g. flights).\nP2: experience - stores better, try clothes on; own idea: deliveries and the environment.\nConclusion: online for price, stores for experience; best to mix.',
        annotations: [
          { quote: 'Intro: online shopping popular; I partly agree.', note: 'The introduction rewrites the topic and gives a view.' },
          { quote: 'P1: price - cheaper online, compare easily (e.g. flights).', note: 'One point per body paragraph, with an example.' },
          { quote: 'own idea: deliveries and the environment', note: 'The third required point has a place in the plan.' },
          { quote: 'Conclusion: online for price, stores for experience; best to mix.', note: 'Short notes, not sentences.' },
        ],
      },
      together: {
        kind: 'order',
        instruction: 'Put the parts of this essay plan in order.',
        parts: [
          'Introduction: rewrite the question and give my view.',
          'Body 1: first point with a reason and an example.',
          'Body 2: second point, or the other side and my answer.',
          'Conclusion: sum up and restate my view.',
        ],
        explanation: 'Four paragraphs, one job each, from introduction to conclusion.',
      },
      write: {
        prompt:
          'Task: "Is it better to work for a large company or a small one?" Use the planner first (five minutes, notes only), then write a four-paragraph essay.',
        targetWords: 180,
        tips: ['Give yourself five minutes for the plan.', 'Each paragraph should do one job only.'],
        usefulWords: ['On the one hand', 'On the other hand', 'Overall', 'In my view'],
        checklist: [
          'I planned before writing, using notes.',
          'My essay has four paragraphs.',
          'Each paragraph has one clear job.',
          'The conclusion restates my view.',
        ],
      },
      remember: [
        {
          question: 'How many paragraphs does the simple exam essay plan use?',
          options: ['Two', 'Four', 'Seven'],
          answer: 1,
          explain: 'Introduction, two body paragraphs, conclusion.',
        },
        {
          question: 'How should you write your plan?',
          options: ['As short notes', 'As full sentences', 'In your first language only'],
          answer: 0,
          explain: 'Notes are faster and leave more time for writing.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'paragraphs',
      title: 'Write paragraphs that score',
      minutes: 15,
      targetSkill: { id: 'cohesion-and-range', label: 'Topic sentences, linking words and accurate range' },
      teaches: ['missing-topic-sentence', 'few-linking-words'],
      goal: 'By the end you can write a body paragraph with a clear topic sentence, varied linking words and accurate language.',
      learn: {
        text:
          'Examiners look at organisation, range of language and accuracy. Start each body paragraph with a topic sentence that tells the reader what the paragraph is about. Connect your ideas with a range of linking words: however, although, as a result, on the other hand. Show some range of grammar, such as a conditional, a passive or a relative clause, but only if you can use it correctly. Accuracy matters more than difficult words: a simple sentence without mistakes scores better than an ambitious one full of errors. Use language you are sure of.',
        keyIdea: 'Clear organisation and accurate language beat fancy words.',
      },
      model: {
        text:
          'The main advantage of online shopping is price. Products are often cheaper because online shops do not have to pay for buildings. Moreover, customers can compare prices in seconds, which means they rarely pay too much. If I need a new phone, I always check three websites before I buy.',
        annotations: [
          { quote: 'The main advantage of online shopping is price.', note: 'A topic sentence that says what the paragraph is about.' },
          { quote: 'Moreover,', note: 'A linking word that adds a second idea.' },
          { quote: 'which means they rarely pay too much', note: 'A relative clause shows range, used correctly.' },
          { quote: 'If I need a new phone, I always check', note: 'A conditional with a personal example.' },
        ],
      },
      together: {
        kind: 'fix',
        instruction: 'Fix the linking word so this sentence makes sense.',
        sentence: 'Online shops are cheap. Because of this, many people still prefer to try clothes on in a store.',
        answers: [
          'Online shops are cheap. However, many people still prefer to try clothes on in a store.',
          'Online shops are cheap. Nevertheless, many people still prefer to try clothes on in a store.',
        ],
        explanation: 'The second sentence contrasts with the first, so it needs "However" or "Nevertheless", not a cause word.',
      },
      write: {
        prompt:
          'Task: "Technology has made our lives more stressful. Do you agree?" Write the full essay. Make sure each body paragraph starts with a topic sentence and uses linking words.',
        targetWords: 180,
        tips: ['Write your topic sentences first.', 'Choose one structure to show range, like a conditional, and use it carefully.'],
        usefulWords: ['However', 'As a result', 'Although', 'which means'],
        checklist: [
          'Each body paragraph starts with a topic sentence.',
          'I used at least three different linking words correctly.',
          'I showed some range: a conditional, a passive or a relative clause.',
          'I chose language I am sure of rather than risky words.',
        ],
      },
      remember: [
        {
          question: 'What scores better in an exam essay?',
          options: ['Difficult words with mistakes', 'Clear, accurate language', 'Very long sentences'],
          answer: 1,
          explain: 'Accuracy matters more than difficult words.',
        },
        {
          question: 'Which linking word shows contrast?',
          options: ['As a result', 'However', 'Moreover'],
          answer: 1,
          explain: '"However" introduces a contrasting idea.',
        },
        {
          question: 'What should the first sentence of a body paragraph do?',
          options: ['Tell the reader what the paragraph is about', 'Ask a question', 'Repeat the title'],
          answer: 0,
          explain: 'That is the topic sentence.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'check-time',
      title: 'Check and time yourself',
      minutes: 10,
      targetSkill: { id: 'self-editing', label: 'Finding and fixing your own common mistakes' },
      goal: 'By the end you can check an essay for your own most common mistakes in the last five minutes.',
      learn: {
        text:
          'Leave five minutes at the end of an exam to check your work. Do not read randomly; look for the mistakes you make most often. Your Progress page shows them. Read each sentence once for verb tenses and once for subject-verb agreement: "he goes", "the results show". Count your words roughly by multiplying the number of lines by your average words per line. Time yourself when you practise, at least once a week, so the real exam feels familiar. Your own top three mistakes are the most useful checklist you will ever have.',
        keyIdea: 'Your own top three mistakes are your checklist.',
      },
      model: {
        text:
          'Before: Technology make our lives easier, but many people feels stressed because they was always online.\n\nAfter: Technology makes our lives easier, but many people feel stressed because they are always online.',
        annotations: [
          { quote: 'Technology makes', note: 'Subject-verb agreement: a singular subject takes "makes".' },
          { quote: 'many people feel', note: '"People" is plural, so the verb has no -s.' },
          { quote: 'they are always online', note: 'Tense and agreement: the essay talks about the present, and "they" takes "are", not "was".' },
        ],
      },
      together: {
        kind: 'fix',
        instruction: 'Check this sentence for subject-verb agreement and fix it.',
        sentence: 'The number of students who work part-time have increased.',
        answers: ['The number of students who work part-time has increased.'],
        explanation: 'The subject is "the number", which is singular, so the verb is "has".',
      },
      write: {
        prompt:
          'Task: "Should public transport be free?" Write the full essay in 40 minutes. Use the last five minutes to check it for your three most common mistakes.',
        targetWords: 190,
        tips: ['Look at your Progress page to find your top mistakes before you start.', 'Stop writing with five minutes left.'],
        checklist: [
          'I checked my essay for my three most common mistakes.',
          'I read every sentence for verb tenses.',
          'I checked subject-verb agreement.',
          'My essay is within the word limit.',
        ],
      },
      remember: [
        {
          question: 'How long should you leave for checking in an exam?',
          options: ['About five minutes', 'No time at all', 'Half the exam'],
          answer: 0,
          explain: 'Five minutes is enough to check your most common mistakes.',
        },
        {
          question: 'What is the best checklist for your own writing?',
          options: ['Your own top three mistakes', 'A list of 100 rules', 'Spelling only'],
          answer: 0,
          explain: 'Look for the mistakes you make most often.',
        },
      ],
    },
  ],
};
