export default {
  id: 'writing-from-prompts',
  title: 'Writing from prompts',
  tagline: 'Turn any prompt into a clear, finished piece.',
  level: 'Beginner',
  lessons: [
    {
      schemaVersion: 2,
      id: 'read',
      title: 'Read the prompt closely',
      minutes: 8,
      targetSkill: { id: 'read-the-task', label: 'Answering exactly what the prompt asks' },
      goal: 'By the end you can find the task words and details in a prompt and answer exactly what it asks.',
      learn: {
        text:
          'Every prompt hides a small set of instructions. The task words tell you what to do: describe, explain, compare, argue or tell a story. The details tell you who the writing is for, where and when it happens, and how long it should be. The tense is a clue too: a story about last weekend needs the past tense, while advice for a friend usually uses the present. Before you write, underline the task words, circle the details and say the task back in one short line of your own. If your line matches the prompt, you are ready to plan.',
        keyIdea: 'If you misread the task, even perfect grammar will not save the piece.',
      },
      model: {
        text:
          'Prompt: Describe a place in your town where you like to relax, and explain why you go there. Write about 120 words.\n\nMy task in one line: say what one relaxing place in my town is like and give my reasons for going there, in about 120 words, in the present tense.',
        annotations: [
          { quote: 'Describe', note: 'Task word 1: the piece must say what the place is like.' },
          { quote: 'explain why', note: 'Task word 2: it must also give reasons, not only a description.' },
          { quote: 'Write about 120 words', note: 'A detail: the length. That is one or two short paragraphs.' },
          { quote: 'in the present tense', note: 'The writer noticed the tense: going there is a habit, so present simple.' },
        ],
      },
      together: {
        kind: 'choose',
        question: 'Prompt: "Tell a story about a time you got lost. Write about 150 words." Which line restates the task best?',
        options: [
          { text: 'Describe my favourite city and why I like it.', correct: false, why: 'That describes a place. The prompt asks for a story about getting lost.' },
          { text: 'Tell what happened when I got lost once, in the past tense, in about 150 words.', correct: true, why: 'It keeps the task (tell a story), the topic, the length and notices the past tense.' },
          { text: 'Explain how to read a map so people do not get lost.', correct: false, why: 'That is advice in the present tense, not a story.' },
        ],
      },
      write: {
        prompt:
          'Prompt: "Write an email to a friend inviting them on a weekend trip. Say where you will go and what you will do." Start with one line that restates the task, then write the email.',
        targetWords: 100,
        tips: ['Underline the three task words before you start: invite, where, what.', 'Plans for the weekend often use "we are going to" or "we will".'],
        usefulWords: ['invite', 'are you free', 'we could', 'let me know'],
        checklist: [
          'I wrote the task in one line before I started.',
          'I did every part of the task: invite, say where, say what.',
          'My writing is about the length the prompt asks for.',
          'I used the right tense for the task.',
        ],
      },
      remember: [
        {
          question: 'What should you underline in a prompt first?',
          options: ['The longest words', 'The task words, like describe, explain or tell', 'Every adjective'],
          answer: 1,
          explain: 'Task words tell you what the writing must do.',
        },
        {
          question: 'A prompt says "explain why". What must your piece include?',
          options: ['Reasons', 'Only a description', 'A dialogue'],
          answer: 0,
          explain: '"Explain why" means you must give reasons.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'plan',
      title: 'Plan in three minutes',
      minutes: 10,
      targetSkill: { id: 'one-idea-three-supports', label: 'Organising one main idea with supporting points' },
      goal: 'By the end you can make a short plan with one main idea and three supports before you write.',
      learn: {
        text:
          'A plan does not need to be long. Three minutes is enough. First, write your main idea in one sentence: this is the answer to the prompt. Next, add three supports. A support can be a reason, an example or a detail. Then put them in order: for an opinion, keep the strongest reason for last; for a story, use time order. Finally, decide how you will begin and how you will end. With a plan, every paragraph has a job, and you will not get stuck in the middle of your draft.',
        keyIdea: 'One idea, three supports. Everything else is decoration.',
      },
      model: {
        text:
          'Prompt: Is it better to live in a city or in the countryside?\n\nMain idea: For me, the city is the better place to live.\n1. There are more jobs, so it is easier to start a career.\n2. Buses and trains mean I do not need a car.\n3. Strongest: I can meet people from all over the world.\nStart: a question to the reader. End: repeat my choice in new words.',
        annotations: [
          { quote: 'Main idea: For me, the city is the better place to live.', note: 'The main idea answers the prompt in one sentence.' },
          { quote: 'There are more jobs', note: 'Each support is a short note, not a full paragraph.' },
          { quote: '3. Strongest:', note: 'The strongest reason is saved for last.' },
          { quote: 'Start: a question to the reader. End: repeat my choice in new words.', note: 'The plan already decides the beginning and the ending.' },
        ],
      },
      together: {
        kind: 'order',
        instruction: 'Put the steps of a three-minute plan in the right order.',
        parts: [
          'Write the main idea in one sentence.',
          'Add three supports: reasons, examples or details.',
          'Put the supports in order.',
          'Decide how to begin and how to end.',
        ],
        explanation: 'The main idea comes first because every support has to point back to it.',
      },
      write: {
        prompt:
          'Prompt: "What is the best way to learn a new language?" Use the planner to write a four-line plan (main idea, three supports), then write the piece from your plan.',
        targetWords: 120,
        tips: ['Keep the plan as short notes, not sentences.', 'Give each support its own sentence or paragraph in the piece.'],
        usefulWords: ['the best way', 'firstly', 'another reason', 'most importantly'],
        checklist: [
          'My main idea is one clear sentence.',
          'I have three supports, and each one connects to the main idea.',
          'My strongest point comes last.',
          'My ending repeats the main idea in new words.',
        ],
      },
      remember: [
        {
          question: 'What does a short plan need?',
          options: ['One main idea and three supports', 'A title and ten facts', 'Every sentence written out'],
          answer: 0,
          explain: 'One idea, three supports. Everything else is decoration.',
        },
        {
          question: 'In an opinion piece, where should the strongest reason go?',
          options: ['First', 'Last', 'It does not matter'],
          answer: 1,
          explain: 'Saving it for last leaves the reader with your best point.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'draft',
      title: 'Draft without stopping',
      minutes: 12,
      targetSkill: { id: 'fluent-drafting', label: 'Getting a full draft down from start to end' },
      goal: 'By the end you can write a complete first draft in ten minutes without stopping to fix it.',
      learn: {
        text:
          'Writing and correcting use different parts of your attention. If you try to do both at once, you stop after every sentence and the piece never gets finished. So split them. Set a timer for ten minutes and keep your hands moving. Use simple words you know; you can upgrade them later. If you cannot find a word or a fact, write a note in square brackets, like [add detail], and carry on. Do not delete anything while you draft. A messy draft that reaches the end is far more useful than a perfect first paragraph.',
        keyIdea: 'A finished messy draft beats a perfect first paragraph.',
      },
      model: {
        text:
          'Last summer I went to the sea with my cousin. The train was very slow and we were [bored? tired?]. When we arrived the beach was full of people, so we walked to a small place behind the rocks. The water was cold but clear. We stayed until the sun went down and almost missed the last train [add what we ate].',
        annotations: [
          { quote: '[bored? tired?]', note: 'The writer was not sure of the word, so they left a note and kept going.' },
          { quote: 'The water was cold but clear.', note: 'Simple words are fine in a draft. "Clear" might become "crystal clear" later.' },
          { quote: '[add what we ate]', note: 'A note for later keeps the draft moving to the end.' },
        ],
      },
      together: {
        kind: 'choose',
        question: 'You are drafting and cannot remember the word for a small boat. What is the best move?',
        options: [
          { text: 'Stop and search the dictionary until you find it.', correct: false, why: 'That breaks your flow. You can look it up when you revise.' },
          { text: 'Write [small boat word] and keep writing.', correct: true, why: 'A note saves the gap for later and the draft keeps moving.' },
          { text: 'Delete the sentence and write about something else.', correct: false, why: 'Deleting loses a good idea. Keep it and fix it later.' },
        ],
      },
      write: {
        prompt:
          'Prompt: "Write about a day that did not go as planned." Set a timer for ten minutes and write without stopping. Use [notes] for anything you want to fix later.',
        targetWords: 150,
        tips: ['Do not delete while the timer runs.', 'Past simple is your main tense: went, saw, decided.'],
        checklist: [
          'I wrote until the end of the story without stopping to fix things.',
          'I used [notes] instead of stopping when I was stuck.',
          'My draft has a beginning, a middle and an end.',
        ],
      },
      remember: [
        {
          question: 'What should you do while drafting if you are stuck on a word?',
          options: ['Stop until you find it', 'Leave a note like [word?] and keep going', 'Give up on the sentence'],
          answer: 1,
          explain: 'A note keeps the draft moving; you fix it while revising.',
        },
        {
          question: 'Which is more useful after ten minutes?',
          options: ['A perfect first paragraph', 'A messy draft that reaches the end'],
          answer: 1,
          explain: 'You can only revise what exists. A full draft gives you something to improve.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'revise',
      title: 'Revise and polish',
      minutes: 12,
      targetSkill: { id: 'revise-in-layers', label: 'Revising in layers: meaning, structure, then language' },
      goal: 'By the end you can revise a draft in three passes: meaning first, then structure, then language.',
      learn: {
        text:
          'Revising is not the same as correcting spelling. Good writers read their draft several times, looking for one thing each time. First pass, meaning: does the piece answer the prompt, and is anything missing? Second pass, structure: is each paragraph about one idea, and are they in a sensible order? Third pass, language: grammar, spelling and word choice. Fixing big problems first saves time, because there is no point polishing a sentence you later delete. Finish by reading the piece out loud. Your ear notices missing words and awkward sentences that your eyes skip.',
        keyIdea: 'Revise in layers: meaning first, then structure, then words.',
      },
      model: {
        text:
          'Draft: My town has a nice park. It is good. There is a lake and many trees. I go there with my dog every morning.\n\nRevised: The park near my flat is my favourite place in town. It has a quiet lake and tall old trees, and I walk there with my dog every morning before work.',
        annotations: [
          { quote: 'my favourite place in town', note: 'Pass 1, meaning: the revision now answers the prompt ("your favourite place").' },
          { quote: 'It has a quiet lake and tall old trees, and I walk there', note: 'Pass 2, structure: short related sentences are joined into one.' },
          { quote: 'quiet lake and tall old trees', note: 'Pass 3, words: vague "nice" and "good" became exact details.' },
        ],
      },
      together: {
        kind: 'fix',
        instruction: 'Third pass: fix the two language mistakes in this sentence.',
        sentence: 'Yesterday I go to the market and buyed some apples.',
        answers: ['Yesterday I went to the market and bought some apples.'],
        explanation: '"Yesterday" needs the past simple: go becomes went, and buy is irregular: bought.',
      },
      write: {
        prompt:
          'Prompt: "Describe your favourite place in your town." Write a quick draft, then revise it in three passes: meaning, structure, words. Submit the revised version.',
        targetWords: 120,
        tips: ['Do the passes in order. Do not fix commas in the first pass.', 'Read the final version aloud before you submit.'],
        checklist: [
          'Pass 1: my piece answers the prompt and nothing important is missing.',
          'Pass 2: each paragraph is about one idea, in a sensible order.',
          'Pass 3: I checked grammar, spelling and replaced vague words.',
          'I read the final version out loud.',
        ],
      },
      remember: [
        {
          question: 'What should the first revision pass look at?',
          options: ['Spelling', 'Meaning: does it answer the prompt?', 'Commas'],
          answer: 1,
          explain: 'Big problems first. Spelling comes in the last pass.',
        },
        {
          question: 'Why read your writing out loud?',
          options: ['It is faster', 'Your ear notices mistakes your eyes skip', 'It counts the words'],
          answer: 1,
          explain: 'Hearing the text reveals missing words and awkward sentences.',
        },
      ],
    },
  ],
};
