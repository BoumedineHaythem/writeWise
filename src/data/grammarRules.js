// Grammar points the feedback can tag a correction with. Used to group a learner's grammar
// mistakes across pieces and to build practice from them. Edit freely; keep the ids stable.

export const GRAMMAR_RULES = [
  { id: 'past-simple', label: 'Past simple', rule: 'Use the past form for finished actions: go → went, try → tried, learn → learned.', wrong: 'Last week I go to the beach.', right: 'Last week I went to the beach.' },
  { id: 'present-simple', label: 'Present simple', rule: 'For habits and facts, use the base verb, and add -s for he, she and it.', wrong: 'She work every day.', right: 'She works every day.' },
  { id: 'present-perfect', label: 'Present perfect', rule: 'Use have/has + past participle for experiences and things that started in the past and continue.', wrong: 'I live here since 2020.', right: 'I have lived here since 2020.' },
  { id: 'future', label: 'Future forms', rule: 'Use will or going to + base verb for the future.', wrong: 'Tomorrow I visit my aunt, I think.', right: 'Tomorrow I will visit my aunt, I think.' },
  { id: 'subject-verb-agreement', label: 'Subject–verb agreement', rule: 'The verb matches its subject: one person or thing takes -s, more than one does not.', wrong: 'My friends gives me energy.', right: 'My friends give me energy.' },
  { id: 'articles', label: 'Articles (a, an, the)', rule: 'Use a/an for one thing mentioned for the first time, the for a specific thing both people know.', wrong: 'I bought new phone.', right: 'I bought a new phone.' },
  { id: 'prepositions', label: 'Prepositions', rule: 'Small words like in, on, at and for follow fixed patterns: in the morning, on Monday, at 5 o’clock.', wrong: 'I was born on 1999.', right: 'I was born in 1999.' },
  { id: 'plurals', label: 'Plurals', rule: 'Most nouns add -s for more than one; some are irregular (child → children) or never change (information).', wrong: 'I have two child.', right: 'I have two children.' },
  { id: 'pronouns', label: 'Pronouns and possessives', rule: 'Use the right form: I/me/my/mine, you/your, they/them/their.', wrong: 'I am the new designer in you team.', right: 'I am the new designer in your team.' },
  { id: 'word-order', label: 'Word order', rule: 'English sentences usually go subject → verb → object; frequency words like often go before the main verb.', wrong: 'I like very much coffee.', right: 'I like coffee very much.' },
  { id: 'verb-forms', label: 'Verb forms (-ing, -ed, to)', rule: 'After some words the verb takes a fixed form: enjoy + -ing, want + to, can + base verb.', wrong: 'I enjoy to read.', right: 'I enjoy reading.' },
  { id: 'adjectives', label: 'Adjectives (-ed and -ing)', rule: 'Use -ed for how you feel and -ing for what causes the feeling: excited / exciting.', wrong: 'I am very exciting to start.', right: 'I am very excited to start.' },
  { id: 'comparatives', label: 'Comparing things', rule: 'Short adjectives add -er/-est; longer ones use more/most: bigger, more interesting.', wrong: 'This city is more big than mine.', right: 'This city is bigger than mine.' },
  { id: 'modals', label: 'Modal verbs', rule: 'After can, must, should, will and might, use the base verb with no to.', wrong: 'You should to try it.', right: 'You should try it.' },
  { id: 'conditionals', label: 'If sentences', rule: 'If + present, will + verb for real futures; if + past, would + verb for imagined ones.', wrong: 'If I will have time, I call you.', right: 'If I have time, I will call you.' },
  { id: 'capital-letters', label: 'Capital letters', rule: 'Use a capital for I, the first word of a sentence, names, days and months.', wrong: 'on monday i met sara.', right: 'On Monday I met Sara.' },
];

export const GRAMMAR_RULE_IDS = GRAMMAR_RULES.map((r) => r.id);
export const getGrammarRule = (id) => GRAMMAR_RULES.find((r) => r.id === id);
