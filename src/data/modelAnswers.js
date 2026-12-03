// Short model answers to read before writing (studying models helps: Graham & Perin, 2007).
// One per kind of prompt and level. Each note's `quote` must appear exactly in `text`.

export const MODEL_TYPES = {
  describe: 'Describing a place or thing',
  story: 'Telling a story',
  opinion: 'Giving an opinion',
  email: 'Writing an email',
};

/** Guess the kind of writing a prompt asks for. */
export function modelTypeFor(prompt = '') {
  const p = prompt.toLowerCase();
  if (/\b(e-?mail|letter|message|note to)\b/.test(p)) return 'email';
  if (/\b(do you agree|agree or disagree|opinion|should|prefer|better|why do you think|is it|are .* good)\b/.test(p)) return 'opinion';
  if (/\b(story|imagine|a time when|remember|happened|last (summer|year|week|weekend)|tell (me|us) about a)\b/.test(p)) return 'story';
  return 'describe';
}

export const MODEL_ANSWERS = [
  // ── Describing ──
  {
    type: 'describe',
    level: 'beginner',
    prompt: 'Describe your favourite room at home.',
    text: 'My favourite room is my bedroom. It is small but very bright. There is a big window next to my bed, and I can see a tree outside. In the evening I read on my bed with a cup of tea. I feel calm and happy there.',
    notes: [
      { quote: 'My favourite room is my bedroom.', note: 'The first sentence answers the prompt directly.' },
      { quote: 'There is a big window next to my bed', note: '“There is” + a place word helps the reader picture the room.' },
      { quote: 'I feel calm and happy there.', note: 'The last sentence says how the place makes you feel.' },
    ],
  },
  {
    type: 'describe',
    level: 'intermediate',
    prompt: 'Describe a place that makes you feel peaceful.',
    text: 'The place where I feel most peaceful is a small beach near my grandmother’s village. Early in the morning, the sand is cool and the only sound is the soft rhythm of the waves. The air smells of salt and pine trees, and a few fishing boats rest on the water. When life in the city feels too busy, I go there for a weekend. After a long walk along the shore, my thoughts become clear again, and I always come home with more energy.',
    notes: [
      { quote: 'the only sound is the soft rhythm of the waves', note: 'Details for different senses (sound, smell, touch) make a description come alive.' },
      { quote: 'When life in the city feels too busy', note: '“When…” explains why the place matters, not only what it looks like.' },
      { quote: 'and I always come home with more energy', note: 'The ending shows the effect the place has on you.' },
    ],
  },
  {
    type: 'describe',
    level: 'advanced',
    prompt: 'Describe a place that has changed over the years.',
    text: 'The market square in my hometown used to be the noisy heart of the town. On Saturday mornings it was packed with stalls selling cheese, flowers and second-hand books, and the smell of fresh bread drifted across the cobblestones. Today, much of that energy has gone. Several stalls have been replaced by a car park, and the old bakery is now a chain coffee shop. Yet the square has not lost its character entirely: on summer evenings, families still gather around the fountain, and a few loyal traders refuse to leave. Walking through it now, I feel both nostalgic and hopeful, because the square seems to be waiting for a second life.',
    notes: [
      { quote: 'used to be the noisy heart of the town', note: '“Used to” contrasts the past with the present.' },
      { quote: 'Several stalls have been replaced by a car park', note: 'The passive keeps the focus on the place, not on who changed it.' },
      { quote: 'Yet the square has not lost its character entirely', note: '“Yet” turns the paragraph and adds balance.' },
      { quote: 'I feel both nostalgic and hopeful', note: 'Precise feeling words close the description with a personal view.' },
    ],
  },
  // ── Stories ──
  {
    type: 'story',
    level: 'beginner',
    prompt: 'Tell us about a happy day you remember.',
    text: 'Last summer my family went to the lake. In the morning we swam in the cold water. Then my father cooked fish for lunch. In the afternoon my sister and I played games on the grass. When the sun went down, we sat together and watched the sky. It was a perfect day.',
    notes: [
      { quote: 'Last summer my family went to the lake.', note: 'Say when and where at the start.' },
      { quote: 'In the morning', note: 'Time words (In the morning, Then, In the afternoon) keep the order clear.' },
      { quote: 'went', note: 'Finished past events use the past simple: go → went, swim → swam.' },
    ],
  },
  {
    type: 'story',
    level: 'intermediate',
    prompt: 'Write about a time when something unexpected happened.',
    text: 'Last winter I was waiting for a late train when the station lights suddenly went out. At first everyone was silent, and then a little boy started to cry. An old man sitting next to me took a small harmonica out of his pocket and began to play a cheerful song. Within a minute, people were clapping along, and the boy was laughing. When the lights came back on twenty minutes later, nobody seemed to be in a hurry any more. I still think about that evening whenever a delay makes me angry.',
    notes: [
      { quote: 'I was waiting for a late train when the station lights suddenly went out', note: 'Past continuous (was waiting) for the background, past simple (went out) for the sudden event.' },
      { quote: 'At first', note: 'Sequence words (At first, Within a minute, When…) move the story forward.' },
      { quote: 'I still think about that evening', note: 'A good ending connects the story to your life now.' },
    ],
  },
  {
    type: 'story',
    level: 'advanced',
    prompt: 'Write a story that begins with a lost key.',
    text: 'By the time Lena realised the key was gone, the last bus had already left. She had checked every pocket twice, emptied her bag onto the pavement and retraced her steps to the café, but the key seemed to have vanished. Standing outside her own front door, she felt oddly calm, as if the night had decided to test her. It was then that she noticed a light in the window of the flat downstairs. Mrs Okafor, whom she had greeted every morning for three years without ever learning her first name, opened the door in her dressing gown. Two cups of tea later, Lena had a spare blanket, a new friend and the strange feeling that losing the key had been the best thing to happen to her all year.',
    notes: [
      { quote: 'By the time Lena realised the key was gone, the last bus had already left', note: 'The past perfect (had left) shows which event came first.' },
      { quote: 'as if the night had decided to test her', note: '“As if” adds a vivid comparison to the character’s feelings.' },
      { quote: 'whom she had greeted every morning for three years', note: 'A relative clause adds background without a new sentence.' },
      { quote: 'Two cups of tea later', note: 'A time jump keeps the ending short and lets the reader fill the gap.' },
    ],
  },
  // ── Opinions ──
  {
    type: 'opinion',
    level: 'beginner',
    prompt: 'Is it better to live in a city or in the countryside?',
    text: 'I think it is better to live in a city. Firstly, there are many jobs and good schools. Secondly, it is easy to meet friends because there are cafés, cinemas and parks. Some people say cities are too noisy, but I like the energy. For these reasons, I prefer city life.',
    notes: [
      { quote: 'I think it is better to live in a city.', note: 'Give your opinion in the first sentence.' },
      { quote: 'Firstly', note: '“Firstly” and “Secondly” introduce each reason.' },
      { quote: 'Some people say cities are too noisy, but I like the energy.', note: 'Mention the other side, then answer it.' },
      { quote: 'For these reasons', note: 'The conclusion repeats your opinion.' },
    ],
  },
  {
    type: 'opinion',
    level: 'intermediate',
    prompt: 'Should students have homework every day?',
    text: 'In my opinion, students should not have homework every day. Firstly, young people need time to rest, play sport and spend time with their families, and these activities are important for their health. Another reason is that daily homework often becomes repetitive, so students do it quickly without really learning. Some teachers argue that regular practice helps students remember lessons. However, two or three well-planned tasks a week can give the same practice without the stress. Overall, I believe less but better homework is the best solution.',
    notes: [
      { quote: 'In my opinion, students should not have homework every day.', note: 'A clear opening that answers the question.' },
      { quote: 'Another reason is that', note: 'Each reason is introduced with a linking phrase and then explained.' },
      { quote: 'Some teachers argue that regular practice helps students remember lessons. However,', note: 'The other view, then a reply with “However”.' },
      { quote: 'Overall, I believe less but better homework is the best solution.', note: 'The conclusion restates the opinion in new words.' },
    ],
  },
  {
    type: 'opinion',
    level: 'advanced',
    prompt: 'Do the benefits of working from home outweigh the disadvantages?',
    text: 'Working from home has become normal for millions of people, and on balance I believe its benefits outweigh its drawbacks. The most obvious advantage is time: without a daily commute, employees gain hours each week that they can spend on rest, family or exercise. Many also find that they concentrate better without the constant interruptions of an open-plan office. Admittedly, remote work can be isolating, and new employees in particular may struggle to learn from colleagues they rarely see. Nevertheless, these problems can be reduced if companies combine home working with regular days in the office. Provided that it is well organised, working from home offers a better balance between work and life than the traditional model.',
    notes: [
      { quote: 'on balance I believe its benefits outweigh its drawbacks', note: 'The thesis is clear and uses the language of the question.' },
      { quote: 'The most obvious advantage is time', note: 'Each main point is named before it is explained.' },
      { quote: 'Admittedly, remote work can be isolating', note: '“Admittedly” accepts a fair point against your view.' },
      { quote: 'Provided that it is well organised', note: 'A condition makes the conclusion more precise and convincing.' },
    ],
  },
  // ── Emails ──
  {
    type: 'email',
    level: 'beginner',
    prompt: 'Write an email to a friend inviting them to your birthday party.',
    text: 'Hi Sam,\n\nI am having a birthday party on Saturday at 7 pm at my flat. There will be pizza, music and games. Can you come? Please tell me by Thursday.\n\nSee you soon,\nAlex',
    notes: [
      { quote: 'Hi Sam,', note: 'A friendly greeting for an informal email.' },
      { quote: 'on Saturday at 7 pm at my flat', note: 'Say when and where in the first sentence.' },
      { quote: 'Please tell me by Thursday.', note: 'A clear request with a date.' },
    ],
  },
  {
    type: 'email',
    level: 'intermediate',
    prompt: 'Write a short email to a new colleague to introduce yourself.',
    text: 'Hi Sara,\n\nMy name is Alex, and I joined the design team this week. Before this job, I worked at a small agency in Lisbon, where I designed websites for local businesses.\n\nI would love to hear about the projects you are working on. Are you free for a coffee on Thursday or Friday afternoon?\n\nThank you for the warm welcome, and see you soon!\n\nBest wishes,\nAlex',
    notes: [
      { quote: 'My name is Alex, and I joined the design team this week.', note: 'Who you are and your role, straight away.' },
      { quote: 'where I designed websites for local businesses', note: 'One relevant detail about your background.' },
      { quote: 'Are you free for a coffee on Thursday or Friday afternoon?', note: 'A specific, easy-to-answer request.' },
      { quote: 'Best wishes,', note: 'A friendly but professional closing.' },
    ],
  },
  {
    type: 'email',
    level: 'advanced',
    prompt: 'Write an email to a manager asking to change a deadline.',
    text: 'Dear Ms Patel,\n\nI am writing regarding the market report due this Friday. While the analysis is nearly complete, the customer survey data arrived four days later than planned, and I would like to make sure the final figures are accurate before submission.\n\nWould it be possible to move the deadline to next Wednesday? In the meantime, I could send you a summary of the main findings on Friday, so that the team can begin planning.\n\nI apologise for any inconvenience and appreciate your understanding.\n\nKind regards,\nAlex Moreno',
    notes: [
      { quote: 'I am writing regarding the market report due this Friday.', note: 'A formal opening that states the topic at once.' },
      { quote: 'the customer survey data arrived four days later than planned', note: 'A specific reason, not a vague excuse.' },
      { quote: 'Would it be possible to move the deadline to next Wednesday?', note: 'A polite, indirect question for a request.' },
      { quote: 'In the meantime, I could send you a summary', note: 'Offering a solution makes the request easier to accept.' },
    ],
  },
];

export const modelAnswerFor = (type, level) =>
  MODEL_ANSWERS.find((m) => m.type === type && m.level === level) || MODEL_ANSWERS.find((m) => m.type === type);
