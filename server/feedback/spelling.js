/**
 * Words English learners often misspell: the correct word, a simple meaning,
 * an example sentence (must contain the word) and the common wrong spellings.
 * Used by the analyzer to spot mistakes and by Practice to quiz them.
 */
export const SPELLING_WORDS = [
  { word: 'definitely', meaning: 'without any doubt', example: 'I will definitely finish my draft today.', misspellings: ['definately', 'definatly', 'definetly'] },
  { word: 'receive', meaning: 'to get something that is sent or given', example: 'I hope to receive your feedback soon.', misspellings: ['recieve'] },
  { word: 'received', meaning: 'got something that was sent or given', example: 'I received a letter from my aunt.', misspellings: ['recieved'] },
  { word: 'separate', meaning: 'apart, not joined together', example: 'Keep each idea in a separate paragraph.', misspellings: ['seperate'] },
  { word: 'separately', meaning: 'one at a time, not together', example: 'We checked each answer separately.', misspellings: ['seperately'] },
  { word: 'necessary', meaning: 'needed; you cannot do without it', example: 'It is necessary to read your work aloud.', misspellings: ['neccessary', 'necesary', 'neccesary'] },
  { word: 'occasion', meaning: 'a particular time or event', example: 'Write a thank-you note for every occasion.', misspellings: ['ocassion', 'occassion'] },
  { word: 'accommodate', meaning: 'to make room for; to fit in', example: 'The new schedule can accommodate more writing time.', misspellings: ['accomodate', 'acommodate'] },
  { word: 'until', meaning: 'up to a certain time', example: 'Wait until the end of the lesson.', misspellings: ['untill'] },
  { word: 'which', meaning: 'used to ask or say what one thing from a group', example: 'Which book did you choose?', misspellings: ['wich'] },
  { word: 'because', meaning: 'for the reason that', example: 'I stayed inside because it was raining.', misspellings: ['becuase', 'beacause', 'becasue'] },
  { word: 'believe', meaning: 'to think that something is true', example: 'I believe you can do it.', misspellings: ['beleive', 'belive'] },
  { word: 'friend', meaning: 'a person you know well and like', example: 'My friend lives next door.', misspellings: ['freind', 'frend'] },
  { word: 'government', meaning: 'the group of people who control a country', example: 'The government built a new school.', misspellings: ['goverment'] },
  { word: 'environment', meaning: 'the natural world, or the place around you', example: 'We should protect the environment.', misspellings: ['enviroment', 'enviorment'] },
  { word: 'tomorrow', meaning: 'the day after today', example: 'See you tomorrow morning.', misspellings: ['tommorow', 'tomorow', 'tommorrow'] },
  { word: 'beginning', meaning: 'the start of something', example: 'The beginning of the story is exciting.', misspellings: ['begining'] },
  { word: 'occurred', meaning: 'happened', example: 'The accident occurred last night.', misspellings: ['occured'] },
  { word: 'weird', meaning: 'very strange', example: 'I heard a weird noise outside.', misspellings: ['wierd'] },
  { word: 'their', meaning: 'belonging to them', example: 'The students opened their books.', misspellings: ['thier'] },
  { word: 'a lot', meaning: 'many, or much', example: 'I learned a lot this week.', misspellings: ['alot'] },
  { word: 'really', meaning: 'very, or in fact', example: 'The film was really good.', misspellings: ['realy'] },
  { word: 'finally', meaning: 'after a long time; at last', example: 'The bus finally arrived.', misspellings: ['finaly'] },
  { word: 'truly', meaning: 'in a real and honest way', example: 'I am truly sorry.', misspellings: ['truely'] },
  { word: 'argument', meaning: 'a disagreement, or reasons for an opinion', example: 'Her argument was clear and strong.', misspellings: ['arguement'] },
  { word: 'calendar', meaning: 'a chart showing the days and months', example: 'I wrote the date in my calendar.', misspellings: ['calender'] },
  { word: 'embarrass', meaning: 'to make someone feel shy or ashamed', example: 'Please do not embarrass me in front of my friends.', misspellings: ['embarass', 'embarras'] },
  { word: 'existence', meaning: 'the state of being real', example: 'Scientists studied the existence of water on Mars.', misspellings: ['existance'] },
  { word: 'forward', meaning: 'towards the front or the future', example: 'I look forward to your reply.', misspellings: ['foward'] },
  { word: 'grammar', meaning: 'the rules of a language', example: 'Good grammar makes your writing clear.', misspellings: ['grammer'] },
  { word: 'independent', meaning: 'not needing help from others', example: 'She is an independent learner.', misspellings: ['independant'] },
  { word: 'knowledge', meaning: 'what you know', example: 'Reading builds your knowledge.', misspellings: ['knowlege'] },
  { word: 'library', meaning: 'a place where you can borrow books', example: 'I study at the library after school.', misspellings: ['libary'] },
  { word: 'noticeable', meaning: 'easy to see', example: 'There was a noticeable change in his writing.', misspellings: ['noticable'] },
  { word: 'pursue', meaning: 'to follow or try to reach a goal', example: 'She wants to pursue a career in science.', misspellings: ['persue'] },
  { word: 'possession', meaning: 'something you own', example: 'This old watch is my favourite possession.', misspellings: ['posession'] },
  { word: 'preferred', meaning: 'liked more than something else', example: 'He preferred tea to coffee.', misspellings: ['prefered'] },
  { word: 'publicly', meaning: 'in a way that everyone can see or hear', example: 'The winner was thanked publicly.', misspellings: ['publically'] },
  { word: 'successful', meaning: 'having achieved what you wanted', example: 'The project was successful.', misspellings: ['succesful', 'successfull', 'sucessful'] },
  { word: 'surprise', meaning: 'something you did not expect', example: 'The party was a big surprise.', misspellings: ['suprise'] },
  { word: 'writing', meaning: 'the activity of putting words on paper or a screen', example: 'My writing gets better every week.', misspellings: ['writting'] },
  { word: 'different', meaning: 'not the same', example: 'We have different ideas.', misspellings: ['diffrent', 'diferent'] },
  { word: 'interesting', meaning: 'making you want to know more', example: 'That was an interesting article.', misspellings: ['intresting'] },
  { word: 'beautiful', meaning: 'very pleasant to look at', example: 'The view from the hill is beautiful.', misspellings: ['beautifull', 'beutiful'] },
  { word: 'coming', meaning: 'moving towards here, or arriving', example: 'Are you coming to the party?', misspellings: ['comming'] },
  { word: 'address', meaning: 'where someone lives, or to speak to someone', example: 'Please write your address on the form.', misspellings: ['adress'] },
  { word: 'business', meaning: 'buying and selling, or a company', example: 'My uncle runs a small business.', misspellings: ['buisness', 'bussiness'] },
  { word: 'disappear', meaning: 'to go out of sight', example: 'The sun began to disappear behind the clouds.', misspellings: ['dissapear', 'disapear'] },
  { word: 'immediately', meaning: 'right now, without waiting', example: 'Please reply immediately.', misspellings: ['immediatly', 'imediately'] },
  { word: 'probably', meaning: 'almost certainly', example: 'It will probably rain later.', misspellings: ['probaly', 'propably'] },
  { word: 'recommend', meaning: 'to say that something is good', example: 'I recommend this book to everyone.', misspellings: ['recomend', 'reccomend'] },
];

