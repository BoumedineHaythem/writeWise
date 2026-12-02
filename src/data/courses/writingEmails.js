export default {
  id: 'writing-emails',
  title: 'Writing emails',
  tagline: 'Clear, polite emails that get a reply.',
  level: 'Beginner',
  lessons: [
    {
      schemaVersion: 2,
      id: 'subject',
      title: 'Subject lines and greetings',
      minutes: 8,
      targetSkill: { id: 'email-opening', label: 'A clear subject line and the right greeting' },
      goal: 'By the end you can write a subject line that sums up your email and choose a greeting that fits the reader.',
      learn: {
        text:
          'The reader sees your subject line before anything else, so make it a tiny summary of the purpose: "Question about Friday\'s meeting" is better than "Hello" or "Important". Keep it to about eight words. Then choose the greeting by thinking about the reader. For someone you do not know well, or in a formal situation, use "Dear" with a title and surname: "Dear Ms Rossi". For friends and colleagues you know, "Hi Sam" is fine. If you do not know the name, write "Hello" or "Dear Hiring Team". Always put a comma after the greeting and start the message on a new line.',
        keyIdea: 'A good subject line is a tiny summary.',
      },
      model: {
        text: 'Subject: Change of date for Thursday\'s team lunch\n\nDear Ms Rossi,\n\nI am writing to let you know that the team lunch has moved from Thursday to Friday at 1 p.m.',
        annotations: [
          { quote: 'Change of date for Thursday\'s team lunch', note: 'The subject line says what the email is about in six words.' },
          { quote: 'Dear Ms Rossi,', note: 'A formal greeting: "Dear" + title + surname, then a comma.' },
          { quote: 'I am writing to let you know', note: 'The first line repeats the purpose straight away.' },
        ],
      },
      together: {
        kind: 'choose',
        question: 'You want to ask your teacher for more time on an essay. Which subject line is best?',
        options: [
          { text: 'Hello!!', correct: false, why: 'It says nothing about the purpose.' },
          { text: 'Request for an extension on the history essay', correct: true, why: 'Short, polite and it tells the teacher exactly what the email is about.' },
          { text: 'I am really sorry but I have a problem with my essay and need help please', correct: false, why: 'Too long. Save the details for the email itself.' },
        ],
      },
      write: {
        prompt:
          'Write an email to the manager of a language school, whose name you do not know, asking whether there are evening classes next term. Include a subject line.',
        targetWords: 80,
        tips: ['Start with "Subject:" on the first line.', 'You do not know the name, so choose a greeting that works without one.'],
        usefulWords: ['Subject:', 'Dear', 'I am writing to ask', 'evening classes'],
        checklist: [
          'My subject line states the purpose in about eight words or fewer.',
          'My greeting fits the reader (I do not know their name).',
          'There is a comma after the greeting and the message starts on a new line.',
          'The first sentence says why I am writing.',
        ],
      },
      remember: [
        {
          question: 'What makes a good subject line?',
          options: ['It is a tiny summary of the purpose', 'It is in capital letters', 'It says only "Hello"'],
          answer: 0,
          explain: 'The reader should know what the email is about before opening it.',
        },
        {
          question: 'You do not know the name of the person. Which greeting works?',
          options: ['Hi mate,', 'Dear Hiring Team,', 'Dear Sir Madam Person,'],
          answer: 1,
          explain: '"Dear Hiring Team" or "Hello" is polite when you have no name.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'body',
      title: 'One purpose, short paragraphs',
      minutes: 10,
      targetSkill: { id: 'email-purpose-first', label: 'Stating the purpose early and ending with a clear request' },
      teaches: ['email-purpose-unclear'],
      goal: 'By the end you can put the purpose of an email in its first two lines and end the body with a clear request.',
      learn: {
        text:
          'People read emails quickly, often on a phone. Help them by saying why you are writing in the first two lines. Then give the details in short paragraphs: one idea per paragraph, two or three sentences each. Put dates, times and numbers where the eye can find them easily. Finish the body with a clear request, so the reader knows exactly what to do next: "Could you confirm by Wednesday?" An email with one clear purpose and one clear request usually gets a faster reply than a long story with the question hidden in the middle.',
        keyIdea: 'Say what you want early, then give the details.',
      },
      model: {
        text:
          'Hi Tom,\n\nCould we move our call from Monday to Tuesday? I have a doctor\'s appointment on Monday morning.\n\nTuesday works for me any time between 10:00 and 15:00. A video call or a phone call is fine.\n\nCould you let me know which time suits you by Friday?\n\nThanks,\nAna',
        annotations: [
          { quote: 'Could we move our call from Monday to Tuesday?', note: 'The purpose comes first, in the very first line.' },
          { quote: 'between 10:00 and 15:00', note: 'Times are written as numbers so they are easy to spot.' },
          { quote: 'Could you let me know which time suits you by Friday?', note: 'The body ends with a clear request and a deadline.' },
        ],
      },
      together: {
        kind: 'order',
        instruction: 'Put these parts of an email body in the best order.',
        parts: [
          'I am writing to ask about the room booking for our workshop.',
          'We need a room for 20 people on 14 May, from 9:00 to 12:00.',
          'We would also need a projector and a whiteboard.',
          'Could you confirm whether the large room is free?',
        ],
        explanation: 'Purpose first, then the details, then the request that tells the reader what to do.',
      },
      write: {
        prompt:
          'Write an email to a hotel. You booked a room for 12-14 June but need to change it to 13-15 June. Ask if this is possible and whether the price changes.',
        targetWords: 100,
        tips: ['Put the change you need in the first two lines.', 'Write the dates so they are easy to see.'],
        usefulWords: ['booking reference', 'I would like to change', 'Could you let me know', 'Is it possible'],
        checklist: [
          'My purpose is in the first two lines.',
          'Each paragraph has one idea and two or three sentences.',
          'Dates and numbers are easy to find.',
          'The body ends with a clear request.',
        ],
      },
      remember: [
        {
          question: 'Where should the purpose of an email go?',
          options: ['In the first two lines', 'In the last paragraph', 'In the signature'],
          answer: 0,
          explain: 'Say what you want early, then give the details.',
        },
        {
          question: 'How should the body of an email end?',
          options: ['With a joke', 'With a clear request', 'With a new topic'],
          answer: 1,
          explain: 'A clear request tells the reader exactly what to do next.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'tone',
      title: 'Tone and useful phrases',
      minutes: 10,
      targetSkill: { id: 'email-tone', label: 'Matching a polite tone to the reader' },
      goal: 'By the end you can choose formal or friendly phrases to match the reader and make requests sound polite.',
      learn: {
        text:
          'Tone is how your email sounds to the reader. A message to a manager or a company needs a formal tone: "I am writing to ask about...", "I would be grateful if you could...". A message to a friend or a close colleague can be friendly: "Just checking in...", "Thanks so much for...". In both cases, soften requests with questions: "Could you send...?" sounds much more polite than "Send..." or "You must...". Avoid very long sentences and heavy words you would never say aloud. Polite does not mean complicated.',
        keyIdea: 'Match the tone to the reader, not to the dictionary.',
      },
      model: {
        text:
          'Dear Mr Chen,\n\nI am writing to ask about the report from last week. I would be grateful if you could send me the final version when you have a moment. Could you also confirm the deadline for comments?\n\nKind regards,\nLena',
        annotations: [
          { quote: 'I am writing to ask about', note: 'A formal opening phrase that states the purpose.' },
          { quote: 'I would be grateful if you could', note: 'A polite, formal way to make a request.' },
          { quote: 'Could you also confirm', note: 'A request softened as a question.' },
        ],
      },
      together: {
        kind: 'fix',
        instruction: 'Rewrite this request to your manager so it sounds polite. Start with "Could you".',
        sentence: 'Send me the report today.',
        answers: [
          'Could you send me the report today?',
          'Could you send me the report today, please?',
          'Could you please send me the report today?',
        ],
        explanation: 'Turning an order into a question with "Could you...?" makes it polite.',
      },
      write: {
        prompt:
          'Write two short emails asking for the same thing, help moving a sofa on Saturday: one to your manager at work, one to a close friend. Separate them with a line.',
        targetWords: 120,
        tips: ['Use the same request but change the phrases and the greeting.', 'Soften both requests with a question.'],
        usefulWords: ['I would be grateful if', 'Could you', 'Any chance you', 'Thanks so much'],
        checklist: [
          'The email to my manager uses formal phrases.',
          'The email to my friend sounds friendly and natural.',
          'Both requests are softened as questions.',
          'I avoided words I would never say aloud.',
        ],
      },
      remember: [
        {
          question: 'Which request sounds most polite?',
          options: ['You must reply today.', 'Reply today.', 'Could you reply today?'],
          answer: 2,
          explain: 'A question with "Could you" softens the request.',
        },
        {
          question: 'What decides the tone of an email?',
          options: ['The reader', 'The length', 'How many long words you know'],
          answer: 0,
          explain: 'Match the tone to the reader, not to the dictionary.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'close',
      title: 'Closing and proofreading',
      minutes: 8,
      targetSkill: { id: 'email-close', label: 'Closing with a next step and checking key details' },
      goal: 'By the end you can close an email with a next step and a suitable sign-off, and proofread the details that matter most.',
      learn: {
        text:
          'The end of an email should make the next step clear. Thank the reader or say what happens next: "I look forward to your reply" or "See you on Monday". Then choose a sign-off that matches your greeting: "Kind regards" or "Best regards" for formal emails, "Best", "Thanks" or "See you" for friendly ones. Before you press send, proofread the details that cause the most trouble when they are wrong: the name of the reader, the attachment, dates and times. Finally, read the email aloud once. It takes thirty seconds and catches most mistakes.',
        keyIdea: 'Proofread the details that cost you the most when they are wrong.',
      },
      model: {
        text:
          '...I have attached the signed form and a copy of my passport.\n\nThank you for your help. I look forward to hearing from you.\n\nKind regards,\nMarta Silva',
        annotations: [
          { quote: 'I have attached the signed form', note: 'The writer mentions the attachment, a reminder to check it is really there.' },
          { quote: 'I look forward to hearing from you.', note: 'A formal closing line that points to the next step.' },
          { quote: 'Kind regards,', note: 'A formal sign-off that matches a "Dear..." greeting.' },
        ],
      },
      together: {
        kind: 'choose',
        question: 'Your email starts "Dear Professor Grant,". Which sign-off fits best?',
        options: [
          { text: 'Cheers!', correct: false, why: 'Too informal for a professor you write to formally.' },
          { text: 'Kind regards,', correct: true, why: 'A formal greeting needs a formal sign-off.' },
          { text: 'Love,', correct: false, why: 'Only for family and close friends.' },
        ],
      },
      write: {
        prompt:
          'Write an email to a company applying for a summer job. Say that you have attached your CV, ask when interviews will take place, and close the email well.',
        targetWords: 100,
        tips: ['Mention the attachment by name.', 'Your sign-off should match your greeting.'],
        usefulWords: ['I have attached', 'I look forward to', 'Kind regards', 'interview'],
        checklist: [
          'My last lines thank the reader or say what happens next.',
          'My sign-off matches the tone of my greeting.',
          'I checked names, dates and that I mentioned the attachment.',
          'I read the email aloud once before submitting.',
        ],
      },
      remember: [
        {
          question: 'Which sign-off fits a formal email?',
          options: ['Cheers', 'Kind regards', 'See ya'],
          answer: 1,
          explain: '"Kind regards" or "Best regards" match a formal "Dear..." greeting.',
        },
        {
          question: 'Which details should you always proofread before sending?',
          options: ['Names, dates and attachments', 'Only the subject line', 'The font'],
          answer: 0,
          explain: 'These cost you the most when they are wrong.',
        },
      ],
    },
  ],
};
