export default {
  id: 'opinion-paragraph',
  title: 'Writing an opinion paragraph',
  tagline: 'Say what you think, and show why.',
  level: 'Intermediate',
  lessons: [
    {
      schemaVersion: 2,
      id: 'topic-sentence',
      title: 'Start with your opinion',
      minutes: 8,
      targetSkill: { id: 'opinion-topic-sentence', label: 'A clear opinion in the topic sentence' },
      teaches: ['missing-topic-sentence'],
      goal: 'By the end you can write a first sentence that states your opinion clearly and directly.',
      learn: {
        text:
          'In an opinion paragraph, the first sentence is the topic sentence. It answers the question directly, so a reader who stops after one sentence still knows what you think. Use clear phrases such as "In my opinion,", "I believe that" or "I strongly agree that". Keep it to one idea; your reasons come in the next sentences. Avoid weak, unsure starts like "I think maybe it could be good sometimes". If you are not sure, decide before you write. A confident first sentence gives the whole paragraph a direction.',
        keyIdea: 'If a reader stops after one sentence, they should still know your opinion.',
      },
      model: {
        text:
          'Question: Should homework be banned in primary schools?\n\nIn my opinion, primary schools should stop giving homework. Young children already spend six hours a day learning, and they need time to play, rest and be with their families.',
        annotations: [
          { quote: 'In my opinion,', note: 'A clear phrase that signals an opinion.' },
          { quote: 'primary schools should stop giving homework', note: 'It answers the question directly, with one idea.' },
          { quote: 'Young children already spend six hours a day learning', note: 'The reasons start in the next sentence, not in the topic sentence.' },
        ],
      },
      together: {
        kind: 'choose',
        question: 'Question: "Should students wear school uniforms?" Which is the best topic sentence?',
        options: [
          { text: 'I think maybe uniforms could be good or bad, it depends.', correct: false, why: 'Too unsure. The reader does not know your opinion.' },
          { text: 'I believe that students should wear school uniforms.', correct: true, why: 'Direct, one idea, and it answers the question.' },
          { text: 'Uniforms are clothes that students wear, and they are often blue, and some schools have them.', correct: false, why: 'This describes uniforms but gives no opinion.' },
        ],
      },
      write: {
        prompt: 'Question: "Should mobile phones be allowed in classrooms?" Write an opinion paragraph. Focus on making your first sentence a clear, direct opinion.',
        targetWords: 100,
        tips: ['Decide your answer before you start.', 'Keep the reasons for the sentences after the first one.'],
        usefulWords: ['In my opinion', 'I believe that', 'should', 'should not'],
        checklist: [
          'My first sentence answers the question directly.',
          'I used a clear opinion phrase.',
          'My first sentence has one idea only.',
          'I avoided unsure words like "maybe" in the first sentence.',
        ],
      },
      remember: [
        {
          question: 'What is the job of the first sentence in an opinion paragraph?',
          options: ['To state your opinion clearly', 'To give an example', 'To tell a story'],
          answer: 0,
          explain: 'A reader who stops after one sentence should still know your opinion.',
        },
        {
          question: 'Which start is strongest?',
          options: ['I think maybe...', 'I strongly agree that...', 'Some things are...'],
          answer: 1,
          explain: 'Confident phrases give the paragraph a clear direction.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'reasons',
      title: 'Give reasons with examples',
      minutes: 12,
      targetSkill: { id: 'reason-plus-example', label: 'Supporting each reason with an example' },
      teaches: ['no-reasons-or-examples'],
      goal: 'By the end you can support your opinion with two reasons, each followed by an example.',
      learn: {
        text:
          'An opinion becomes convincing when you explain it. Give two good reasons rather than five weak ones. Introduce each reason with a linking phrase: "Firstly,", "Another reason is that", "What is more,". Then follow every reason with an example that makes it concrete: "For example,", "For instance,", "In my school,". An example can be a fact, a number or something from your own life. Put your strongest reason last, so the paragraph builds towards it. The pattern is simple and you can use it every time: reason, then example.',
        keyIdea: 'Reason, then example. Every time.',
      },
      model: {
        text:
          'I believe cities should have more cycle lanes. Firstly, cycling is good for our health. For example, a 20-minute ride to work is enough daily exercise for most adults. What is more, cycle lanes make streets safer. In my city, for instance, fewer cyclists were hurt after protected lanes were built.',
        annotations: [
          { quote: 'Firstly, cycling is good for our health.', note: 'Reason 1, introduced with a linking word.' },
          { quote: 'For example, a 20-minute ride to work', note: 'An example with a number makes the reason concrete.' },
          { quote: 'What is more, cycle lanes make streets safer.', note: 'Reason 2: the stronger one comes last.' },
          { quote: 'In my city, for instance,', note: 'An example from the writer\'s own city supports reason 2.' },
        ],
      },
      together: {
        kind: 'order',
        instruction: 'Put these sentences in the best order for an opinion paragraph.',
        parts: [
          'In my opinion, every school should have a garden.',
          'Firstly, students learn where food comes from.',
          'For example, at my old school we grew tomatoes and cooked them in class.',
          'What is more, gardening helps students relax.',
          'For instance, many students say they feel calmer after working outside.',
        ],
        explanation: 'Opinion first, then each reason followed straight away by its example.',
      },
      write: {
        prompt: 'Question: "Is it better to study alone or in a group?" Write an opinion paragraph with two reasons, each followed by an example.',
        targetWords: 120,
        tips: ['Write "reason, then example" twice.', 'Your stronger reason goes second.'],
        usefulWords: ['Firstly', 'Another reason is that', 'For example', 'For instance'],
        checklist: [
          'I give two reasons for my opinion.',
          'Each reason is followed by an example.',
          'I introduced the reasons with linking words.',
          'My strongest reason comes last.',
        ],
      },
      remember: [
        {
          question: 'What should follow every reason?',
          options: ['An example', 'A new opinion', 'A question'],
          answer: 0,
          explain: 'Reason, then example. Every time.',
        },
        {
          question: 'Which phrase introduces an example?',
          options: ['For instance,', 'In conclusion,', 'However,'],
          answer: 0,
          explain: '"For example" and "For instance" introduce examples.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'other-side',
      title: 'Answer the other side',
      minutes: 10,
      targetSkill: { id: 'counterargument', label: 'Mentioning and answering the other side' },
      goal: 'By the end you can mention an opposing view politely and answer it in one or two sentences.',
      learn: {
        text:
          'A strong opinion shows that you have thought about the other side. Mention one argument against your view, using a phrase such as "Some people argue that" or "It is true that". Then answer it, starting with "However,": explain why your view is still stronger. Be fair and polite; never call the other view stupid. In a single paragraph, one sentence for the other side and one sentence for your answer is enough. This short move makes you sound more reasonable, and it makes your opinion harder to argue against.',
        keyIdea: 'A strong opinion answers its best objection.',
      },
      model: {
        text:
          '...Some people argue that cycle lanes take space away from cars and cause traffic jams. However, when more people cycle, there are fewer cars on the road, so traffic often improves.',
        annotations: [
          { quote: 'Some people argue that', note: 'A polite phrase that introduces the other side.' },
          { quote: 'cycle lanes take space away from cars and cause traffic jams', note: 'The objection is stated fairly.' },
          { quote: 'However, when more people cycle, there are fewer cars on the road', note: 'The answer explains why the writer\'s view still holds.' },
        ],
      },
      together: {
        kind: 'choose',
        question: 'Your opinion: "Schools should start later in the morning." Which sentence pair answers the other side best?',
        options: [
          { text: 'Some people say this is a bad idea. They are wrong.', correct: false, why: 'It does not say what the objection is or why it is wrong.' },
          { text: 'Some people argue that parents need to get to work early. However, schools could open early for supervision while lessons start later.', correct: true, why: 'It states a fair objection, then answers it with a reason.' },
          { text: 'Nobody could disagree with this idea.', correct: false, why: 'Ignoring the other side makes the argument weaker.' },
        ],
      },
      write: {
        prompt: 'Question: "Should fast food be banned near schools?" Write an opinion paragraph that includes one sentence for the other side and one sentence that answers it.',
        targetWords: 130,
        tips: ['Choose the strongest objection, not the weakest.', 'Start your answer with "However,".'],
        usefulWords: ['Some people argue that', 'It is true that', 'However', 'even so'],
        checklist: [
          'I mention one argument against my opinion.',
          'I answer it with a reason, starting with "However".',
          'I describe the other side fairly and politely.',
          'The other side takes no more than two sentences.',
        ],
      },
      remember: [
        {
          question: 'Which phrase introduces the other side politely?',
          options: ['Some people argue that', 'Only stupid people think', 'Everyone knows'],
          answer: 0,
          explain: 'Be fair and polite to the other view.',
        },
        {
          question: 'After mentioning the other side, what should you do?',
          options: ['Answer it with "However..."', 'Change your opinion', 'Stop writing'],
          answer: 0,
          explain: 'A strong opinion answers its best objection.',
        },
      ],
    },
    {
      schemaVersion: 2,
      id: 'conclusion',
      title: 'Finish with a clear conclusion',
      minutes: 8,
      targetSkill: { id: 'concluding-sentence', label: 'A concluding sentence that restates the opinion' },
      goal: 'By the end you can finish a paragraph by restating your opinion in new words, without adding new reasons.',
      learn: {
        text:
          'The last sentence closes the paragraph. Begin it with a signal such as "To sum up,", "Overall," or "For these reasons,". Then repeat your opinion, but in different words from your first sentence, so it does not sound like copying. Do not add a new reason at the end; if it is important, it belongs in the middle. Finally, check the shape of the whole paragraph: opinion, reasons with examples, the other side, and conclusion, usually in 100 to 150 words. A good paragraph begins and ends in the same place.',
        keyIdea: 'Begin and end in the same place, in different words.',
      },
      model: {
        text:
          'In my opinion, primary schools should stop giving homework. [...] For these reasons, I believe young children learn more from play and family time than from extra worksheets.',
        annotations: [
          { quote: 'In my opinion, primary schools should stop giving homework.', note: 'The opening opinion.' },
          { quote: 'For these reasons,', note: 'A signal that the conclusion is starting.' },
          { quote: 'young children learn more from play and family time than from extra worksheets', note: 'The same opinion, in new words, with no new reason.' },
        ],
      },
      together: {
        kind: 'choose',
        question: 'The paragraph began: "I believe cities should have more cycle lanes." Which conclusion is best?',
        options: [
          { text: 'I believe cities should have more cycle lanes.', correct: false, why: 'It copies the first sentence word for word.' },
          { text: 'Overall, building more cycle lanes would make our cities healthier and safer places to live.', correct: true, why: 'Same opinion, new words, and no new reason.' },
          { text: 'Also, bikes are cheaper than cars and you can park them anywhere.', correct: false, why: 'This adds a new reason instead of concluding.' },
        ],
      },
      write: {
        prompt: 'Question: "Should everyone learn to cook at school?" Write a complete opinion paragraph: opinion, two reasons with examples, the other side, and a conclusion.',
        targetWords: 140,
        tips: ['Write your first and last sentences, then fill the middle.', 'Check that the conclusion adds no new reason.'],
        usefulWords: ['To sum up', 'Overall', 'For these reasons', 'I believe'],
        checklist: [
          'My last sentence starts with a concluding signal.',
          'It repeats my opinion in different words from the first sentence.',
          'I did not add a new reason at the end.',
          'The paragraph has all four parts and is 100-150 words.',
        ],
      },
      remember: [
        {
          question: 'What should a concluding sentence do?',
          options: ['Repeat the opinion in new words', 'Add a new reason', 'Ask a question'],
          answer: 0,
          explain: 'Begin and end in the same place, in different words.',
        },
        {
          question: 'Which phrase can start a conclusion?',
          options: ['For example,', 'For these reasons,', 'Firstly,'],
          answer: 1,
          explain: '"To sum up", "Overall" and "For these reasons" signal a conclusion.',
        },
      ],
    },
  ],
};