/** misspelling → correct word */
export const MISSPELLINGS = Object.fromEntries(
  SPELLING_WORDS.flatMap((w) => w.misspellings.map((m) => [m, w.word]))
);

/** The kind of word each one is, shown as a hint in practice. */
const WORD_TYPES = {
  definitely: 'adverb', receive: 'verb', received: 'verb (past tense)', separate: 'adjective', separately: 'adverb',
  necessary: 'adjective', occasion: 'noun', accommodate: 'verb', until: 'preposition', which: 'question word',
  because: 'conjunction', believe: 'verb', friend: 'noun', government: 'noun', environment: 'noun', tomorrow: 'adverb',
  beginning: 'noun', occurred: 'verb (past tense)', weird: 'adjective', their: 'possessive word', 'a lot': 'phrase',
  really: 'adverb', finally: 'adverb', truly: 'adverb', argument: 'noun', calendar: 'noun', embarrass: 'verb',
  existence: 'noun', forward: 'adverb', grammar: 'noun', independent: 'adjective', knowledge: 'noun', library: 'noun',
  noticeable: 'adjective', pursue: 'verb', possession: 'noun', preferred: 'verb (past tense)', publicly: 'adverb',
  successful: 'adjective', surprise: 'noun', writing: 'noun', different: 'adjective', interesting: 'adjective',
  beautiful: 'adjective', coming: 'verb (-ing form)', address: 'noun', business: 'noun', disappear: 'verb',
  immediately: 'adverb', probably: 'adverb', recommend: 'verb',
};

/** What kind of thing a noun is, so learners know which word is meant before they spell it. */
const WORD_KINDS = {
  occasion: 'an event', friend: 'a person', government: 'a group of people', environment: 'the world around you',
  beginning: 'a part of something', argument: 'a disagreement', calendar: 'a thing for dates', existence: 'a state of being',
  grammar: 'the rules of a language', knowledge: 'something in your mind', library: 'a place', possession: 'something you own',
  surprise: 'a feeling or an event', writing: 'an activity', address: 'a place where someone lives', business: 'work or a company',
};

export const spellingInfo = (word) => {
  const w = SPELLING_WORDS.find((x) => x.word === word.toLowerCase());
  return w ? { ...w, pos: WORD_TYPES[w.word] ?? null, kind: WORD_KINDS[w.word] ?? null } : undefined;
};

/** The starter list shown before someone has any mistakes of their own. */
export const STARTER_WORDS = ['definitely', 'receive', 'separate', 'necessary', 'occasion', 'accommodate'];

