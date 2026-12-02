// Writing a short story: B2-C1. The learner builds ONE story (600-1,000 words): each lesson's Write task
// adds a piece (write.storyPiece), lesson 6 combines them into a draft and lesson 7 revises it.
// The pieces are collected on the "My story" page.
export default {
  id: 'short-story',
  title: 'Writing a short story: your first chapter',
  tagline: 'Build one short story, piece by piece, from character to final draft.',
  level: 'B2–C1',
  optional: true, // a creative track, shown apart from the core courses
  story: { minWords: 600, maxWords: 1000 },
  lessons: [
    // ── 1 ──
    {
      schemaVersion: 2,
      id: 'character',
      title: 'A character who wants something',
      minutes: 12,
      targetSkill: { id: 'story-character-goal', label: 'A character with a clear goal, an obstacle and a revealing detail' },
      goal: 'By the end you can create a main character with a clear goal, a real obstacle and one detail that shows who they are.',
      learn: {
        text:
          'Stories are driven by want. Before you think about plot, decide what your main character wants in this story: ' +
          'something concrete, like getting a job, winning back a friend or reaching home before dark. Then give them an obstacle: ' +
          'a person, a rule, a fear or a lack of time. Without an obstacle there is no tension, and without tension there is no story. ' +
          'Finally, choose one specific detail that shows personality without explaining it. "He was careful" tells us; ' +
          '"He folded his receipt into a perfect square before throwing it away" shows us, and lets the reader draw their own conclusion. ' +
          'A good sketch answers three questions: Who is this? What do they want? What stands in the way?',
        keyIdea: 'Want + obstacle = story. One sharp detail = character.',
      },
      model: {
        text:
          'Nadia Haddad, 27, works the night shift at a hospital pharmacy in Lyon. She wants to pass her final exam on Friday ' +
          'and become a fully qualified pharmacist. The problem is her younger brother, who has just moved into her small flat ' +
          'and plays music until three in the morning. Nadia has never told anyone she is struggling. ' +
          'She labels every shelf in her kitchen, even the one for tea.',
        annotations: [
          { quote: 'She wants to pass her final exam on Friday', note: 'The goal: concrete, with a deadline.' },
          { quote: 'her younger brother, who has just moved into her small flat', note: 'The obstacle is personal, so it creates real conflict.' },
          { quote: 'Nadia has never told anyone she is struggling.', note: 'A hidden fear the story can use later.' },
          { quote: 'She labels every shelf in her kitchen, even the one for tea.', note: 'The detail: it shows she needs control, without saying so.' },
        ],
      },
      together: [
        {
          kind: 'choose',
          question: 'Which is the strongest goal for a short story?',
          options: [
            { text: 'Tom wants to be happy.', correct: false, why: 'Too vague: we cannot see when he has succeeded.' },
            { text: "Tom wants to return his grandmother's ring before she notices it is missing.", correct: true, why: 'Concrete, with a deadline and something at stake.' },
            { text: 'Tom wants many different things in life.', correct: false, why: 'No single goal means no direction for the story.' },
          ],
        },
        {
          kind: 'choose',
          question: 'Maya wants to sing at the school concert. Which obstacle creates the most tension?',
          options: [
            { text: 'It is a sunny day.', correct: false, why: 'Nothing stands in her way.' },
            { text: 'Her best friend got the solo instead, and Maya promised to support her.', correct: true, why: 'A personal obstacle: her goal now conflicts with a promise.' },
            { text: 'The concert hall has a lot of chairs.', correct: false, why: 'A detail, not an obstacle.' },
          ],
        },
        {
          kind: 'choose',
          question: 'Which detail shows personality instead of telling it?',
          options: [
            { text: 'Leo is very generous.', correct: false, why: 'This tells us; the reader just has to believe it.' },
            { text: 'Leo always buys two coffees, in case someone at work forgot theirs.', correct: true, why: 'An action that lets the reader see his generosity.' },
            { text: 'Leo has brown hair and is tall.', correct: false, why: 'Appearance says nothing about who he is.' },
          ],
        },
      ],
      write: {
        prompt:
          'Create the main character of your short story. Write a 100-word character sketch: who they are, what they want ' +
          'in this story, what stands in the way, and one detail that shows their personality. This is the first piece of your story.',
        targetWords: 100,
        storyPiece: 'character',
        tips: ['Give the goal a deadline if you can.', 'Make the obstacle personal: a person or a promise is stronger than bad weather.'],
        usefulWords: ['wants to', 'the problem is', 'has never', 'even'],
        checklist: [
          'My character has a name, an age and a situation.',
          'Their goal is concrete, not vague like "to be happy".',
          'There is a clear obstacle that creates tension.',
          'One detail shows their personality without naming it.',
        ],
      },
      remember: [
        {
          question: 'What two things create tension in a story?',
          options: ['A goal and an obstacle', 'A name and an age', 'A title and a setting'],
          answer: 0,
          explain: 'Want + obstacle = story.',
        },
        {
          question: 'Which sentence shows personality instead of telling it?',
          options: ['She was very tidy.', "She straightened the pens on her colleague's desk while they were talking.", 'She was a tidy person who liked order.'],
          answer: 1,
          explain: 'An action lets the reader work out the trait for themselves.',
        },
        {
          question: 'Which goal works best for a short story?',
          options: ['To have a good life', "To get to her sister's wedding before the ceremony starts", 'To be a better person in general'],
          answer: 1,
          explain: 'A concrete goal with a deadline gives the story a clear direction.',
        },
      ],
    },

    // ── 2 ──
    {
      schemaVersion: 2,
      id: 'show-dont-tell',
      title: "Show, don't tell",
      minutes: 12,
      targetSkill: { id: 'show-dont-tell', label: 'Showing emotions and traits through actions and details' },
      teaches: ['telling-not-showing'],
      goal: 'By the end you can turn a telling sentence like "She was angry" into actions and details that let the reader feel it.',
      learn: {
        text:
          'Telling names a feeling: "She was angry." Showing gives the reader evidence and lets them reach the conclusion: ' +
          '"She dropped the keys on the table so hard that the cat ran out of the room." Showing is more vivid because the reader takes part. ' +
          'To show, ask what an angry, nervous or happy person does, says, notices or avoids. Use the body (hands, voice, breathing), ' +
          'actions (slamming, hesitating), objects (a cup of coffee nobody touched) and dialogue. ' +
          'You do not have to show everything: telling is fine for small, quick moments. Save showing for the moments that matter most.',
        keyIdea: "Don't name the feeling; give the reader the evidence.",
      },
      model: {
        text:
          'Telling: Marta was nervous before the interview.\n\n' +
          'Showing: Marta checked the address on her phone for the fourth time. Her coffee had gone cold in her hand, untouched. ' +
          'When the receptionist called her name, she stood up too quickly and her bag slid onto the floor.',
        annotations: [
          { quote: 'Marta was nervous before the interview.', note: 'Telling: the feeling is named, so the reader feels nothing.' },
          { quote: 'checked the address on her phone for the fourth time', note: 'A repeated action shows anxiety.' },
          { quote: 'Her coffee had gone cold in her hand, untouched.', note: 'An object detail: she is too nervous to drink.' },
          { quote: 'she stood up too quickly and her bag slid onto the floor', note: 'Body and action: we see the nerves, we are never told.' },
        ],
      },
      together: [
        {
          kind: 'choose',
          question: 'Telling: "He was tired." Which version shows it best?',
          options: [
            { text: 'He was very, very tired.', correct: false, why: 'Still telling, just louder.' },
            { text: 'He read the same line of the report three times, then rested his head on the desk.', correct: true, why: 'Actions the reader can see, and the conclusion is theirs.' },
            { text: 'He felt a lot of tiredness.', correct: false, why: 'The feeling is still named.' },
          ],
        },
        {
          kind: 'choose',
          question: 'Telling: "The room was messy." Which version shows it best?',
          options: [
            { text: 'Clothes covered the chair, and a plate of old pasta sat on top of the books.', correct: true, why: 'Specific objects paint the mess.' },
            { text: 'The room was really not tidy at all.', correct: false, why: 'Still telling.' },
            { text: 'It was a messy, untidy room.', correct: false, why: 'Two adjectives that say the same thing.' },
          ],
        },
        {
          kind: 'choose',
          question: 'Telling: "She was happy to see her brother." Which version shows it best?',
          options: [
            { text: 'She was so happy, the happiest she had ever been.', correct: false, why: 'Telling with more words.' },
            { text: 'She ran down the platform before the train had stopped, shouting his name.', correct: true, why: 'We see her joy in what she does.' },
            { text: 'Her happiness was very big that day.', correct: false, why: 'The feeling is named, not shown.' },
          ],
        },
      ],
      write: {
        prompt:
          'Write the opening of your story, about 120 words. Start with your character from lesson 1 in a moment that matters. ' +
          'Show at least one feeling through actions, details or speech, without naming it. This becomes the opening of your story.',
        targetWords: 120,
        storyPiece: 'opening',
        tips: ['Start in the middle of an action, not with background.', 'Underline any feeling word you wrote and try to replace it.'],
        usefulWords: ['for the third time', 'without looking up', 'her hands', 'too quickly'],
        checklist: [
          'My opening starts with my character doing something.',
          'I showed at least one feeling without naming it.',
          'I used a specific object or body detail.',
          'I kept telling only for small, quick moments.',
        ],
      },
      remember: [
        {
          question: 'What is the difference between telling and showing?',
          options: ['Telling names the feeling; showing gives evidence', 'Showing uses longer words', 'There is no difference'],
          answer: 0,
          explain: 'Showing lets the reader reach the conclusion themselves.',
        },
        {
          question: 'Which sentence shows anger?',
          options: ['He was furious.', 'He closed the laptop without saving and left the room.', 'He felt very angry.'],
          answer: 1,
          explain: 'An action the reader can picture.',
        },
        {
          question: 'When is telling acceptable?',
          options: ['Never', 'For small, quick moments', 'In every important scene'],
          answer: 1,
          explain: 'Save showing for the moments that matter most.',
        },
      ],
    },

    // ── 3 ──
    {
      schemaVersion: 2,
      id: 'setting',
      title: 'Setting with the senses',
      minutes: 12,
      targetSkill: { id: 'story-setting-senses', label: 'Creating place and mood with sight, sound and smell' },
      goal: 'By the end you can describe a place with sight, sound and smell so that it creates a mood for your story.',
      learn: {
        text:
          'A setting is not just a background; it creates mood. The same street can feel safe or threatening depending on the details you choose. ' +
          'Start with sight, but do not stop there. Sounds (a dripping tap, distant traffic) and smells (burnt toast, wet concrete) make a place feel real, ' +
          'because readers experience them almost physically. Choose details that fit the mood you want: for loneliness, an empty bus stop ' +
          'and the hum of a vending machine; for warmth, steam on the windows and laughter from the kitchen. ' +
          'Three or four precise details are better than a long list. Finally, connect the setting to your character: what do they notice, and why?',
        keyIdea: 'Choose a mood first, then pick sights, sounds and smells that create it.',
      },
      model: {
        text:
          'The launderette was empty except for Nadia. Under the flickering strip light, the machines turned slowly, like tired animals. ' +
          'Somewhere a dryer knocked against its own door every few seconds. The air smelled of cheap soap and warm dust, ' +
          'and outside the rain had turned the street into a black mirror.',
        annotations: [
          { quote: 'The launderette was empty except for Nadia.', note: 'Place and character in the first sentence.' },
          { quote: 'the machines turned slowly, like tired animals', note: 'Sight, with a comparison that sets a tired, lonely mood.' },
          { quote: 'a dryer knocked against its own door every few seconds', note: 'Sound: a small, repeated noise makes the silence louder.' },
          { quote: 'smelled of cheap soap and warm dust', note: 'Smell: precise nouns, not "smelled nice".' },
        ],
      },
      together: [
        {
          kind: 'choose',
          question: 'Which detail creates a tense, uneasy mood?',
          options: [
            { text: 'Sunlight danced on the calm lake.', correct: false, why: 'This is peaceful, not tense.' },
            { text: 'Somewhere upstairs, a floorboard creaked, then stopped.', correct: true, why: 'A sound that stops makes the reader wait for the next one.' },
            { text: 'The cafe smelled of fresh bread.', correct: false, why: 'This feels warm and safe.' },
          ],
        },
        {
          kind: 'choose',
          question: 'Which sentence uses a sense other than sight?',
          options: [
            { text: 'The walls were pale green.', correct: false, why: 'Sight only.' },
            { text: 'The kitchen smelled of onions and burnt rice.', correct: true, why: 'Smell, with precise nouns.' },
            { text: 'A tall lamp stood in the corner.', correct: false, why: 'Sight only.' },
          ],
        },
        {
          kind: 'order',
          instruction: 'Put these setting sentences in order, from a wide view to a close detail.',
          parts: [
            'The village sat at the bottom of a grey valley.',
            'Its only street was empty, the shops already closed.',
            'At the end of the street, one window was still lit.',
            'Behind it, someone was playing the same three notes on a piano.',
          ],
          explanation: "Moving from a wide view to a close detail guides the reader's eye, like a camera.",
        },
      ],
      write: {
        prompt:
          'Describe the main place of your story in about 120 words. Decide on a mood first. Use at least one sight, one sound and one smell, ' +
          'and show what your character notices. This becomes the setting of your story.',
        targetWords: 120,
        storyPiece: 'setting',
        tips: ['Write the mood in one word before you start, then delete it.', 'A comparison (like ..., as if ...) can carry the mood.'],
        usefulWords: ['smelled of', 'the hum of', 'somewhere', 'as if'],
        checklist: [
          'I chose a mood before writing.',
          'I used sight, sound and smell.',
          'My details are precise, not a long list.',
          'My character notices something in the place.',
        ],
      },
      remember: [
        {
          question: 'What should you decide before choosing setting details?',
          options: ['The mood', 'The word count', 'The title'],
          answer: 0,
          explain: 'The mood tells you which details to choose.',
        },
        {
          question: 'Why use sound and smell, not only sight?',
          options: ['They make a place feel physically real', 'They make the text longer', 'Readers prefer lists'],
          answer: 0,
          explain: 'Readers almost experience sounds and smells.',
        },
        {
          question: 'How many precise details are usually enough?',
          options: ['One', 'Three or four', 'At least ten'],
          answer: 1,
          explain: 'A few exact details are richer than a long list.',
        },
      ],
    },

    // ── 4 ──
    {
      schemaVersion: 2,
      id: 'dialogue',
      title: 'Dialogue that works',
      minutes: 14,
      targetSkill: { id: 'story-dialogue', label: 'Punctuating dialogue correctly and making speech reveal character' },
      teaches: ['dialogue-punctuation'],
      goal: 'By the end you can punctuate dialogue correctly in English and write lines that show who your characters are.',
      learn: {
        text:
          'English dialogue has clear rules. Put the spoken words inside quotation marks, and keep the punctuation that belongs to the speech ' +
          'inside them too. Before a speech tag like "she said", use a comma, not a full stop, and a lower-case letter for the tag. ' +
          'A question or exclamation keeps its own mark instead of the comma. Start a new line every time the speaker changes. ' +
          'Good dialogue also does a job: it shows character. A nervous person speaks in short, broken sentences; a confident one interrupts. ' +
          'People rarely say exactly what they mean, so let your characters avoid questions, answer with a question or change the subject.',
        keyIdea: 'Punctuation inside the quotes, new speaker = new line, and every line shows character.',
      },
      model: {
        text:
          '"Did you take my keys?" Nadia asked.\n' +
          '"What keys?" Karim did not look up from his phone.\n' +
          '"The ones that were on the table."\n' +
          '"Maybe the cat moved them," he said, and turned up the music.',
        annotations: [
          { quote: '"Did you take my keys?" Nadia asked.', note: 'The question mark stays inside the quotes and replaces the comma.' },
          { quote: '"What keys?"', note: 'New speaker, new line. Answering with a question suggests he is hiding something.' },
          { quote: '"Maybe the cat moved them," he said,', note: 'A comma inside the quotes before the tag, and "he" in lower case.' },
          { quote: 'and turned up the music', note: 'An action instead of an explanation shows how he feels.' },
        ],
      },
      together: [
        {
          kind: 'fix',
          instruction: 'Fix the punctuation.',
          sentence: '"I don\'t know" she said.',
          answers: ['"I don\'t know," she said.'],
          explanation: 'A comma goes inside the quotation marks before the speech tag.',
        },
        {
          kind: 'fix',
          instruction: 'Fix the punctuation.',
          sentence: '"Where were you last night"? he asked.',
          answers: ['"Where were you last night?" he asked.'],
          explanation: 'The question mark belongs to the speech, so it goes inside the quotation marks.',
        },
        {
          kind: 'fix',
          instruction: 'Fix the punctuation and the capital letter.',
          sentence: '"Close the door." She said.',
          answers: ['"Close the door," she said.'],
          explanation: 'Use a comma, not a full stop, before the tag, and "she" in lower case.',
        },
        {
          kind: 'choose',
          question: 'Which line best suggests that Leo is hiding something?',
          options: [
            { text: '"I was at home all evening, watching a film, a long one, very long," Leo said.', correct: true, why: 'Over-explaining is a classic sign of a lie.' },
            { text: '"I was at home," Leo said.', correct: false, why: 'This could be completely true.' },
            { text: '"I am hiding something," Leo said.', correct: false, why: 'People rarely say what they mean so directly.' },
          ],
        },
      ],
      write: {
        prompt:
          'Write a 10-line dialogue between your main character and the person who stands in their way. Punctuate it correctly, ' +
          'start a new line for each speaker, and let the way each person speaks show who they are. This becomes the dialogue in your story.',
        targetWords: 120,
        storyPiece: 'dialogue',
        tips: ['Let one character avoid a direct answer.', 'Use "said" most of the time and add actions between lines.'],
        usefulWords: ['said', 'asked', 'without looking up', 'changed the subject'],
        checklist: [
          'Every spoken line is inside quotation marks, with its punctuation inside.',
          'I started a new line for each new speaker.',
          'My speech tags use a comma and a lower-case letter.',
          'The two characters sound different.',
        ],
      },
      remember: [
        {
          question: 'Which is correct?',
          options: ['"Wait," she said.', '"Wait". She said.', '"Wait" she said.'],
          answer: 0,
          explain: 'A comma inside the quotes, then a lower-case tag.',
        },
        {
          question: 'When do you start a new line in dialogue?',
          options: ['Every time the speaker changes', 'After every three lines', 'Only at the end of the scene'],
          answer: 0,
          explain: 'New speaker, new line.',
        },
        {
          question: 'What can make dialogue reveal character?',
          options: ['How each person speaks and what they avoid saying', 'Using many different speech verbs', 'Long explanations'],
          answer: 0,
          explain: 'Speech style and what is left unsaid show who people are.',
        },
      ],
    },

    // ── 5 ──
    {
      schemaVersion: 2,
      id: 'story-shape',
      title: 'Story shape',
      minutes: 12,
      targetSkill: { id: 'story-shape', label: 'Shaping a story: beginning, problem, turning point, ending' },
      goal: 'By the end you can plan a whole short story in five lines: beginning, problem, problem grows, turning point and ending.',
      learn: {
        text:
          'Most short stories follow a simple shape. The beginning shows your character in their normal situation, wanting something. ' +
          'The problem makes the goal harder: the obstacle appears or grows. The turning point is the moment when something changes: ' +
          'a discovery, a decision or a surprise that the reader did not expect but believes. The ending shows the result: the character ' +
          'gets what they want, loses it, or realises they wanted something else. In a story of 600-1,000 words there is space for only ' +
          'one main problem and one turning point, so keep the cast small and the time short: one evening, one day, one journey.',
        keyIdea: 'Beginning, problem, turning point, ending: one of each.',
      },
      model: {
        text:
          "1. Beginning: Nadia studies late at night for Friday's pharmacy exam.\n" +
          '2. Problem: her brother Karim moves in and plays music until 3 a.m.\n' +
          '3. Problem grows: two nights before the exam, her keys and her notes disappear.\n' +
          '4. Turning point: at 4 a.m. she finds Karim at the launderette, copying her notes neatly by hand for her.\n' +
          '5. Ending: she passes, and leaves a spare key on the table for him.',
        annotations: [
          { quote: "Nadia studies late at night for Friday's pharmacy exam.", note: 'Beginning: the normal situation and the goal.' },
          { quote: 'her keys and her notes disappear', note: 'The problem grows, and the deadline gets closer.' },
          { quote: 'copying her notes neatly by hand for her', note: 'Turning point: a surprise the reader believes, because of the earlier details.' },
          { quote: 'leaves a spare key on the table for him', note: 'Ending: something has changed, and it echoes the keys.' },
        ],
      },
      together: [
        {
          kind: 'order',
          instruction: 'Put these events in story order.',
          parts: [
            "Sam runs his late father's bakery alone.",
            'A big supermarket opens across the street.',
            'Customers stop coming, and the rent is due.',
            'He finds his father\'s recipe book with a note: "Bake what you love."',
            'He turns the bakery into a small cafe for the neighbours.',
          ],
          explanation: 'Beginning, problem, problem grows, turning point, ending.',
        },
        {
          kind: 'choose',
          question: 'Which is the strongest turning point?',
          options: [
            { text: 'The next day was Tuesday.', correct: false, why: 'Nothing changes.' },
            { text: 'She discovers the anonymous letters were written by her own mother.', correct: true, why: 'A surprise that changes the direction of the story.' },
            { text: 'She goes to the shop and buys bread.', correct: false, why: 'An everyday action, not a turn.' },
          ],
        },
      ],
      write: {
        prompt:
          'Plan your whole story in five numbered lines: 1 beginning, 2 problem, 3 problem grows, 4 turning point, 5 ending. ' +
          'Use your character, opening, setting and dialogue from the earlier lessons. Then add two or three sentences explaining why ' +
          'your turning point will surprise the reader.',
        targetWords: 90,
        storyPiece: 'plan',
        tips: ['Keep the time short: one evening, one day, one journey.', 'Plant a small detail early that makes the turning point believable.'],
        checklist: [
          'My plan has five lines in the right order.',
          'There is only one main problem.',
          'The turning point changes the direction of the story.',
          'The ending shows what changed for my character.',
        ],
      },
      remember: [
        {
          question: 'What are the four parts of a simple story shape?',
          options: ['Beginning, problem, turning point, ending', 'Title, author, chapter, page', 'Character, setting, dialogue, title'],
          answer: 0,
          explain: 'One of each in a short story.',
        },
        {
          question: 'What makes a good turning point?',
          options: ['A surprise the reader did not expect but believes', 'A long description', 'A new main character'],
          answer: 0,
          explain: 'It changes the direction, and earlier details make it believable.',
        },
        {
          question: 'How many main problems fit in a 600-1,000 word story?',
          options: ['One', 'Three', 'As many as possible'],
          answer: 0,
          explain: 'Keep it to one main problem and one turning point.',
        },
      ],
    },

    // ── 6 ──
    {
      schemaVersion: 2,
      id: 'draft',
      title: 'Draft the story',
      minutes: 30,
      targetSkill: { id: 'story-drafting', label: 'Combining scenes into one complete draft that follows the plan' },
      goal: 'By the end you can combine your pieces into one complete draft of 600-1,000 words that follows your plan.',
      learn: {
        text:
          'Now you put the pieces together. The editor opens with your opening, setting, dialogue and character sketch, ' +
          'and your plan is shown above them. These pieces are raw material, not a finished story. The character sketch is notes: ' +
          'turn its details into action or cut them. Place the setting where the reader needs it, often just after the opening. ' +
          'Move the dialogue to the moment of the problem or the turning point. Then write the missing parts: how the problem grows, ' +
          'the turning point and the ending. Write fast and do not polish yet; a complete draft is more useful than a perfect first page.',
        keyIdea: 'Follow the plan, use the pieces as material, and finish the draft before you polish.',
      },
      model: {
        text:
          'From pieces to draft (an extract):\n\n' +
          'At 4 a.m. the launderette was empty except for one figure at the corner table. Nadia stopped in the doorway. ' +
          'It was Karim, bent over a pile of paper, copying something slowly by hand. ' +
          '"You weren\'t supposed to see this yet," he said, without looking up.',
        annotations: [
          { quote: 'At 4 a.m. the launderette was empty', note: 'The setting piece, reused at the moment that needs it.' },
          { quote: 'Nadia stopped in the doorway.', note: 'A short new sentence joins two pieces.' },
          { quote: 'copying something slowly by hand', note: 'The turning point from line 4 of the plan.' },
          { quote: '"You weren\'t supposed to see this yet," he said,', note: 'A line of dialogue moved to the key moment.' },
        ],
      },
      together: [
        {
          kind: 'order',
          instruction: 'Put the parts of this draft in a sensible order.',
          parts: [
            'Opening: Nadia checks her notes on the night bus.',
            'Setting: her small flat, music through the wall.',
            'Problem grows: her keys and notes disappear.',
            'Turning point: Karim at the launderette.',
            'Ending: a spare key on the table.',
          ],
          explanation: 'The draft follows the plan; the setting comes early, where the reader needs it.',
        },
        {
          kind: 'choose',
          question: 'Your sketch says "Nadia labels every shelf in her kitchen." How should this appear in the draft?',
          options: [
            { text: 'Copy the sentence from the sketch at the start of the story.', correct: false, why: 'Sketch sentences tell; the story should show.' },
            { text: 'Show it in a scene: she straightens the labels while she waits for Karim.', correct: true, why: 'The detail becomes action, inside the story.' },
            { text: 'Delete every detail from the sketch.', correct: false, why: 'The details are useful material; use the best ones.' },
          ],
        },
      ],
      write: {
        prompt:
          'Your pieces from lessons 1-4 are already in the editor, with your plan from lesson 5 at the top. Combine them into one ' +
          'complete draft of 600-1,000 words that follows your plan: move, cut and add what you need, write the missing parts, ' +
          'and delete the plan and the headings when you have used them.',
        targetWords: 800,
        storyPiece: 'draft',
        startFrom: 'pieces',
        tips: ['Write the missing parts first: problem grows, turning point, ending.', 'Do not polish yet; finish the draft.'],
        checklist: [
          'My draft follows the five lines of my plan.',
          'I turned the character sketch into action or cut it.',
          'The story has a turning point and an ending.',
          'The draft is between 600 and 1,000 words, with the plan and headings removed.',
        ],
      },
      remember: [
        {
          question: 'What are the earlier pieces in the draft?',
          options: ['Raw material you can move, cut and change', 'Finished parts you must keep', 'Notes for the teacher'],
          answer: 0,
          explain: 'Use them as material, not as a fixed text.',
        },
        {
          question: 'What should you do with a character-sketch sentence?',
          options: ['Turn it into action or cut it', 'Put it first', 'Repeat it at the end'],
          answer: 0,
          explain: 'Sketch sentences tell; the story should show.',
        },
        {
          question: 'Should you polish while drafting?',
          options: ['No, finish the draft first', 'Yes, every sentence', 'Only the first page'],
          answer: 0,
          explain: 'A complete draft is more useful than a perfect first page.',
        },
      ],
    },

    // ── 7 ──
    {
      schemaVersion: 2,
      id: 'revise',
      title: 'Revise like a writer',
      minutes: 25,
      targetSkill: { id: 'story-revision', label: 'Revising a story: clear goal, showing, dialogue punctuation and consistent tense' },
      teaches: ['tense-shift'],
      goal: 'By the end you can revise your story with a writer\'s checklist and improve it before you ask for feedback.',
      learn: {
        text:
          'Revising means seeing your story again. Read the whole draft once without changing anything, then work through four questions. ' +
          "Is the character's goal clear on the first page? If not, add one line that shows what they want. " +
          'Is there at least one important scene that shows instead of tells? Replace one "she was angry" with action or detail. ' +
          'Is the dialogue punctuated correctly, with a new line for each speaker? Is the past tense consistent? Stories in English ' +
          'usually use the past simple, so check that you do not slip into the present by accident. Fix big things first, then small things, ' +
          'and read the final version aloud.',
        keyIdea: 'Goal, showing, dialogue, tense: big things first, then small things.',
      },
      model: {
        text:
          'Before: Nadia was very worried. She walks into the launderette and she sees Karim. "What are you doing here"? she asked.\n\n' +
          'After: Nadia pushed the launderette door so hard that the bell rang twice. Karim was at the corner table. ' +
          '"What are you doing here?" she asked.',
        annotations: [
          { quote: 'Nadia was very worried.', note: 'Telling: replaced by an action in the revision.' },
          { quote: 'She walks into the launderette', note: 'A slip into the present tense; the story is in the past.' },
          { quote: '"What are you doing here"? she asked.', note: 'The question mark must go inside the quotation marks.' },
          { quote: 'pushed the launderette door so hard that the bell rang twice', note: 'Showing: we feel her worry without the word.' },
        ],
      },
      together: [
        {
          kind: 'fix',
          instruction: 'Make the tense consistent (past simple).',
          sentence: 'She opened the door and sees a letter on the floor.',
          answers: ['She opened the door and saw a letter on the floor.'],
          explanation: '"sees" slips into the present; the story is told in the past simple.',
        },
        {
          kind: 'fix',
          instruction: 'Fix the dialogue punctuation.',
          sentence: '"Wait!", he shouted.',
          answers: ['"Wait!" he shouted.'],
          explanation: 'The exclamation mark replaces the comma; never use both.',
        },
        {
          kind: 'choose',
          question: 'Which revision check should come first?',
          options: [
            { text: "Is the character's goal clear?", correct: true, why: 'Big things first: the goal shapes the whole story.' },
            { text: 'Is every comma correct?', correct: false, why: 'Small things come last.' },
            { text: 'Can I use more advanced words?', correct: false, why: 'Not on the checklist, and rarely the main problem.' },
          ],
        },
      ],
      write: {
        prompt:
          'Your draft from lesson 6 is in the editor. Revise it with the four checks below: make the goal clear, make one important ' +
          'scene show instead of tell, fix the dialogue punctuation and keep the past tense consistent. Then ask for feedback.',
        targetWords: 800,
        storyPiece: 'final',
        startFrom: 'draft',
        tips: ['Read the whole draft once before you change anything.', 'Read the final version aloud.'],
        checklist: [
          "My character's goal is clear on the first page.",
          'At least one important scene shows instead of tells.',
          'All dialogue is punctuated correctly, with a new line for each speaker.',
          'The past tense is consistent all the way through.',
        ],
      },
      remember: [
        {
          question: 'What should you do before changing anything in a draft?',
          options: ['Read the whole draft once', 'Fix all the commas', 'Count the words'],
          answer: 0,
          explain: 'See the whole story first, then revise.',
        },
        {
          question: 'Which tense do English stories usually use?',
          options: ['Past simple', 'Present continuous', 'Future'],
          answer: 0,
          explain: 'And it should stay consistent.',
        },
        {
          question: 'In what order should you revise?',
          options: ['Big things first, then small things', 'Small things first', 'It does not matter'],
          answer: 0,
          explain: 'No point polishing a sentence you will later cut.',
        },
      ],
    },
  ],
};
