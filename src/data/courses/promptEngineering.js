// Prompt engineering: B1-B2. Writing clear instructions in English for AI assistants.
// Each Write task is a prompt the learner could really send; the coach marks it on the lesson's skill.
export default {
  id: 'prompt-engineering',
  title: 'Prompt engineering: clear instructions for AI',
  tagline: 'Write clear prompts and get useful answers from AI assistants.',
  level: 'B1–B2',
  lessons: [
    // ── 1 ──
    {
      schemaVersion: 2,
      id: 'clear-task',
      title: 'Say exactly what you want',
      minutes: 8,
      targetSkill: { id: 'prompt-clear-task', label: 'Asking for one clear task with an action verb and a specific topic' },
      goal: 'By the end you can write a prompt that asks for one clear task, with an action verb and a specific topic.',
      learn: {
        text:
          'An AI assistant cannot read your mind. It only knows what you write. A vague prompt like "Tell me about emails" gets a vague answer. ' +
          'A clear prompt starts with an action verb that says what you want: write, explain, list, compare, correct, summarise. ' +
          'Then it names a specific topic: not "emails", but "an email to my landlord about a broken heater". ' +
          'Ask for one main task at a time; if you need three things, write three short prompts or number them. ' +
          'Before you send a prompt, read it as if you were a stranger: would you know exactly what to do?',
        keyIdea: 'Action verb + specific topic = a clear task.',
      },
      model: {
        text:
          'Vague: Help me with an email.\n\n' +
          'Clear: Write a short, polite email to my landlord asking him to repair the broken heater in my kitchen this week.',
        annotations: [
          { quote: 'Help me with an email.', note: 'Vague: help with what? The AI has to guess.' },
          { quote: 'Write', note: 'An action verb says exactly what to do.' },
          { quote: 'a short, polite email to my landlord', note: 'The type of text and the reader.' },
          { quote: 'repair the broken heater in my kitchen this week', note: 'The specific topic, with a deadline.' },
        ],
      },
      together: [
        {
          kind: 'mark',
          instruction: 'Tap a word once to mark the task (what to do), twice to mark the topic. Then check.',
          text: 'Compare the past simple and the present perfect with two example sentences each.',
          task: ['Compare'],
          topic: ['the past simple and the present perfect'],
          explanation: '"Compare" is the action. The topic is the two tenses; "with two example sentences each" is the format.',
        },
        {
          kind: 'choose',
          question: 'Which prompt is the clearest?',
          options: [
            { text: 'Tell me about job interviews.', correct: false, why: 'No action verb for a clear task, and the topic is very wide.' },
            {
              text: 'List five common interview questions for a shop assistant job, with a short tip for answering each one.',
              correct: true,
              why: 'An action verb, a specific topic and a clear result.',
            },
            { text: 'Interviews are hard. What do you think?', correct: false, why: 'The AI cannot tell what you need from it.' },
          ],
        },
      ],
      write: {
        prompt:
          'Think of a real task you need help with: an email to a teacher, a cover letter or practice for a test. Write one clear prompt ' +
          'you could send to an AI assistant. Start with an action verb and name a specific topic. Then add one or two sentences explaining ' +
          'why your prompt is clear.',
        targetWords: 60,
        tips: ['Underline your action verb before you finish.', 'Replace general words like "things" or "stuff" with the real topic.'],
        usefulWords: ['Write', 'Explain', 'List', 'Correct'],
        checklist: [
          'My prompt starts with an action verb.',
          'The topic is specific, not general.',
          'It asks for one main task.',
          'A stranger would know exactly what to do.',
        ],
      },
      remember: [
        {
          question: 'What does a clear prompt usually start with?',
          options: ['A greeting', 'An action verb like "write" or "explain"', 'A question about the AI'],
          answer: 1,
          explain: 'The action verb tells the AI exactly what to do.',
        },
        {
          question: 'Which topic is specific enough?',
          options: ['Emails', 'Things for work', 'An email to my landlord about a broken heater'],
          answer: 2,
          explain: 'A specific topic means the AI does not have to guess.',
        },
        {
          question: 'You need three different things. What should you do?',
          options: ['Put them all in one long sentence', 'Write three short prompts or number them', 'Ask for only one and hope'],
          answer: 1,
          explain: 'One main task at a time gives clearer answers.',
        },
      ],
    },

    // ── 2 ──
    {
      schemaVersion: 2,
      id: 'context',
      title: 'Give the context',
      minutes: 10,
      targetSkill: { id: 'prompt-context', label: 'Giving the context the AI needs: who you are, the reader and the purpose' },
      goal: 'By the end you can add the context an AI needs: who you are, who will read the text and why you are writing.',
      learn: {
        text:
          'The same task can need very different answers. "Write a thank-you message" could be for a boss, a grandmother or a customer. ' +
          'Give the AI the context it needs in one or two sentences: who you are, who will read the text, and why you are writing. ' +
          'For example: "I am a B1 English learner. I am writing to my host family in Dublin, who helped me during my exchange." ' +
          'Context changes the words, the tone and the length of the answer. Do not include private details the AI does not need, ' +
          'such as full names, addresses or passwords. Useful context is about the situation, not about personal data.',
        keyIdea: 'Who you are, who will read it, and why.',
      },
      model: {
        text:
          'I am a nursing student and English is my second language. Write a short message to my supervisor at the hospital to explain ' +
          'that I will be ten minutes late tomorrow because of a train strike. She is friendly but busy, so keep it brief.',
        annotations: [
          { quote: 'I am a nursing student and English is my second language.', note: 'Who you are: the AI can choose clear, simple language.' },
          { quote: 'to my supervisor at the hospital', note: 'Who will read it, without any private details.' },
          { quote: 'because of a train strike', note: 'Why you are writing.' },
          { quote: 'She is friendly but busy, so keep it brief.', note: 'Extra context that shapes the tone and the length.' },
        ],
      },
      together: [
        {
          kind: 'choose',
          question: 'Which sentence adds the most useful context to "Write an apology email"?',
          options: [
            { text: 'Please do a good job.', correct: false, why: 'This gives the AI no information about the situation.' },
            {
              text: 'I missed a team meeting this morning, and the email is for my manager, who is quite formal.',
              correct: true,
              why: 'It says what happened, who the reader is and what tone to use.',
            },
            { text: 'My address is 12 Park Road and my phone number is 0712 345 678.', correct: false, why: 'Private details the AI does not need.' },
          ],
        },
        {
          kind: 'choose',
          question: 'What should you leave out of a prompt?',
          options: [
            { text: 'Who will read the text', correct: false, why: 'The reader is important context.' },
            { text: 'Your passwords and your full home address', correct: true, why: 'Never share private data the task does not need.' },
            { text: 'Why you are writing', correct: false, why: 'The purpose is important context.' },
          ],
        },
      ],
      write: {
        prompt:
          'Choose a message you need to write: a request, an apology or a thank-you. Write a prompt for an AI assistant that gives the task ' +
          'and two or three sentences of context: who you are, who will read it and why you are writing.',
        targetWords: 70,
        tips: ['Describe the reader: formal, friendly, busy, worried?', 'Use roles ("my manager", "my teacher") instead of real names.'],
        usefulWords: ['I am', 'The reader is', 'because', 'so keep it'],
        checklist: [
          'My prompt says who I am.',
          'It says who will read the text.',
          'It explains why I am writing.',
          'I left out private details like addresses and passwords.',
        ],
      },
      remember: [
        {
          question: 'Which three things make good context?',
          options: ['Who you are, who will read it and why', 'Your name, age and address', 'The date, the time and the weather'],
          answer: 0,
          explain: 'They change the words, the tone and the length of the answer.',
        },
        {
          question: 'Why does context matter?',
          options: ['It makes the prompt look longer', 'The same task needs different answers for different readers', 'AI tools need a greeting'],
          answer: 1,
          explain: 'A thank-you note to a boss and to a grandmother are very different.',
        },
        {
          question: 'Which detail should NOT go in a prompt?',
          options: ['"The reader is my teacher."', '"I am a B1 learner."', 'Your password'],
          answer: 2,
          explain: 'Useful context is about the situation, not personal data.',
        },
      ],
    },

    // ── 3 ──
    {
      schemaVersion: 2,
      id: 'format',
      title: 'Set the format, length and tone',
      minutes: 10,
      targetSkill: { id: 'prompt-format', label: 'Saying the format, length, tone and level of the answer' },
      goal: 'By the end you can tell an AI what the answer should look like: its format, length, tone and level.',
      learn: {
        text:
          'If you do not say what the answer should look like, the AI decides for you. Tell it the format: a list, a table, a short paragraph, ' +
          'an email with a subject line. Give a length: "in about 100 words", "five bullet points", "no more than three sentences". ' +
          'Name the tone: formal, friendly, simple, encouraging. For language learning, also name your level: "Use B1-level English" ' +
          'helps the AI choose words you understand. Put these instructions at the end of your prompt or on separate lines so they are ' +
          'easy to see. Clear limits make answers shorter, easier to read and easier to check.',
        keyIdea: 'Format, length, tone and level: say all four.',
      },
      model: {
        text:
          'Explain when to use "a" and "an" in English.\n' +
          'Format: three short rules, each with one example sentence.\n' +
          'Length: under 80 words.\n' +
          'Tone: friendly and simple, for a B1 learner.',
        annotations: [
          { quote: 'Explain when to use "a" and "an" in English.', note: 'The task comes first.' },
          { quote: 'Format: three short rules, each with one example sentence.', note: 'The format: what the answer looks like.' },
          { quote: 'Length: under 80 words.', note: 'A clear length limit.' },
          { quote: 'Tone: friendly and simple, for a B1 learner.', note: 'Tone and level on one line.' },
        ],
      },
      together: [
        {
          kind: 'choose',
          question: 'A prompt says "Give me some ideas for a birthday party." What is missing?',
          options: [
            { text: 'An action verb', correct: false, why: '"Give" is already an action verb.' },
            { text: 'The format and how many ideas', correct: true, why: '"Some ideas" could mean two or twenty, in any format.' },
            { text: 'A greeting', correct: false, why: 'A greeting does not change the answer.' },
          ],
        },
        {
          kind: 'order',
          instruction: 'Put the parts of this prompt in a sensible order.',
          parts: [
            'Write a short invitation to my English class party.',
            'Context: the party is on Friday at 6 p.m. in room 12, and everyone should bring some food.',
            'Format: an email with a subject line, under 100 words.',
            'Tone: friendly and simple.',
          ],
          explanation: 'Task first, then context, then the format and tone on separate lines, so they are easy to see.',
        },
      ],
      write: {
        prompt:
          'Write a prompt that asks an AI assistant to help you study for an English test, for example with vocabulary practice or a grammar ' +
          'explanation. Include the task, the format, a length limit, and the tone and level you want.',
        targetWords: 60,
        tips: ['Put format, length and tone on separate lines.', 'Use numbers for the length: "five examples", "under 100 words".'],
        usefulWords: ['Format:', 'Length:', 'Tone:', 'B1-level'],
        checklist: [
          'My prompt starts with a clear task.',
          'I said what format I want.',
          'I gave a length limit.',
          'I named the tone and my English level.',
        ],
      },
      remember: [
        {
          question: 'What happens if you do not say what the answer should look like?',
          options: ['The AI refuses to answer', 'The AI decides the format and length for you', 'The answer is always a list'],
          answer: 1,
          explain: 'Say it yourself so the answer fits your needs.',
        },
        {
          question: 'Which is a clear length limit?',
          options: ['"Not too long"', '"Under 80 words"', '"A normal length"'],
          answer: 1,
          explain: 'A number is easy for the AI to follow and easy for you to check.',
        },
        {
          question: 'Why add "Use B1-level English"?',
          options: ['It makes the answer longer', 'It helps the AI choose words you understand', 'It is required by every AI tool'],
          answer: 1,
          explain: 'Naming your level gives you answers you can actually read and learn from.',
        },
      ],
    },

    // ── 4 ──
    {
      schemaVersion: 2,
      id: 'examples',
      title: 'Show an example',
      minutes: 10,
      targetSkill: { id: 'prompt-examples', label: 'Guiding the answer with a short, labelled example' },
      goal: 'By the end you can guide an AI with a short, labelled example of the answer you want.',
      learn: {
        text:
          'Sometimes it is easier to show than to explain. If you want answers in a special style or format, give the AI one short example. ' +
          'For instance, if you want vocabulary cards, write one card yourself: "Word: reluctant / Meaning: not wanting to do something / ' +
          'Example: He was reluctant to leave." Then ask for more "in the same format". Label your example clearly, so the AI knows it is ' +
          'an example and not part of the task. One good example is often enough; two examples that are different from each other show the ' +
          'pattern even better. Keep examples short, or the AI may copy them too closely.',
        keyIdea: 'Show one short example, label it, and ask for more like it.',
      },
      model: {
        text:
          'Make five vocabulary cards about the weather for a B1 learner. Use exactly this format:\n\n' +
          'Example:\n' +
          'Word: drizzle\n' +
          'Meaning: light rain with very small drops\n' +
          'Sentence: It was only drizzling, so we walked home.',
        annotations: [
          { quote: 'Make five vocabulary cards about the weather', note: 'The task, with how many and what topic.' },
          { quote: 'Use exactly this format:', note: 'Tells the AI to follow the example.' },
          { quote: 'Example:', note: 'A label, so the example is not mistaken for part of the task.' },
          { quote: 'Word: drizzle', note: 'One complete card shows the pattern: word, meaning, sentence.' },
        ],
      },
      together: [
        {
          kind: 'choose',
          question: 'You want quiz questions with three answer options each. What is the best way to get that format?',
          options: [
            { text: 'Write "Make a quiz" and hope for the best.', correct: false, why: 'The AI may choose any format.' },
            {
              text: 'Write one example question with its three options and ask for more in the same format.',
              correct: true,
              why: 'The example shows exactly what you want.',
            },
            { text: 'Ask for "a lot of questions".', correct: false, why: 'This says nothing about the format.' },
          ],
        },
        {
          kind: 'choose',
          question: 'Why should you label your example, for instance with "Example:"?',
          options: [
            { text: 'So the AI does not think the example is part of the task', correct: true, why: 'Clear labels keep instructions and examples apart.' },
            { text: 'Because the AI cannot read text without labels', correct: false, why: 'It can, but it may misunderstand what the text is for.' },
            { text: 'To make the prompt longer', correct: false, why: 'Length is not the goal.' },
          ],
        },
      ],
      write: {
        prompt:
          'Write a prompt that asks an AI assistant to make practice material for you, such as vocabulary cards, quiz questions or example ' +
          'sentences. Include one short, labelled example of exactly what you want.',
        targetWords: 70,
        tips: ['Write your example first, then the task around it.', 'Keep the example short so the AI does not copy it word for word.'],
        usefulWords: ['Example:', 'in the same format', 'Use exactly this format', 'Make'],
        checklist: [
          'My prompt says what to make and how many.',
          'I included one short example.',
          'The example is clearly labelled.',
          'I asked for more in the same format.',
        ],
      },
      remember: [
        {
          question: 'When is an example most useful in a prompt?',
          options: ['When you want a special style or format', 'Never', 'Only for very long answers'],
          answer: 0,
          explain: 'Showing is often easier than explaining a format.',
        },
        {
          question: 'How long should an example be?',
          options: ['As long as possible', 'Short', 'Exactly 100 words'],
          answer: 1,
          explain: 'Long examples can make the AI copy them too closely.',
        },
        {
          question: 'What should you ask for after your example?',
          options: ['More "in the same format"', 'A completely different style', 'Nothing'],
          answer: 0,
          explain: 'This tells the AI to follow your pattern.',
        },
      ],
    },

    // ── 5 ──
    {
      schemaVersion: 2,
      id: 'refine',
      title: 'Check the answer and refine',
      minutes: 10,
      targetSkill: { id: 'prompt-refine', label: 'Checking an answer and asking for specific changes' },
      goal: 'By the end you can check an AI answer and write a follow-up that asks for specific changes.',
      learn: {
        text:
          'The first answer is a draft, not the final result. Read it with three questions. Is it correct? AI tools can sound confident and ' +
          'still be wrong, so check facts, dates and grammar rules with a reliable source. Is it what I asked for? Compare it with your task, ' +
          'format and length. Is it right for my reader? Then ask for specific changes, one or two at a time: "Make it shorter: two sentences", ' +
          '"Use simpler words", "Add an example for rule 2". Vague follow-ups like "make it better" give random changes. If the answer is far ' +
          'from what you wanted, improve your original prompt and start again.',
        keyIdea: 'Check it, then ask for one or two specific changes.',
      },
      model: {
        text:
          'First answer: a 250-word email full of very formal phrases.\n\n' +
          'Follow-up: Thanks. Please make it shorter, under 100 words, and use friendlier phrases, because the reader is my classmate.',
        annotations: [
          { quote: 'a 250-word email full of very formal phrases', note: 'The writer checked the answer against the task and found two problems.' },
          { quote: 'make it shorter, under 100 words', note: 'A specific change, with a number.' },
          { quote: 'use friendlier phrases', note: 'A second specific change, about tone.' },
          { quote: 'because the reader is my classmate', note: 'A reason helps the AI understand the change.' },
        ],
      },
      together: [
        {
          kind: 'order',
          instruction: 'Put the steps in a good order.',
          parts: [
            'Send your prompt and read the answer.',
            'Check that it is correct and does what you asked.',
            'Ask for one or two specific changes.',
            'If it is still far from what you need, improve the original prompt.',
          ],
          explanation: 'Read, check, then refine. Start again only when small changes are not enough.',
        },
        {
          kind: 'choose',
          question: 'The AI answer is too difficult for you. Which follow-up is best?',
          options: [
            { text: 'Make it better.', correct: false, why: 'Too vague: the AI does not know what "better" means.' },
            { text: 'Rewrite it with B1-level words and sentences of under 15 words.', correct: true, why: 'Specific: a level and a clear limit.' },
            { text: 'This is wrong.', correct: false, why: 'It does not say what is wrong or what you need.' },
          ],
        },
        {
          kind: 'choose',
          question: 'An AI tells you: "Use \'since\' with a period of time, like \'since three years\'." What should you do?',
          options: [
            { text: 'Trust it: AI tools are always right.', correct: false, why: 'AI tools can be confidently wrong.' },
            {
              text: 'Check it in a grammar book or a reliable website.',
              correct: true,
              why: 'Good idea: the rule is wrong. "Since" goes with a point in time ("since 2020"); "for" goes with a period ("for three years").',
            },
            { text: 'Ask the same question until you get a different answer.', correct: false, why: 'A different answer is not necessarily a correct one.' },
          ],
        },
      ],
      write: {
        prompt:
          'Imagine you asked an AI assistant for a cover letter, and it gave you a long, very formal text full of difficult words. ' +
          'Write a follow-up prompt that asks for two or three specific changes, with a reason for each.',
        targetWords: 60,
        tips: ['Use numbers and levels: "under 150 words", "B1-level words".', 'Say why you want each change.'],
        usefulWords: ['Please make it', 'under', 'because', 'simpler'],
        checklist: [
          'I asked for specific changes, not "make it better".',
          'Each change includes a number, a level or an example.',
          'I gave a reason for my changes.',
          'I would check the new answer before using it.',
        ],
      },
      remember: [
        {
          question: 'What is the first AI answer?',
          options: ['A draft to check and improve', 'Always the final result', 'Always wrong'],
          answer: 0,
          explain: 'Read it critically, then refine.',
        },
        {
          question: 'Which follow-up is specific?',
          options: ['"Make it better."', '"Make it shorter: two sentences."', '"I don\'t like it."'],
          answer: 1,
          explain: 'A specific change gives a predictable result.',
        },
        {
          question: 'Why check facts and grammar rules in an AI answer?',
          options: ['AI tools can sound confident and still be wrong', 'It is required by law', 'AI answers are always too short'],
          answer: 0,
          explain: 'Use a reliable source to confirm anything important.',
        },
      ],
    },

    // ── 6 ──
    {
      schemaVersion: 2,
      id: 'learn-with-ai',
      title: 'Use AI to learn, not to copy',
      minutes: 10,
      targetSkill: { id: 'prompt-learning', label: 'Asking AI for explanations and hints instead of finished work' },
      goal: 'By the end you can write prompts that ask an AI to explain and give hints, so you do the writing yourself.',
      learn: {
        text:
          'AI can write for you, but if it does all the work, you do not learn. When you practise English, ask it to teach you, not to ' +
          'replace you. Ask for explanations: "Explain why this sentence is wrong, but do not rewrite it." Ask for hints: "Give me one hint ' +
          'for each mistake, and let me fix them." Ask it to check your own work: "Here is my paragraph. List my three most common mistakes." ' +
          'Many schools and exams do not allow AI-written work, so check the rules before you use AI for homework. ' +
          'The best prompts keep you thinking and writing.',
        keyIdea: 'Ask for explanations and hints, then do the writing yourself.',
      },
      model: {
        text:
          'Here is my paragraph for my English class. Do not rewrite it. Find my grammar mistakes, explain the rule for each one in simple ' +
          'English, and give me a hint so I can correct them myself.',
        annotations: [
          { quote: 'Do not rewrite it.', note: 'The learner keeps control of the writing.' },
          { quote: 'explain the rule for each one in simple English', note: 'An explanation teaches the rule, not just this sentence.' },
          { quote: 'give me a hint so I can correct them myself', note: 'Hints keep you thinking.' },
        ],
      },
      together: [
        {
          kind: 'choose',
          question: 'Which prompt helps you learn the most?',
          options: [
            { text: 'Write my essay about climate change.', correct: false, why: 'The AI does the work, so you learn nothing.' },
            {
              text: 'Here is my essay plan. Ask me three questions that help me improve my ideas.',
              correct: true,
              why: 'The AI makes you think; you still write the essay.',
            },
            { text: 'Correct all my mistakes and give me the final version.', correct: false, why: 'You see the answer but do not practise fixing it.' },
          ],
        },
        {
          kind: 'choose',
          question: 'Before you use AI for homework, what should you check?',
          options: [
            { text: "Your school's rules about AI", correct: true, why: 'Many schools and exams do not allow AI-written work.' },
            { text: 'How fast the AI answers', correct: false, why: 'Speed does not matter here.' },
            { text: 'Nothing: it is always allowed', correct: false, why: 'Rules are different in different schools.' },
          ],
        },
      ],
      write: {
        prompt:
          'Take a short piece of your own writing, for example the last piece you wrote in this app. Write a prompt that asks an AI ' +
          'assistant to help you improve it without rewriting it: ask for explanations, hints or questions.',
        targetWords: 60,
        tips: ['Say clearly what the AI must NOT do.', 'Ask for simple language at your level.'],
        usefulWords: ['Do not rewrite', 'explain', 'give me a hint', 'ask me'],
        checklist: [
          'My prompt says not to rewrite my work.',
          'I asked for explanations, hints or questions.',
          'I asked for simple language at my level.',
          'I would make the corrections myself.',
        ],
      },
      remember: [
        {
          question: 'What should you ask an AI for when you practise English?',
          options: ['A finished text to copy', 'Explanations and hints', 'Nothing'],
          answer: 1,
          explain: 'Explanations and hints help you learn; you still do the writing.',
        },
        {
          question: 'Which instruction keeps you in control of your writing?',
          options: ['"Rewrite everything."', '"Do not rewrite it. Explain my mistakes."', '"Make it perfect."'],
          answer: 1,
          explain: 'You get the explanation and do the fixing yourself.',
        },
        {
          question: 'Why check the rules before using AI for homework?',
          options: ['Many schools and exams do not allow AI-written work', 'AI is too slow', 'Teachers cannot read AI text'],
          answer: 0,
          explain: 'Use AI in ways your school allows.',
        },
      ],
    },
  ],
};