/*
 * Spelling patterns. Many English misspellings follow a few patterns; teaching the pattern and its
 * word family works better than single words (Graham & Santangelo, 2014). Each `test(mistake, word)`
 * says whether a misspelling follows the pattern. Order matters: the first match wins.
 */
const collapseDoubles = (s) => s.replace(/(.)\1+/g, '$1');
// The silent-e rule is about an e at the end of a stem, just before an ending (argue → argument, true → truly).
const ENDING_AFTER_E = /^(ment|ly|able|ible|ing|ed|ful|ness|ous|ity|y)?$/;
const silentEAtEnding = (m, w) => {
  const [long, short] = m.length > w.length ? [m, w] : [w, m];
  return [...long].some((ch, i) => ch === 'e' && long.slice(0, i) + long.slice(i + 1) === short && ENDING_AFTER_E.test(long.slice(i + 1)));
};
const withoutOneLetter = (s) => [...s].map((_, i) => s.slice(0, i) + s.slice(i + 1));
const swapAdjacent = (s) => [...s].slice(0, -1).map((_, i) => s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2));

export const SPELLING_PATTERNS = [
  {
    id: 'ie-ei',
    title: 'i before e',
    rule: 'Write ie in most words (believe, friend, piece), but ei after c (receive, ceiling). Learn the few exceptions: weird, their, foreign.',
    family: ['believe', 'friend', 'piece', 'receive', 'ceiling', 'weird', 'their'],
    test: (m, w) => /ie|ei/.test(w) && w.replace(/ie|ei/g, (x) => (x === 'ie' ? 'ei' : 'ie')) === m,
  },
  {
    id: 'double-letters',
    title: 'Double letters',
    rule: 'Some words keep a double letter you hear only once. Say the word in parts and picture the pair: acco-mm-odate, ne-c-e-ss-ary, begi-nn-ing, tomo-rr-ow.',
    family: ['accommodate', 'necessary', 'beginning', 'tomorrow', 'occurred', 'embarrass', 'successful', 'really'],
    test: (m, w) => m !== w && collapseDoubles(m) === collapseDoubles(w),
  },
  {
    id: 'plural-es',
    title: 'Plurals with -es',
    rule: 'Most nouns add -s, but nouns ending in -o, -s, -x, -ch or -sh usually add -es: potatoes, heroes, boxes, watches.',
    family: ['tomatoes', 'potatoes', 'heroes', 'boxes', 'watches', 'glasses'],
    test: (m, w) => /(o|s|x|ch|sh)es$/.test(w) && m === `${w.slice(0, -2)}s`,
  },
  {
    id: 'silent-e',
    title: 'The silent e',
    rule: 'A silent e at the end of a word usually drops before an ending that starts with a vowel or y (argue → argument, true → truly), but stays to keep a soft c or g (notice → noticeable).',
    family: ['argument', 'truly', 'noticeable', 'writing', 'coming', 'definitely'],
    test: (m, w) => silentEAtEnding(m, w),
  },
  {
    id: 'ant-ent',
    title: '-ant / -ent, -ance / -ence',
    rule: 'These endings sound the same, so learn them in families: independent, independence; existence; different, difference.',
    family: ['independent', 'independence', 'existence', 'different', 'difference', 'important'],
    test: (m, w) => m !== w && m.replace(/an(t|ce)/g, 'en$1') === w.replace(/an(t|ce)/g, 'en$1'),
  },
  {
    id: 'unclear-vowels',
    title: 'Vowels you can’t hear clearly',
    rule: 'In unstressed parts of a word, a, e, i and o all sound like “uh”. Link the word to a relative where the vowel is clear: definite → definitely, grammatical → grammar, separation → separate.',
    family: ['definitely', 'separate', 'grammar', 'calendar', 'different', 'category'],
    test: (m, w) => m.length === w.length && [...w].filter((ch, i) => ch !== m[i]).length === 1 && [...w].some((ch, i) => ch !== m[i] && /[aeiou]/.test(ch) && /[aeiou]/.test(m[i])),
  },
  {
    id: 'unheard-letters',
    title: 'Letters you don’t hear',
    rule: 'Fast speech hides some letters. Say every part slowly when you write: li-brar-y, gov-ern-ment, en-vi-ron-ment, know-ledge.',
    family: ['library', 'government', 'environment', 'knowledge', 'different', 'interesting', 'probably'],
    test: (m, w) => withoutOneLetter(w).includes(m),
  },
  {
    id: 'swapped-letters',
    title: 'Swapped letters',
    rule: 'Typing fast often swaps two letters. Slow down on words you use a lot, and check them once before you submit.',
    family: ['because', 'friend', 'their', 'which', 'business'],
    test: (m, w) => swapAdjacent(w).includes(m),
  },
];

export const patternFor = (mistake, word) => SPELLING_PATTERNS.find((p) => p.test(mistake, word)) || null;
