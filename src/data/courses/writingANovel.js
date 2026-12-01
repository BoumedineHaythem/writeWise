// Archived: replaced by "Writing a short story: your first chapter" (shortStory.js). Kept so learners' progress
// and spaced reviews still work; shown only under "Archived courses".
export default {
  id: 'writing-a-novel',
  title: 'Writing a novel',
  tagline: 'From first idea to a revised first chapter.',
  level: 'Advanced',
  archived: true,
  lessons: [
    {
      schemaVersion: 2,
      id: 'premise',
      title: 'Find your premise',
      minutes: 12,
      targetSkill: { id: 'premise', label: 'A one-sentence premise with a want and an obstacle' },
      goal: 'By the end you can write a one-sentence premise that names a character, what they want and what stands in the way.',
      learn: {
        text:
          'A premise is the whole book in one sentence. A useful pattern is: a character wants something, but something stands in the way. "A shy baker wants to win the town competition, but her rival is her own sister." The premise is not the plot; it is the engine that drives it. Choose an idea you can live with for months, because a novel takes time. Test your premise by telling it to a friend in ten seconds: if they ask "and then what?", it works. Write it on a card and keep it where you can see it.',
        keyIdea: 'A strong premise makes every later decision easier.',
      },
      model: {
        text:
          'A retired lighthouse keeper wants to find out who has been leaving letters at his door every night, but the only person awake at that hour is the daughter who stopped speaking to him ten years ago.',
        annotations: [
          { quote: 'A retired lighthouse keeper', note: 'The character: specific enough to picture.' },
          { quote: 'wants to find out who has been leaving letters', note: 'The want: a clear goal that can drive many chapters.' },
          { quote: 'but the only person awake at that hour is the daughter who stopped speaking to him', note: 'The obstacle is personal, which creates emotional conflict.' },
        ],
      },
      together: {
        kind: 'choose',
        question: 'Which is the strongest premise?',
        options: [
          { text: 'A story about a city and the people in it.', correct: false, why: 'No character, no want, no obstacle.' },
          { text: 'A young nurse wants to save the village hospital, but the man buying the land is the father she never met.', correct: true, why: 'Character, want and a personal obstacle in one sentence.' },
          { text: 'There is a girl and she is sad and then lots of things happen to her.', correct: false, why: 'Vague: we do not know what she wants or what stops her.' },
        ],
      },
      write: {
        prompt: 'Write three different one-sentence premises using the pattern "a character wants X, but Y stands in the way". Then choose one and write a short paragraph explaining why it could fill a whole book.',
        targetWords: 150,
        tips: ['Make each premise very different from the others.', 'The most personal obstacle is often the strongest.'],
        usefulWords: ['wants to', 'but', 'stands in the way', 'the only'],
        checklist: [
          'I wrote three premises, each in one sentence.',
          'Each premise names a character, a want and an obstacle.',
          'I chose one and explained why it could last a whole book.',
          'My chosen premise could be told in ten seconds.',
        ],
      },
      remember: [
        {
          question: 'What three things does a strong premise contain?',
          options: ['A character, a want and an obstacle', 'A title, a cover and a price', 'A beginning, a middle and an end'],
          answer: 0,
          explain: 'A character wants X, but Y stands in the way.',
        },
        {
          question: 'How can you test a premise?',
          options: ['Tell it to a friend in ten seconds', 'Count its words', 'Translate it'],
          answer: 0,
          explain: 'If they ask "and then what?", the premise works.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'characters',
      title: 'Build characters and conflict',
      minutes: 15,
      targetSkill: { id: 'character-conflict', label: 'Characters with a want, a need and a fear that create conflict' },
      goal: 'By the end you can build a main character with a want, a need and a fear, and an opponent who believes they are right.',
      learn: {
        text:
          'Readers follow people, not plots. Give your main character three things. A want: what they are chasing on the surface. A need: what they truly need to learn or change, which is often different. A fear: what they avoid at all costs. Conflict appears when the want and the need pull in different directions. Make the opponent believable: they think they are right. Add two supporting characters who push the hero in different directions. Then list what your hero would never do, and find a reason in the story to make them do it.',
        keyIdea: 'Conflict comes from characters who want different things.',
      },
      model: {
        text:
          'Name: Elena Ruiz, 34, chef.\nWant: to win back her restaurant from her business partner.\nNeed: to stop trying to control everything alone.\nFear: being seen to fail in front of her family.\nOpponent: Marco, who truly believes he saved the restaurant from her bad decisions.',
        annotations: [
          { quote: 'Want: to win back her restaurant', note: 'The surface goal that drives the plot.' },
          { quote: 'Need: to stop trying to control everything alone.', note: 'The inner change, which conflicts with her want.' },
          { quote: 'Fear: being seen to fail in front of her family.', note: 'The fear gives the story high personal stakes.' },
          { quote: 'who truly believes he saved the restaurant', note: 'The opponent thinks he is right, so he is believable.' },
        ],
      },
      together: {
        kind: 'choose',
        question: 'Which opponent is most believable?',
        options: [
          { text: 'A man who is evil because he likes being evil.', correct: false, why: 'No reason. Readers do not believe in pure evil without motive.' },
          { text: 'A mayor who closes the youth centre because she sincerely believes the money will save the town hospital.', correct: true, why: 'She has a good reason, so the conflict feels real and hard.' },
          { text: 'A shadow that nobody can see.', correct: false, why: 'No want or reason; hard to build conflict around.' },
        ],
      },
      write: {
        prompt: 'Fill in a character card for your main character (want, need, fear, secret, habit), then write a short scene where the want and the need pull in different directions.',
        targetWords: 180,
        tips: ['Make the want and the need different.', 'Show the habit in the scene without naming it.'],
        usefulWords: ['wanted', 'refused', 'pretended', 'admitted'],
        checklist: [
          'My character has a want, a need and a fear.',
          'The want and the need pull in different directions.',
          'Any opponent believes they are right.',
          'The scene shows conflict through what the characters do.',
        ],
      },
      remember: [
        {
          question: 'What is the difference between a character\'s want and need?',
          options: ['The want is the surface goal; the need is the inner change', 'They are the same thing', 'The need is their job'],
          answer: 0,
          explain: 'Conflict appears when they pull in different directions.',
        },
        {
          question: 'What makes an opponent believable?',
          options: ['They believe they are right', 'They are evil for no reason', 'They never speak'],
          answer: 0,
          explain: 'An opponent with good reasons creates real conflict.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'plot',
      title: 'Plan the plot in three acts',
      minutes: 15,
      targetSkill: { id: 'three-act-structure', label: 'Organising a plot into three acts with a turning point' },
      goal: 'By the end you can outline a story in three acts, with a disturbing event, a midpoint turn and a final choice.',
      learn: {
        text:
          'A long project needs a simple map. The three-act structure is one of the oldest. Act one shows the normal world and the event that disturbs it. Act two raises the difficulty: things get harder, and a turning point in the middle changes the direction of the story. Act three brings the final choice, its result and a new normal that is different from the start. Write one line for each chapter or main event. Your plan will change as you write, and that is fine. A plan is a map, not a cage.',
        keyIdea: 'A plan is a map, not a cage.',
      },
      model: {
        text:
          'Act 1: Tom runs a quiet bookshop. A letter says the building will be sold in three months.\nAct 2: He tries to raise money and fails. Midpoint: he finds the buyer is his old school friend. Old secrets come out.\nAct 3: Tom chooses to give up the shop to save the friendship. The new normal: he sells books from a market stall with his friend.',
        annotations: [
          { quote: 'A letter says the building will be sold in three months.', note: 'The event that disturbs the normal world in act one.' },
          { quote: 'Midpoint: he finds the buyer is his old school friend.', note: 'The turning point changes the direction of act two.' },
          { quote: 'Tom chooses to give up the shop to save the friendship.', note: 'The final choice in act three.' },
          { quote: 'The new normal:', note: 'The ending is different from the beginning.' },
        ],
      },
      together: {
        kind: 'order',
        instruction: 'Put these plot events in three-act order.',
        parts: [
          'Mia lives a quiet life as a village teacher.',
          'A storm destroys the school.',
          'She tries to raise money but the council refuses.',
          'Midpoint: she discovers the council plans to sell the land.',
          'She chooses to fight the council in public.',
          'The village builds a new school together.',
        ],
        explanation: 'Normal world, disturbing event, rising difficulty, midpoint turn, final choice, new normal.',
      },
      write: {
        prompt: 'Write a nine-line outline for your novel: three lines for each act. Then write a short paragraph describing the midpoint turn in more detail.',
        targetWords: 160,
        tips: ['Label each line with its act.', 'Make sure the ending is different from the beginning.'],
        checklist: [
          'Act one shows the normal world and the event that disturbs it.',
          'Act two has a turning point in the middle.',
          'Act three has a final choice and a new normal.',
          'Each act has three lines.',
        ],
      },
      remember: [
        {
          question: 'What happens in act one?',
          options: ['The normal world is shown and then disturbed', 'The final choice', 'The new normal'],
          answer: 0,
          explain: 'Act one sets up the world and the problem.',
        },
        {
          question: 'What is a midpoint turn?',
          options: ['A change of direction in the middle of act two', 'The last sentence', 'A chapter title'],
          answer: 0,
          explain: 'It keeps the long middle of the story moving.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'chapter',
      title: 'Write the first chapter',
      minutes: 20,
      targetSkill: { id: 'opening-hook', label: 'An opening that starts close to the trouble' },
      goal: 'By the end you can open a first chapter with a character in action and a hint of the problem on the first page.',
      learn: {
        text:
          'The first chapter has one main job: make the reader want the second. Start close to the trouble. Open with a character who is already doing something, not with the weather or a long history. Hint at the problem within the first page, so the reader feels something is about to go wrong. Introduce only the characters we need right now; the others can wait. Background can be added in small pieces later. To keep going after chapter one, set a daily word goal you can actually keep, such as 300 words.',
        keyIdea: 'Begin where things start to go wrong.',
      },
      model: {
        text:
          'Elena was halfway through filleting the sea bass when Marco walked into the kitchen holding a set of keys she had never seen before. "We need to talk," he said, and put them on the counter between them.',
        annotations: [
          { quote: 'Elena was halfway through filleting the sea bass', note: 'The character is already doing something in the first line.' },
          { quote: 'a set of keys she had never seen before', note: 'A hint of the problem on the first page.' },
          { quote: '"We need to talk,"', note: 'Only two characters so far: the ones this moment needs.' },
        ],
      },
      together: {
        kind: 'choose',
        question: 'Which first line starts closest to the trouble?',
        options: [
          { text: 'The town of Millbrook was founded in 1820 by a group of farmers.', correct: false, why: 'History, no character, no problem.' },
          { text: 'It was a sunny day and the birds were singing.', correct: false, why: 'Weather with nothing happening.' },
          { text: 'The phone rang at 3 a.m., and Sam knew before he answered that his brother had done it again.', correct: true, why: 'A character, an action and a hint of trouble in one line.' },
        ],
      },
      write: {
        prompt: 'Write the opening of chapter one of your novel. Start with a character in action and hint at the problem before the end.',
        targetWords: 300,
        tips: ['Cut any first paragraph that is only background.', 'Introduce no more than two or three characters.'],
        checklist: [
          'My first line shows a character doing something.',
          'I hint at the problem early.',
          'I introduce only the characters this moment needs.',
          'Background is kept to a minimum.',
        ],
      },
      remember: [
        {
          question: 'Where should a first chapter begin?',
          options: ['Where things start to go wrong', 'With the history of the town', 'With the weather'],
          answer: 0,
          explain: 'Start close to the trouble.',
        },
        {
          question: 'How many characters should the opening introduce?',
          options: ['Only the ones needed right now', 'Every character in the book', 'None'],
          answer: 0,
          explain: 'Others can be introduced later.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'revise-book',
      title: 'Revise the whole book',
      minutes: 15,
      targetSkill: { id: 'big-picture-revision', label: 'Revising from the big picture down to sentences' },
      goal: 'By the end you can plan a revision in three reads: story, then scenes, then sentences.',
      learn: {
        text:
          'Revising a book means zooming out before zooming in. First, let the draft rest for at least a week, so you can read it with fresh eyes. The first read is for the story: is the pace right, are there gaps, is anything confusing? The second read is for scenes: does each scene change something, or could it be cut? Only the last read is for sentences: repeated words, clichés and grammar. Fixing big problems first saves time, because there is no point polishing a scene you will later remove. Keep notes as you read.',
        keyIdea: 'Big problems first, small problems last.',
      },
      model: {
        text:
          'Revision notes, chapter 4\nStory: the midpoint arrives too late; move the keys discovery to chapter 3.\nScene: the market scene changes nothing; cut it or give Elena a decision there.\nSentence: "suddenly" appears six times; "her heart was racing" is a cliche.',
        annotations: [
          { quote: 'Story: the midpoint arrives too late', note: 'Read 1 looks at pace and structure across the book.' },
          { quote: 'the market scene changes nothing; cut it or give Elena a decision there', note: 'Read 2 checks that each scene changes something.' },
          { quote: '"suddenly" appears six times', note: 'Read 3, the last one, deals with repeated words and clichés.' },
        ],
      },
      together: {
        kind: 'order',
        instruction: 'Put the revision steps in the right order.',
        parts: [
          'Let the draft rest for a week.',
          'Read for story: pace, gaps and confusion.',
          'Read for scenes: does each one change something?',
          'Read for sentences: repeated words, clichés, grammar.',
        ],
        explanation: 'Rest first, then work from the biggest problems to the smallest.',
      },
      write: {
        prompt: 'Take a draft you have written (a chapter or a scene). Write revision notes with one story problem, one scene problem and one sentence problem, then rewrite one short part to fix them.',
        targetWords: 200,
        tips: ['Label your notes: story, scene, sentence.', 'Fix the story problem first in your rewrite.'],
        checklist: [
          'I wrote one note each for story, scene and sentence.',
          'I fixed the biggest problem first.',
          'Each scene in my rewrite changes something.',
          'I checked for repeated words and clichés last.',
        ],
      },
      remember: [
        {
          question: 'What should the first revision read look at?',
          options: ['The story: pace, gaps and confusion', 'Commas', 'Font size'],
          answer: 0,
          explain: 'Big problems first, small problems last.',
        },
        {
          question: 'Why let a draft rest before revising?',
          options: ['To read it with fresh eyes', 'To forget the story', 'Because it is required'],
          answer: 0,
          explain: 'Distance helps you see problems you missed.',
        },
      ],
    },
  ],
};
