export default {
  id: 'writing-scenarios',
  title: 'Writing scenes and scenarios',
  tagline: 'Short scenes with a place, a goal and a change.',
  level: 'Intermediate',
  lessons: [
    {
      schemaVersion: 2,
      id: 'setting',
      title: 'Set the scene',
      minutes: 10,
      targetSkill: { id: 'sensory-setting', label: 'Setting a scene with specific, sensory details' },
      goal: 'By the end you can open a scene with a clear place and time and a few specific details from more than one sense.',
      learn: {
        text:
          'Readers need to know where and when a scene happens, but they do not need a long introduction. Open with the place and the time in one or two sentences. Then choose a few exact details instead of many vague ones. Specific nouns help: "a cracked blue mug" paints a picture, "a thing on the table" does not. Use more than one sense: what can the character see, hear and smell? Two or three strong details are enough. After that, start the action quickly. A setting is a stage for something to happen, not a list of furniture.',
        keyIdea: 'A few exact details feel richer than many vague ones.',
      },
      model: {
        text:
          'It was six in the morning and the bakery was still dark. The ovens ticked as they warmed up, and the whole room smelled of yeast and burnt sugar. Mira switched on the radio, tied her apron and pulled the first tray towards her.',
        annotations: [
          { quote: 'It was six in the morning and the bakery was still dark.', note: 'Place and time in the very first sentence.' },
          { quote: 'The ovens ticked', note: 'A sound: hearing makes the room feel real.' },
          { quote: 'smelled of yeast and burnt sugar', note: 'A smell, with exact nouns instead of "smelled nice".' },
          { quote: 'pulled the first tray towards her', note: 'Action starts by the third sentence.' },
        ],
      },
      together: {
        kind: 'choose',
        question: 'Which sentence sets a scene best?',
        options: [
          { text: 'The room was nice and had lots of things in it.', correct: false, why: '"Nice" and "things" are vague. The reader sees nothing.' },
          { text: 'Rain tapped on the window of the empty classroom, and the radiator smelled of hot dust.', correct: true, why: 'A place, a sound and a smell, all with exact words.' },
          { text: 'It was a place where things happened on a day.', correct: false, why: 'No specific place, time or detail.' },
        ],
      },
      write: {
        prompt: 'Describe a kitchen at 6 a.m. in five or six sentences. Use at least three senses, then let one small action begin.',
        targetWords: 90,
        tips: ['Name the place and time in your first sentence.', 'Pick specific nouns: "a dented kettle", not "a thing".'],
        usefulWords: ['smelled of', 'the hum of', 'the light from', 'cold tiles'],
        checklist: [
          'My first sentence gives the place and the time.',
          'I used at least three senses.',
          'My details use specific nouns, not vague words like "things".',
          'An action begins before the end.',
        ],
      },
      remember: [
        {
          question: 'Which detail is more specific?',
          options: ['some food', 'a bowl of cold tomato soup', 'nice things'],
          answer: 1,
          explain: 'Exact nouns and adjectives help the reader see the scene.',
        },
        {
          question: 'How long should a setting description be before action starts?',
          options: ['Short: a few strong details', 'At least two pages', 'It should never stop'],
          answer: 0,
          explain: 'A setting is a stage; action should begin quickly.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'goal',
      title: 'Give characters a goal',
      minutes: 10,
      targetSkill: { id: 'goal-and-obstacle', label: 'Driving a scene with a character goal and an obstacle' },
      teaches: ['telling-not-showing'],
      goal: 'By the end you can give a character a clear goal and an obstacle, and show their feelings through actions.',
      learn: {
        text:
          'A scene moves forward when someone wants something. Decide what your character wants in this scene; keep it small and clear, like catching a bus or returning a book. Then add an obstacle: another person, a rule, bad weather or not enough time. The struggle between the goal and the obstacle creates tension. Show the character\'s feelings through what they do instead of naming the feeling. "She was nervous" tells us. "She folded the note twice and put it back in her pocket" shows us, and lets the reader feel it.',
        keyIdea: 'Want plus obstacle equals story.',
      },
      model: {
        text:
          'Leo had four minutes to get the wallet back to the old man before the bus left. But the station gates had closed behind him. He pressed his ticket to the reader again and again, watching the red light blink. Through the glass he could see the man\'s grey coat moving towards the bus.',
        annotations: [
          { quote: 'Leo had four minutes to get the wallet back', note: 'The goal: small, clear, with a time limit.' },
          { quote: 'the station gates had closed behind him', note: 'The obstacle that stands in the way.' },
          { quote: 'He pressed his ticket to the reader again and again', note: 'Panic is shown through action, not named.' },
        ],
      },
      together: {
        kind: 'fix',
        instruction: 'Rewrite this sentence so it shows the feeling through an action instead of naming it. Use: "She bit her lip and checked her phone again."',
        sentence: 'She was very worried.',
        answers: ['She bit her lip and checked her phone again.'],
        explanation: 'Actions like biting a lip let the reader feel the worry without the label.',
      },
      write: {
        prompt: 'Write a scene where someone must return a lost wallet but is running late for something important.',
        targetWords: 150,
        tips: ['Say what the character wants in the first few lines.', 'Show at least one feeling through an action.'],
        usefulWords: ['had to', 'before', 'but', 'glanced at'],
        checklist: [
          'My character wants something clear in this scene.',
          'There is an obstacle that makes it hard.',
          'I showed at least one feeling through an action instead of naming it.',
          'The goal stays small and specific.',
        ],
      },
      remember: [
        {
          question: 'What two things make a scene move?',
          options: ['A goal and an obstacle', 'Long descriptions and adjectives', 'A title and a date'],
          answer: 0,
          explain: 'Want plus obstacle equals story.',
        },
        {
          question: 'Which sentence shows a feeling instead of telling it?',
          options: ['He was angry.', 'He slammed the drawer shut.', 'He felt a lot of emotions.'],
          answer: 1,
          explain: 'An action lets the reader see the feeling.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'dialogue',
      title: 'Dialogue that sounds real',
      minutes: 12,
      targetSkill: { id: 'natural-dialogue', label: 'Writing natural, correctly punctuated dialogue' },
      teaches: ['dialogue-punctuation'],
      goal: 'By the end you can write short, natural dialogue with correct punctuation and a new line for each speaker.',
      learn: {
        text:
          'Real people speak in short, uneven lines. They interrupt, avoid questions and leave sentences unfinished. Read each line aloud and cut anything nobody would really say. Use "said" most of the time; it is almost invisible, so the words themselves carry the emotion. Start a new paragraph every time the speaker changes. Put the spoken words inside quotation marks, with the comma or question mark inside too: "Are you coming?" she asked. Every line of dialogue should want something, even if the character never says it directly.',
        keyIdea: 'Dialogue is action. Every line should want something.',
      },
      model: {
        text:
          '"Did you take my keys?" Sara asked.\n"What keys?"\n"The ones that were on the table five minutes ago."\nTom looked at the window. "Maybe the cat moved them," he said.',
        annotations: [
          { quote: '"Did you take my keys?" Sara asked.', note: 'The question mark stays inside the quotation marks.' },
          { quote: '"What keys?"', note: 'A short reply that avoids the question: Tom is hiding something.' },
          { quote: 'Tom looked at the window.', note: 'An action instead of a long tag shows who speaks and how he feels.' },
          { quote: 'he said', note: 'Plain "said" lets the words carry the emotion.' },
        ],
      },
      together: {
        kind: 'fix',
        instruction: 'Fix the punctuation of this line of dialogue.',
        sentence: '"Where are you going" she asked.',
        answers: ['"Where are you going?" she asked.'],
        explanation: 'A question mark is needed, and it goes inside the closing quotation mark.',
      },
      write: {
        prompt: 'Write a ten-line conversation between two people where one of them is hiding something. Show it through what they say and do not say.',
        targetWords: 130,
        tips: ['New speaker, new line.', 'Let one character avoid a direct answer.'],
        usefulWords: ['said', 'asked', 'paused', 'looked away'],
        checklist: [
          'I started a new line every time the speaker changed.',
          'Punctuation is inside the quotation marks.',
          'I used "said" or actions, not lots of fancy speech verbs.',
          'Each line wants something; nobody explains everything.',
        ],
      },
      remember: [
        {
          question: 'Where does the question mark go in dialogue?',
          options: ['Inside the quotation marks', 'After "she asked"', 'Nowhere'],
          answer: 0,
          explain: '"Are you coming?" she asked.',
        },
        {
          question: 'When should you start a new line in dialogue?',
          options: ['Every time the speaker changes', 'Every three sentences', 'Only at the end'],
          answer: 0,
          explain: 'New speaker, new line.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'ending',
      title: 'End the scene with a change',
      minutes: 8,
      targetSkill: { id: 'scene-change', label: 'Ending a scene with a clear change' },
      goal: 'By the end you can end a scene right after a key change that connects to the character\'s goal.',
      learn: {
        text:
          'Every scene should leave things different from how they started. Ask yourself: what changed? It might be a choice, a discovered secret, a new feeling or a new plan. The change should connect to the goal the character had at the start: they got it, lost it, or found out something that changes it. Stop the scene a little early, right after the key moment, rather than explaining what it means. A small open question at the end makes the reader want the next scene. If nothing changes, the scene can probably be cut.',
        keyIdea: 'If nothing changes, the scene can probably be cut.',
      },
      model: {
        text:
          '...The bus doors closed. Leo stood on the pavement with the wallet still in his hand. Then he opened it and saw his own name written on a folded photograph inside.',
        annotations: [
          { quote: 'The bus doors closed.', note: 'The goal fails: he did not reach the bus in time.' },
          { quote: 'saw his own name written on a folded photograph inside', note: 'The change: a discovery that turns the story in a new direction.' },
          { quote: 'inside.', note: 'The scene stops right after the key moment, leaving a question.' },
        ],
      },
      together: {
        kind: 'choose',
        question: 'Which is the strongest last line for a scene where Ana is waiting for exam results?',
        options: [
          { text: 'Then she went home and had dinner and watched TV.', correct: false, why: 'Nothing changes; the scene just fades out.' },
          { text: 'She read her name, then read it again, and put the letter face down on the table.', correct: true, why: 'A key moment with a change, and it stops before explaining.' },
          { text: 'It was a normal day like every other day.', correct: false, why: 'This tells us nothing changed.' },
        ],
      },
      write: {
        prompt: 'Take a scene you have written before, or write a new short scene, and give it an ending that shows a clear change. Stop right after the key moment.',
        targetWords: 120,
        tips: ['Decide what changes before you write the last lines.', 'Do not explain the change. Show it and stop.'],
        checklist: [
          'Something is different at the end: a choice, a secret, a feeling or a plan.',
          'The change connects to the goal from the start of the scene.',
          'I stopped right after the key moment.',
          'The ending leaves a small question for the reader.',
        ],
      },
      remember: [
        {
          question: 'What should be true at the end of every scene?',
          options: ['Something has changed', 'Every question is answered', 'The weather is described'],
          answer: 0,
          explain: 'If nothing changes, the scene can probably be cut.',
        },
        {
          question: 'Where should a scene stop?',
          options: ['Right after the key moment', 'After explaining everything', 'At the end of the day'],
          answer: 0,
          explain: 'Stopping early keeps the energy and leaves a question.',
        },
      ],
    },
  ],
};
