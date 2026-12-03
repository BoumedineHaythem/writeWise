// Writing from prompts: A2-B2. Simple language, short examples.
// Lesson ids "read", "plan" and "revise" are kept from the earlier version so saved progress carries over.
export default {
  id: 'writing-from-prompts',
  title: 'Writing from prompts',
  tagline: 'Turn any prompt into a clear, finished piece.',
  level: 'A2–B2',
  lessons: [
    // ── 1 ──
    {
      schemaVersion: 2,
      id: 'read',
      title: 'Understand the prompt',
      minutes: 8,
      targetSkill: { id: 'understand-the-prompt', label: 'Answering the task and the topic in the prompt' },
      teaches: ['off-task'],
      goal: 'By the end you can find the task words and the topic in a prompt, and say in one line what you must write.',
      learn: {
        text:
          'A prompt tells you two things. The task words tell you what to do. The topic tells you what to write about. ' +
          'Common task words are describe (say what something is like), explain (say why or how), give your opinion ' +
          '(say what you think and why) and compare (say how two things are the same or different). Before you write, ' +
          'underline the task words and the topic. Look for small details too: how many words, and who you are writing to. ' +
          'Then say the task in one short line: "I must describe ...". If your line has the task word and the topic, you are ready to plan.',
        keyIdea: 'Task words + topic = what you must write.',
      },
      model: {
        text:
          'Prompt: Describe your favourite place in your town and explain why you like it. Write about 100 words.\n\n' +
          'My task in one line: I must describe my favourite place in town and give reasons why I like it, in about 100 words.',
        annotations: [
          { quote: 'Describe', note: 'Task word 1: say what the place is like.' },
          { quote: 'explain why', note: 'Task word 2: you must also give reasons.' },
          { quote: 'your favourite place in your town', note: 'The topic: what you write about.' },
          { quote: 'Write about 100 words', note: 'A detail: the length. That is one paragraph.' },
        ],
      },
      together: [
        {
          kind: 'mark',
          instruction: 'Tap a word once to mark it as a task word, twice to mark it as the topic. Then check.',
          text: 'Describe a place in your town where you like to spend time.',
          task: ['Describe'],
          topic: ['a place in your town where you like to spend time'],
          explanation: '"Describe" tells you what to do. The rest tells you what to write about.',
        },
        {
          kind: 'mark',
          instruction: 'Mark the task words and the topic.',
          text: 'Explain why it is important to sleep well.',
          task: ['Explain why'],
          topic: ['it is important to sleep well'],
          explanation: '"Explain why" means you must give reasons.',
        },
        {
          kind: 'mark',
          instruction: 'Mark the task words and the topic.',
          text: 'Should students wear school uniforms? Give your opinion and two reasons.',
          task: ['Give your opinion', 'two reasons'],
          topic: ['Should students wear school uniforms?'],
          explanation: 'This task has two parts: your opinion and exactly two reasons.',
        },
        {
          kind: 'mark',
          instruction: 'Mark the task words and the topic.',
          text: 'Compare living in a city and living in a village.',
          task: ['Compare'],
          topic: ['living in a city and living in a village'],
          explanation: '"Compare" means: say how the two are the same and how they are different.',
        },
      ],
      write: {
        prompt:
          'Prompt: "Write an email to a friend. Invite them to your birthday party and explain how to get to your home." ' +
          'First write the task in one line: "I must ...". Then write the email.',
        targetWords: 80,
        tips: ['Underline the task words first: invite, explain.', 'The topic has two parts: your party and the way to your home.'],
        usefulWords: ['Would you like to come', 'my party', 'take the bus', 'turn left'],
        checklist: [
          'I wrote the task in one line before I started.',
          'I did every task: I invited my friend and explained the way.',
          'Everything I wrote is about the topic.',
          'My email is about 80 words.',
        ],
      },
      remember: [
        {
          question: 'Which words tell you what to do?',
          options: ['The topic', 'The task words', 'The title'],
          answer: 1,
          explain: 'Task words like describe, explain and compare tell you what to do.',
        },
        {
          question: 'A prompt says "Compare two sports." What must you write?',
          options: ['About one sport only', 'How the two sports are the same or different', 'Your favourite sport and why'],
          answer: 1,
          explain: 'Compare means: say how two things are the same or different.',
        },
        {
          question: '"Explain why you like your town." What is the topic?',
          options: ['Explain', 'Why you like your town', 'Write 100 words'],
          answer: 1,
          explain: '"Explain" is the task word. "Why you like your town" is the topic.',
        },
      ],
    },

    // ── 2 ──
    {
      schemaVersion: 2,
      id: 'plan',
      title: 'Plan in one minute',
      minutes: 8,
      targetSkill: { id: 'pick-organise-write', label: 'Following a plan: one main idea and 2-3 points' },
      goal: 'By the end you can make a one-minute plan with a main idea and 2-3 points, and use it to write.',
      learn: {
        text:
          'A plan does not need to be long. One minute is enough. Use three steps. ' +
          'P: Pick your main idea. Answer the prompt in one sentence. ' +
          'O: Organise 2-3 points. Write short notes, not full sentences: reasons, examples or details. Put them in a good order. ' +
          'W: Write and say more. When you write, follow your plan and add more for each point: an example, a reason or a small story. ' +
          'A plan stops you from getting lost in the middle. It also helps the reader, because your ideas come in a clear order.',
        keyIdea: 'Pick, Organise, Write: one main idea, 2-3 points, then say more.',
      },
      model: {
        text:
          'Prompt: What is the best way to spend a free afternoon? Give your opinion.\n\n' +
          'P - Main idea: The best way to spend a free afternoon is outside with friends.\n' +
          'O - Points: 1. fresh air and exercise 2. time to talk 3. it costs nothing\n' +
          'W - Say more: point 1, e.g. we play football in the park.',
        annotations: [
          { quote: 'The best way to spend a free afternoon is outside with friends.', note: 'Pick: the main idea answers the prompt in one sentence.' },
          { quote: '1. fresh air and exercise 2. time to talk 3. it costs nothing', note: 'Organise: three short notes, not full sentences.' },
          { quote: 'e.g. we play football in the park', note: 'Write and say more: each point gets an example.' },
        ],
      },
      together: [
        {
          kind: 'order',
          instruction: 'Put the three planning steps in order.',
          parts: ['Pick your main idea in one sentence.', 'Organise 2-3 short points.', 'Write and say more about each point.'],
          explanation: 'P, O, W: the main idea comes first because every point must support it.',
        },
        {
          kind: 'choose',
          question: 'Prompt: "Is it better to live in a city or a village? Give your opinion." Which is the best main idea?',
          options: [
            { text: 'Cities and villages are places.', correct: false, why: 'This does not give an opinion.' },
            { text: 'For me, a village is better because life is calmer.', correct: true, why: 'One sentence that answers the prompt with an opinion.' },
            { text: 'There are many shops, buses, parks, schools and cafes in cities.', correct: false, why: 'This is a list of details, not a main idea.' },
          ],
        },
      ],
      write: {
        prompt:
          'Prompt: "What is the best way to learn new words in English? Give your opinion." ' +
          'Open the planner first and take one minute: write your main idea and 2-3 points. Then write and say more about each point.',
        targetWords: 100,
        tips: ['Notes in the plan, full sentences in the writing.', 'Give each point an example.'],
        usefulWords: ['The best way', 'First', 'Also', 'For example'],
        checklist: [
          'I wrote my main idea in one sentence before writing.',
          'My plan has 2-3 short points.',
          'In my writing, each point has an example or a reason.',
          'My writing follows the order of my plan.',
        ],
      },
      remember: [
        {
          question: 'What does P in "P-O-W" stand for?',
          options: ['Pick your main idea', 'Practise your words', 'Print your work'],
          answer: 0,
          explain: 'Pick your main idea, Organise your points, Write and say more.',
        },
        {
          question: 'How should you write the points in a plan?',
          options: ['As long paragraphs', 'As short notes', 'In your first language only'],
          answer: 1,
          explain: 'Short notes are fast. You write full sentences later.',
        },
        {
          question: 'How many points does a short plan need?',
          options: ['1', '2-3', '8-10'],
          answer: 1,
          explain: 'Two or three points are enough for a short piece.',
        },
      ],
    },

    // ── 3 ──
    {
      schemaVersion: 2,
      id: 'paragraph',
      title: 'Build a strong paragraph',
      minutes: 10,
      targetSkill: { id: 'paragraph-structure', label: 'A paragraph with a topic sentence, supporting details and a closing sentence' },
      teaches: ['missing-topic-sentence'],
      goal: 'By the end you can write a paragraph with a topic sentence, supporting details and a closing sentence.',
      learn: {
        text:
          'A strong paragraph has three parts. The topic sentence comes first. It tells the reader the main idea of the paragraph. ' +
          'Next come the supporting details: two or three sentences with reasons, examples or facts that explain the main idea. ' +
          'Every detail must be about the topic sentence. If a sentence is about something else, move it or delete it. ' +
          'The closing sentence comes last. It repeats the main idea in new words or gives a final thought. ' +
          'Think of a burger: the topic sentence and the closing sentence are the bread, and the details are the filling.',
        keyIdea: 'Topic sentence, details, closing sentence: every sentence supports the main idea.',
      },
      model: {
        text:
          'My grandmother is the most patient person I know. When I was a child, she helped me with my homework every evening. ' +
          'She never got angry, even when I made the same mistake many times. Last year she started to learn the guitar at 70, ' +
          'and she practises for an hour every day. She shows me that it is never too late to learn something new.',
        annotations: [
          { quote: 'My grandmother is the most patient person I know.', note: 'Topic sentence: the main idea of the paragraph.' },
          { quote: 'she helped me with my homework every evening', note: 'Supporting detail 1: an example from the past.' },
          { quote: 'Last year she started to learn the guitar at 70', note: 'Supporting detail 2: an example from now.' },
          { quote: 'She shows me that it is never too late to learn something new.', note: 'Closing sentence: a final thought about the main idea.' },
        ],
      },
      together: [
        {
          kind: 'order',
          instruction: 'Put the sentences in order to make a strong paragraph.',
          parts: [
            'Cycling to school has many benefits.',
            'First, it is good exercise, so I feel more awake in class.',
            'Also, it is cheaper than the bus.',
            'For these reasons, I cycle every day, even in winter.',
          ],
          explanation: 'Topic sentence first, then two details, then the closing sentence.',
        },
        {
          kind: 'choose',
          question: 'Which sentence does NOT belong in a paragraph about why you like your school?',
          options: [
            { text: 'The teachers are friendly and help us.', correct: false, why: 'This supports the main idea.' },
            { text: 'My cousin lives in Canada.', correct: true, why: 'Right: this is about something else, so it should go.' },
            { text: 'We have a big library where I can study.', correct: false, why: 'This supports the main idea.' },
          ],
        },
      ],
      write: {
        prompt:
          'Prompt: "Describe a person who is important to you." Write one paragraph with a topic sentence, ' +
          '2-3 supporting details and a closing sentence.',
        targetWords: 90,
        tips: ['Write your topic sentence and closing sentence first, then the details.', 'Use one real example for each detail.'],
        usefulWords: ['the most', 'For example', 'When I was', 'This is why'],
        checklist: [
          'My first sentence gives the main idea.',
          'I have 2-3 supporting details with examples.',
          'Every sentence is about the main idea.',
          'My last sentence closes the paragraph.',
        ],
      },
      remember: [
        {
          question: 'What does the topic sentence do?',
          options: ['Gives the main idea', 'Ends the paragraph', 'Asks a question'],
          answer: 0,
          explain: 'It comes first and tells the reader what the paragraph is about.',
        },
        {
          question: 'What should you do with a sentence that is not about the main idea?',
          options: ['Keep it for more words', 'Move it or delete it', 'Make it longer'],
          answer: 1,
          explain: 'Every detail must support the topic sentence.',
        },
        {
          question: 'Where does the closing sentence go?',
          options: ['At the start', 'In the middle', 'At the end'],
          answer: 2,
          explain: 'It finishes the paragraph with the main idea in new words or a final thought.',
        },
      ],
    },

    // ── 4 ──
    {
      schemaVersion: 2,
      id: 'detail',
      title: 'Add detail and variety',
      minutes: 12,
      targetSkill: { id: 'detail-and-linking', label: 'Adding reasons and examples, and joining sentences with linking words' },
      teaches: ['short-choppy-sentences', 'few-linking-words', 'no-reasons-or-examples'],
      goal: 'By the end you can add reasons and examples to your ideas and join short sentences with because, but, so, when and which.',
      learn: {
        text:
          'Short sentences are clear, but many short sentences in a row sound like a list. Two things help. ' +
          'First, say more: after an idea, add a reason (because ...) or an example (for example ...). ' +
          'Second, join sentences with linking words. Use because for a reason, so for a result, but for a contrast, ' +
          'when for time, and which to add information about a thing. ' +
          '"It was cold. We stayed inside." becomes "It was cold, so we stayed inside." ' +
          'Do not join everything: a mix of short and long sentences is easiest to read.',
        keyIdea: 'Say more with reasons and examples; join ideas with because, but, so, when and which.',
      },
      model: {
        text:
          'Before: I like my town. It is small. It has a nice park. I go there on Sundays.\n\n' +
          'After: I like my town because it is small and friendly. It has a nice park, which is next to the river. ' +
          'I go there on Sundays when the weather is good, but in winter I usually stay at home.',
        annotations: [
          { quote: 'because it is small and friendly', note: 'because + a reason.' },
          { quote: ', which is next to the river', note: 'which adds information about the park.' },
          { quote: 'when the weather is good', note: 'when tells us the time.' },
          { quote: 'but in winter I usually stay at home', note: 'but shows a contrast.' },
        ],
      },
      together: [
        {
          kind: 'fix',
          instruction: 'Join the two sentences with so.',
          sentence: 'It was raining. We stayed at home.',
          answers: ['It was raining, so we stayed at home.', 'It was raining so we stayed at home.'],
          explanation: 'so shows the result: the rain is why we stayed at home.',
        },
        {
          kind: 'fix',
          instruction: 'Join the two sentences with because.',
          sentence: 'I love this cafe. The coffee is cheap and good.',
          answers: ['I love this cafe because the coffee is cheap and good.'],
          explanation: 'because gives the reason. No comma is needed before because.',
        },
        {
          kind: 'fix',
          instruction: 'Join the two sentences with but.',
          sentence: 'The test was hard. I passed it.',
          answers: ['The test was hard, but I passed it.', 'The test was hard but I passed it.'],
          explanation: 'but shows a contrast between the two ideas.',
        },
        {
          kind: 'fix',
          instruction: 'Join the two sentences with when.',
          sentence: 'I was ten. We moved to Madrid.',
          answers: ['When I was ten, we moved to Madrid.', 'We moved to Madrid when I was ten.', 'When I was ten we moved to Madrid.'],
          explanation: 'when tells us the time. If the sentence starts with when, put a comma after that part.',
        },
        {
          kind: 'fix',
          instruction: 'Join the two sentences with which.',
          sentence: 'I bought a new bike. It was very expensive.',
          answers: ['I bought a new bike, which was very expensive.'],
          explanation: 'which replaces "it" and adds information about the bike. Use a comma before which here.',
        },
      ],
      write: {
        prompt:
          'Prompt: "Describe your perfect weekend." Write a paragraph. Give each idea a reason or an example, ' +
          'and join some sentences with because, but, so, when or which.',
        targetWords: 100,
        tips: ['Write short sentences first, then join some of them.', 'Keep some short sentences too: a mix is best.'],
        usefulWords: ['because', 'so', 'but', 'when', 'which'],
        checklist: [
          'Each idea has a reason or an example.',
          'I used at least three different linking words.',
          'I have a mix of short and long sentences.',
          'I put a comma before "which" and after a "When ..." part at the start of a sentence.',
        ],
      },
      remember: [
        {
          question: 'Which word gives a result? "I was hungry, ___ I made a sandwich."',
          options: ['because', 'so', 'which'],
          answer: 1,
          explain: 'so shows the result.',
        },
        {
          question: 'Which word shows a contrast?',
          options: ['but', 'when', 'because'],
          answer: 0,
          explain: 'but joins two ideas that are different or surprising together.',
        },
        {
          question: '"I have a dog, ___ is called Max." Which word fits?',
          options: ['when', 'which', 'so'],
          answer: 1,
          explain: 'which adds information about a thing or an animal.',
        },
      ],
    },

    // ── 5 ──
    {
      schemaVersion: 2,
      id: 'revise',
      title: 'Check and improve',
      minutes: 10,
      targetSkill: { id: 'check-and-revise', label: 'Checking and revising your own writing before feedback' },
      goal: 'By the end you can check your writing with a short checklist and improve one paragraph before you ask for feedback.',
      learn: {
        text:
          'Good writers read their work again before anyone else sees it. Use four questions. ' +
          'One: did I answer the task? Look at the task words in the prompt again. ' +
          'Two: is the order clear? Main idea first, then points, then a closing sentence. ' +
          'Three: did I use linking words like because, but and so? ' +
          'Four: are my practice words spelled correctly? These are the words from your Practice page. ' +
          'Fix one thing at a time. Then read the paragraph out loud: your ear often finds mistakes your eyes miss.',
        keyIdea: 'Check four things: task, order, linking words, spelling. Then read it out loud.',
      },
      model: {
        text:
          'Before: My favourite food is pizza. I eat it every friday. My brother likes pasta. Pizza is cheap. It is tasty. ' +
          'I recieve a pizza from my dad on my birthday.\n\n' +
          'After: My favourite food is pizza. I eat it every Friday because it is cheap and tasty. ' +
          'On my birthday, my dad always makes a big pizza for the whole family. For me, nothing tastes better.',
        annotations: [
          { quote: 'My brother likes pasta.', note: 'Task check: this is not about my favourite food, so it went.' },
          { quote: 'I eat it every Friday because it is cheap and tasty.', note: 'Linking words: three short sentences became one.' },
          { quote: 'I recieve', note: 'Spelling and capitals: "recieve" is a practice word and "friday" needs a capital. The writer rewrote the sentence.' },
          { quote: 'For me, nothing tastes better.', note: 'Order: a new closing sentence finishes the paragraph.' },
        ],
      },
      together: [
        {
          kind: 'choose',
          question: 'A paragraph about your school also talks about your holiday in Spain. Which checklist question finds this?',
          options: [
            { text: 'Did I answer the task?', correct: true, why: 'Right: the holiday is not part of the task.' },
            { text: 'Are my practice words spelled correctly?', correct: false, why: 'This is about the topic, not spelling.' },
            { text: 'Did I use linking words?', correct: false, why: 'This is about the topic, not linking words.' },
          ],
        },
        {
          kind: 'fix',
          instruction: 'Improve this sentence: join it with because and fix the spelling of "beautifull".',
          sentence: 'I like autumn. The trees are beautifull.',
          answers: ['I like autumn because the trees are beautiful.'],
          explanation: '"beautiful" has one l at the end, and because joins the idea with its reason.',
        },
        {
          kind: 'choose',
          question: 'What is a good last step before you ask for feedback?',
          options: [
            { text: 'Read the paragraph out loud.', correct: true, why: 'Your ear finds missing words and mistakes.' },
            { text: 'Make every sentence longer.', correct: false, why: 'Longer is not always better.' },
            { text: 'Delete the closing sentence.', correct: false, why: 'The closing sentence finishes the paragraph.' },
          ],
        },
      ],
      write: {
        prompt:
          'Prompt: "Describe a hobby you enjoy and explain why you like it." Write one paragraph. ' +
          'Then read it again with the checklist below and improve it before you ask for feedback.',
        targetWords: 100,
        tips: ['Do one check at a time.', 'Open your Practice page to see your practice words.'],
        usefulWords: ['because', 'For example', 'so', 'For me'],
        checklist: [
          'I answered the task: I described my hobby and explained why I like it.',
          'The order is clear: main idea, points, closing sentence.',
          'I used linking words like because, but and so.',
          'I checked the spelling of my practice words.',
        ],
      },
      remember: [
        {
          question: 'What is the first question on the checklist?',
          options: ['Did I answer the task?', 'Is it long enough?', 'Did I use difficult words?'],
          answer: 0,
          explain: 'If the task is not answered, the rest does not matter.',
        },
        {
          question: 'Where can you find your practice words?',
          options: ['On the Practice page', 'In the prompt', 'Nowhere'],
          answer: 0,
          explain: 'Your Practice page lists the words you often misspell.',
        },
        {
          question: 'Why read your writing out loud?',
          options: ['It is faster', 'Your ear finds mistakes your eyes miss', 'It counts the words'],
          answer: 1,
          explain: 'Hearing the text helps you notice missing words and awkward sentences.',
        },
      ],
    },
  ],
};
