// English course content, organised by CEFR level (Council of Europe, Common
// European Framework of Reference for Languages). Each lesson covers the four
// classic skills (reading, listening, speaking, writing) plus vocabulary,
// grammar and pronunciation, and ends with homework for the next class.
// Admins can add more lessons from the admin panel; these are the seed lessons.

export const meta = {
  code: 'en',
  name: 'English',
  native: 'English',
  ttsLang: 'en-US',
  available: true,
};

export const levels = [
  { code: 'A1', name: 'Beginner', can: 'Understand and use familiar everyday expressions and very basic phrases; introduce yourself and others.', hours: '~90-100 guided hours' },
  { code: 'A2', name: 'Elementary', can: 'Understand frequently used expressions (family, shopping, work); communicate in simple routine tasks.', hours: '~180-200 h' },
  { code: 'B1', name: 'Intermediate', can: 'Deal with most travel situations; describe experiences, events, hopes and give brief reasons and explanations.', hours: '~350-400 h' },
  { code: 'B2', name: 'Upper-Intermediate', can: 'Interact with fluency and spontaneity with native speakers; produce clear, detailed text and argue a viewpoint.', hours: '~500-600 h' },
  { code: 'C1', name: 'Advanced', can: 'Express ideas fluently and spontaneously; use language flexibly for social, academic and professional purposes.', hours: '~700-800 h' },
  { code: 'C2', name: 'Proficiency', can: 'Understand virtually everything; express yourself very fluently and precisely, differentiating finer shades of meaning.', hours: '~1000-1200 h' },
];

export const skills = [
  { key: 'reading', label: 'Reading' },
  { key: 'listening', label: 'Listening' },
  { key: 'speaking', label: 'Speaking' },
  { key: 'writing', label: 'Writing' },
  { key: 'vocabulary', label: 'Vocabulary' },
  { key: 'grammar', label: 'Grammar' },
  { key: 'pronunciation', label: 'Pronunciation' },
];

// Free, reputable external resources (linked, not copied).
export const resources = [
  { title: 'British Council – LearnEnglish', url: 'https://learnenglish.britishcouncil.org/', kind: 'Lessons & grammar by CEFR level', levels: ['A1', 'A2', 'B1', 'B2', 'C1'] },
  { title: 'BBC Learning English', url: 'https://www.bbc.co.uk/learningenglish/', kind: 'Video & audio courses, 6 Minute English', levels: ['A2', 'B1', 'B2', 'C1'] },
  { title: 'VOA Learning English', url: 'https://learningenglish.voanews.com/', kind: 'Slow-paced news with transcripts', levels: ['A2', 'B1', 'B2'] },
  { title: 'Cambridge Dictionary', url: 'https://dictionary.cambridge.org/', kind: 'Definitions, audio pronunciation, CEFR-tagged words', levels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
  { title: 'Write & Improve (Cambridge)', url: 'https://writeandimprove.com/', kind: 'Extra writing practice with feedback', levels: ['A2', 'B1', 'B2', 'C1'] },
  { title: 'YouGlish', url: 'https://youglish.com/', kind: 'Hear any word pronounced in real YouTube videos (speaking/shadowing)', levels: ['A2', 'B1', 'B2', 'C1', 'C2'] },
  { title: 'TED Talks', url: 'https://www.ted.com/talks', kind: 'Authentic talks with interactive transcripts', levels: ['B2', 'C1', 'C2'] },
  { title: 'CEFR – Council of Europe', url: 'https://www.coe.int/en/web/common-european-framework-reference-languages', kind: 'Official level descriptors', levels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
];

// Placement test: 5 items per level (grammar, vocabulary, reading, listening).
// Listening items are read aloud by the browser's speech synthesis.
export const placement = [
  // A1
  { level: 'A1', skill: 'grammar', q: 'She ___ a teacher.', options: ['am', 'is', 'are', 'be'], answer: 1 },
  { level: 'A1', skill: 'vocabulary', q: 'Which word is a family member?', options: ['kitchen', 'brother', 'Monday', 'blue'], answer: 1 },
  { level: 'A1', skill: 'grammar', q: '___ you like coffee?', options: ['Does', 'Are', 'Do', 'Is'], answer: 2 },
  { level: 'A1', skill: 'reading', passage: 'Hi, I am Tom. I am 25 and I live in London. I work in a bank.', q: 'Where does Tom work?', options: ['At a school', 'In a bank', 'At home', 'In a shop'], answer: 1 },
  { level: 'A1', skill: 'listening', audio: 'My name is Anna. I have two cats and one dog.', q: 'How many cats does Anna have?', options: ['One', 'Two', 'Three', 'None'], answer: 1 },
  // A2
  { level: 'A2', skill: 'grammar', q: 'Yesterday I ___ to the cinema.', options: ['go', 'goes', 'went', 'going'], answer: 2 },
  { level: 'A2', skill: 'grammar', q: 'This book is ___ than that one.', options: ['more interesting', 'interestinger', 'most interesting', 'interesting'], answer: 0 },
  { level: 'A2', skill: 'vocabulary', q: 'You pay for things at the supermarket at the ___.', options: ['checkout', 'platform', 'gate', 'reception'], answer: 0 },
  { level: 'A2', skill: 'reading', passage: 'The museum opens at 9 a.m. from Tuesday to Sunday. On Mondays it is closed. Tickets are free for children under 12.', q: 'When can you NOT visit the museum?', options: ['Sunday', 'Monday', 'Tuesday', 'Saturday'], answer: 1 },
  { level: 'A2', skill: 'listening', audio: 'Sorry, I can\'t come to the meeting on Friday. Can we move it to Thursday afternoon?', q: 'What does the speaker want?', options: ['Cancel the meeting', 'Meet on Thursday', 'Meet on Friday morning', 'Meet next week'], answer: 1 },
  // B1
  { level: 'B1', skill: 'grammar', q: 'I ___ here since 2019.', options: ['live', 'am living', 'have lived', 'lived'], answer: 2 },
  { level: 'B1', skill: 'grammar', q: 'If it rains tomorrow, we ___ at home.', options: ['stay', 'will stay', 'would stay', 'stayed'], answer: 1 },
  { level: 'B1', skill: 'vocabulary', q: 'Can you ___ me up at the station at six?', options: ['take', 'pick', 'get', 'bring'], answer: 1 },
  { level: 'B1', skill: 'reading', passage: 'Although the hotel was cheap, the rooms were clean and the staff were friendly. The only problem was the noise from the street at night.', q: 'What was the writer\'s complaint?', options: ['The price', 'The staff', 'The noise', 'The cleanliness'], answer: 2 },
  { level: 'B1', skill: 'listening', audio: 'I used to work in marketing, but last year I decided to retrain as a nurse. It was hard at first, but I\'ve never been happier.', q: 'How does the speaker feel about the change?', options: ['Regretful', 'Very happy', 'Bored', 'Unsure'], answer: 1 },
  // B2
  { level: 'B2', skill: 'grammar', q: 'If I ___ about the traffic, I would have left earlier.', options: ['knew', 'had known', 'have known', 'would know'], answer: 1 },
  { level: 'B2', skill: 'grammar', q: 'The report ___ by the end of the week.', options: ['will have finished', 'will be finished', 'is finishing', 'finishes'], answer: 1 },
  { level: 'B2', skill: 'vocabulary', q: 'The company decided to ___ the project because of budget cuts.', options: ['call off', 'call up', 'call on', 'call back'], answer: 0 },
  { level: 'B2', skill: 'reading', passage: 'Remote work was once seen as a perk; it is now regarded by many employees as a basic expectation, a shift that has forced employers to rethink not only office space but also how performance is measured.', q: 'What is the main idea?', options: ['Offices are getting bigger', 'Remote work expectations have changed how employers operate', 'Employees dislike remote work', 'Performance has fallen'], answer: 1 },
  { level: 'B2', skill: 'listening', audio: 'To be honest, the proposal sounds good on paper, but I\'m not convinced we have the resources to pull it off this quarter.', q: 'What is the speaker\'s attitude?', options: ['Enthusiastic', 'Sceptical', 'Angry', 'Indifferent'], answer: 1 },
  // C1
  { level: 'C1', skill: 'grammar', q: 'Not only ___ late, but he also forgot the documents.', options: ['he arrived', 'did he arrive', 'he did arrive', 'arrived he'], answer: 1 },
  { level: 'C1', skill: 'vocabulary', q: 'Her argument was so ___ that nobody could find a flaw in it.', options: ['watertight', 'airtight-ish', 'leaky', 'hollow'], answer: 0 },
  { level: 'C1', skill: 'grammar', q: 'I\'d rather you ___ tell anyone about this.', options: ['don\'t', 'didn\'t', 'won\'t', 'haven\'t'], answer: 1 },
  { level: 'C1', skill: 'reading', passage: 'The minister\'s statement, while ostensibly conciliatory, did little to allay fears among investors, who read between the lines a reluctance to commit to any concrete reform.', q: 'How did investors interpret the statement?', options: ['As a firm promise of reform', 'As reassuring', 'As non-committal', 'As aggressive'], answer: 2 },
  { level: 'C1', skill: 'listening', audio: 'It\'s not that I object to the idea in principle; it\'s more that the timing strikes me as somewhat ill-judged given the current climate.', q: 'What is the speaker\'s main concern?', options: ['The principle of the idea', 'The timing', 'The cost', 'The people involved'], answer: 1 },
  // C2
  { level: 'C2', skill: 'vocabulary', q: 'His apology was so ___ that no one believed he meant it.', options: ['perfunctory', 'heartfelt', 'profuse', 'candid'], answer: 0 },
  { level: 'C2', skill: 'grammar', q: '___ the circumstances, her decision was entirely understandable.', options: ['Giving', 'Given', 'Having given', 'To give'], answer: 1 },
  { level: 'C2', skill: 'vocabulary', q: 'The negotiations reached an ___, with neither side willing to budge.', options: ['impasse', 'impetus', 'imprint', 'impulse'], answer: 0 },
  { level: 'C2', skill: 'reading', passage: 'To dismiss the novel as mere escapism is to overlook the quiet subversiveness with which it interrogates the very conventions it appears to embrace.', q: 'What does the writer suggest about the novel?', options: ['It is purely escapist', 'It critiques conventions subtly', 'It rejects all conventions openly', 'It is poorly written'], answer: 1 },
  { level: 'C2', skill: 'listening', audio: 'Far be it from me to tell you how to run your department, but you might want to tread carefully with that announcement.', q: 'What is the speaker really doing?', options: ['Refusing to give advice', 'Politely warning the listener', 'Praising the department', 'Asking for permission'], answer: 1 },
];

// Writing prompts for the Writing Lab, by level.
export const writingPrompts = {
  A1: ['Introduce yourself: name, age, city, job and two things you like (40-60 words).', 'Describe your house or flat (40-60 words).'],
  A2: ['Write an email to a friend about your last weekend (60-80 words).', 'Describe your daily routine on a working day (60-80 words).'],
  B1: ['Write about a trip that did not go as planned. What happened? (100-150 words)', 'Write an email to a hotel complaining about a problem during your stay (100-150 words).'],
  B2: ['Opinion essay: "Working from home is better than working in an office." Do you agree? (180-220 words)', 'Write a review of a book, film or series you recently enjoyed (180-220 words).'],
  C1: ['Report: propose three measures to improve employee wellbeing in your company (220-260 words).', 'Essay: "Social media has done more harm than good to public debate." Discuss (220-260 words).'],
  C2: ['Article: reflect on how language shapes the way we think, using examples (280-320 words).', 'Letter to an editor responding critically to a policy you disagree with (280-320 words).'],
};

const L = (o) => o;

export const lessons = [
  // ============================ A1 ============================
  L({
    id: 'en-a1-01', level: 'A1', order: 1, unit: 'Unit 1 · First contact',
    title: 'Greetings and introducing yourself',
    objectives: ['Greet people formally and informally', 'Say your name, age, nationality and job', 'Use the verb "to be" in the affirmative'],
    vocabulary: [
      { term: 'Nice to meet you', meaning: 'Prazer em conhecê-lo(a)', example: 'Hi, I\'m Carla. Nice to meet you.' },
      { term: 'How are you?', meaning: 'Como vai você?', example: 'Good morning! How are you today?' },
      { term: 'job', meaning: 'emprego / profissão', example: 'What\'s your job? I\'m a nurse.' },
      { term: 'Where are you from?', meaning: 'De onde você é?', example: 'Where are you from? I\'m from Brazil.' },
      { term: 'surname', meaning: 'sobrenome', example: 'My surname is Silva.' },
      { term: 'See you later', meaning: 'Até mais', example: 'Bye! See you later.' },
    ],
    grammar: {
      title: 'Verb TO BE (present, affirmative)',
      explanation: 'Use "to be" to talk about identity, age, nationality and jobs. I am (I\'m) · you are (you\'re) · he/she/it is (he\'s/she\'s/it\'s) · we/they are (we\'re/they\'re). Note: in English we say "I am 30" (not "I have 30 years").',
      examples: ['I\'m Brazilian.', 'She\'s an engineer.', 'We\'re from São Paulo.', 'I\'m 30 years old.'],
      exercise: [
        { q: 'He ___ a doctor.', options: ['am', 'is', 'are'], answer: 1 },
        { q: 'They ___ from Italy.', options: ['is', 'am', 'are'], answer: 2 },
        { q: 'I ___ 28 years old.', options: ['have', 'am', 'is'], answer: 1 },
      ],
    },
    reading: {
      title: 'A new colleague',
      text: 'Hello! My name is Laura Mendes. I\'m 32 years old and I\'m from Recife, in Brazil. I\'m a graphic designer. I\'m new at the company. My manager is Paul. He\'s from Canada. He\'s very friendly.',
      questions: [
        { q: 'How old is Laura?', options: ['23', '32', '30'], answer: 1 },
        { q: 'Where is Paul from?', options: ['Brazil', 'Canada', 'The USA'], answer: 1 },
        { q: 'What is Laura\'s job?', options: ['Manager', 'Graphic designer', 'Teacher'], answer: 1 },
      ],
    },
    listening: {
      title: 'At a conference',
      script: 'Hi, I\'m Daniel. Nice to meet you. I\'m from Lisbon, in Portugal. I\'m a software developer. And you? Where are you from?',
      questions: [
        { q: 'Where is Daniel from?', options: ['Spain', 'Portugal', 'Brazil'], answer: 1 },
        { q: 'What is his job?', options: ['Software developer', 'Designer', 'Doctor'], answer: 0 },
      ],
    },
    pronunciation: { focus: 'Contractions: I\'m /aɪm/, you\'re /jɔːr/, he\'s /hiːz/', tip: 'Native speakers almost always use contractions in speech. Practise "I\'m" as one syllable.' },
    speaking: {
      repeat: ['Nice to meet you.', 'I\'m from Brazil.', 'What\'s your job?', 'I\'m a project manager.'],
      prompt: 'Introduce yourself in 4-5 sentences: name, age, city, job and how you feel today.',
    },
    writing: { prompt: 'Write a short introduction of yourself for a new team chat (40-60 words).', minWords: 30 },
    homework: 'Record yourself (or use the Speaking box) introducing yourself 3 times without reading. Then write the same introduction about a friend, using "he/she is".',
  }),
  L({
    id: 'en-a1-02', level: 'A1', order: 2, unit: 'Unit 1 · First contact',
    title: 'Daily routine and the present simple',
    objectives: ['Describe your daily routine', 'Use the present simple (I/you/we/they and he/she/it)', 'Tell the time'],
    vocabulary: [
      { term: 'wake up', meaning: 'acordar', example: 'I wake up at 7 o\'clock.' },
      { term: 'have breakfast', meaning: 'tomar café da manhã', example: 'We have breakfast at home.' },
      { term: 'go to work', meaning: 'ir trabalhar', example: 'She goes to work by bus.' },
      { term: 'usually', meaning: 'geralmente', example: 'I usually finish work at six.' },
      { term: 'never', meaning: 'nunca', example: 'He never drinks coffee.' },
      { term: 'go to bed', meaning: 'ir dormir', example: 'They go to bed at 11 p.m.' },
    ],
    grammar: {
      title: 'Present simple: routines',
      explanation: 'Use the present simple for habits and routines. Add -s/-es with he/she/it: I work → she works; I go → he goes; I watch → she watches. Negative: don\'t / doesn\'t + verb. Question: Do/Does + subject + verb?',
      examples: ['I work from Monday to Friday.', 'She doesn\'t eat meat.', 'Do you speak English?', 'What time does he start work?'],
      exercise: [
        { q: 'She ___ to work by car.', options: ['go', 'goes', 'going'], answer: 1 },
        { q: 'I ___ like fish.', options: ['doesn\'t', 'don\'t', 'not'], answer: 1 },
        { q: '___ he work on Saturdays?', options: ['Do', 'Is', 'Does'], answer: 2 },
      ],
    },
    reading: {
      title: 'Marco\'s day',
      text: 'Marco is a chef. He wakes up at 10 a.m. because he works at night. He has breakfast and then he goes to the gym. He starts work at 4 p.m. and finishes at midnight. He never has dinner at home. On Mondays the restaurant is closed, so he visits his parents.',
      questions: [
        { q: 'Why does Marco wake up late?', options: ['He is on holiday', 'He works at night', 'He is tired'], answer: 1 },
        { q: 'What does he do on Mondays?', options: ['Works', 'Goes to the gym', 'Visits his parents'], answer: 2 },
      ],
    },
    listening: {
      title: 'A busy morning',
      script: 'I usually wake up at six thirty. I have a quick shower and I have coffee, but I don\'t have breakfast. I take the train at seven fifteen and I start work at eight.',
      questions: [
        { q: 'What time does the speaker wake up?', options: ['6:30', '7:15', '8:00'], answer: 0 },
        { q: 'How does the speaker go to work?', options: ['By car', 'By train', 'On foot'], answer: 1 },
      ],
    },
    pronunciation: { focus: 'Third person -s: /s/ works, /z/ goes, /ɪz/ watches', tip: 'Say: "She works. He goes. She watches." Notice the extra syllable in "watches".' },
    speaking: {
      repeat: ['I usually wake up at seven.', 'She goes to work by bus.', 'What time do you finish work?', 'He never has breakfast.'],
      prompt: 'Describe your typical weekday from morning to night. Use at least 3 time expressions (at 7, usually, never...).',
    },
    writing: { prompt: 'Describe the routine of someone you live or work with (50-70 words). Use he/she.', minWords: 40 },
    homework: 'Write 5 true sentences about your routine and 5 about a family member (he/she + -s). Review the greetings from Lesson 1 in the Review area.',
  }),

  // ============================ A2 ============================
  L({
    id: 'en-a2-01', level: 'A2', order: 1, unit: 'Unit 2 · Past experiences',
    title: 'Talking about last weekend (past simple)',
    objectives: ['Use the past simple of regular and irregular verbs', 'Ask and answer questions about the past', 'Use time expressions: yesterday, last..., ago'],
    vocabulary: [
      { term: 'last weekend', meaning: 'no último fim de semana', example: 'What did you do last weekend?' },
      { term: 'ago', meaning: 'atrás (tempo)', example: 'I moved here two years ago.' },
      { term: 'go out', meaning: 'sair (para se divertir)', example: 'We went out for dinner on Saturday.' },
      { term: 'stay in', meaning: 'ficar em casa', example: 'I stayed in and watched a film.' },
      { term: 'tired', meaning: 'cansado', example: 'I was really tired after the trip.' },
      { term: 'catch up with', meaning: 'colocar o papo em dia com', example: 'I caught up with an old friend.' },
    ],
    grammar: {
      title: 'Past simple',
      explanation: 'Regular verbs add -ed (work → worked, stay → stayed). Many common verbs are irregular (go → went, have → had, see → saw, buy → bought). Negative and questions use did + base verb: I didn\'t go. Did you go? (never "did you went").',
      examples: ['I visited my grandmother.', 'We didn\'t go to the beach.', 'Did you see the match?', 'She bought a new phone two days ago.'],
      exercise: [
        { q: 'Yesterday we ___ a great film.', options: ['see', 'saw', 'seen'], answer: 1 },
        { q: 'Did you ___ to the party?', options: ['went', 'go', 'goes'], answer: 1 },
        { q: 'I ___ my keys last night.', options: ['lose', 'losed', 'lost'], answer: 2 },
      ],
    },
    reading: {
      title: 'A message from Julia',
      text: 'Hi Sam! How was your weekend? Mine was great. On Saturday I went to the market with my sister and we bought fresh fruit. In the evening I stayed in and cooked a lasagne. On Sunday it rained all day, so I didn\'t go out. I watched three episodes of my favourite series. What did you do?',
      questions: [
        { q: 'Who did Julia go to the market with?', options: ['Sam', 'Her sister', 'Alone'], answer: 1 },
        { q: 'Why didn\'t she go out on Sunday?', options: ['She was tired', 'It rained', 'She was ill'], answer: 1 },
      ],
    },
    listening: {
      title: 'Monday morning chat',
      script: 'Did you have a good weekend? Yes, thanks. I went hiking with some friends on Saturday. We walked for five hours! On Sunday I was so tired that I stayed in bed until noon.',
      questions: [
        { q: 'What did the speaker do on Saturday?', options: ['Went hiking', 'Went shopping', 'Stayed in bed'], answer: 0 },
        { q: 'How long did they walk?', options: ['Three hours', 'Five hours', 'All day'], answer: 1 },
      ],
    },
    pronunciation: { focus: 'The -ed ending: /t/ worked, /d/ stayed, /ɪd/ visited', tip: 'Only add an extra syllable after t or d: wanted, needed. "Worked" is ONE syllable.' },
    speaking: {
      repeat: ['What did you do last weekend?', 'I stayed in and watched a film.', 'We went out for dinner.', 'I didn\'t go to work yesterday.'],
      prompt: 'Tell me about your last weekend: where you went, who with, and what you liked most.',
    },
    writing: { prompt: 'Write an email to a friend about your last weekend (60-80 words). Use at least 5 past simple verbs.', minWords: 50 },
    homework: 'Make a list of 15 irregular verbs you use often (go-went, buy-bought...). Write one sentence about your past week with each of 5 of them.',
  }),
  L({
    id: 'en-a2-02', level: 'A2', order: 2, unit: 'Unit 2 · Past experiences',
    title: 'Comparing things: shopping and choices',
    objectives: ['Use comparative and superlative adjectives', 'Ask for prices and products in a shop', 'Give simple reasons for a choice'],
    vocabulary: [
      { term: 'cheap / expensive', meaning: 'barato / caro', example: 'This jacket is cheaper than that one.' },
      { term: 'How much is it?', meaning: 'Quanto custa?', example: 'Excuse me, how much is this bag?' },
      { term: 'try on', meaning: 'experimentar (roupa)', example: 'Can I try on these shoes?' },
      { term: 'size', meaning: 'tamanho', example: 'Do you have it in a bigger size?' },
      { term: 'refund', meaning: 'reembolso', example: 'I\'d like a refund, please.' },
      { term: 'on sale', meaning: 'em promoção', example: 'Everything is on sale this week.' },
    ],
    grammar: {
      title: 'Comparatives and superlatives',
      explanation: 'Short adjectives: -er / the -est (cheap → cheaper → the cheapest; big → bigger → the biggest). Long adjectives: more / the most (expensive → more expensive → the most expensive). Irregular: good → better → the best; bad → worse → the worst. Use "than" after comparatives. Never "more better".',
      examples: ['The blue phone is cheaper than the black one.', 'This is the best café in town.', 'Online shopping is more convenient than going to the mall.'],
      exercise: [
        { q: 'My car is ___ than yours.', options: ['oldest', 'older', 'more old'], answer: 1 },
        { q: 'It\'s the ___ restaurant in the city.', options: ['most expensive', 'expensivest', 'more expensive'], answer: 0 },
        { q: 'This coffee is ___ than the other one.', options: ['more better', 'better', 'gooder'], answer: 1 },
      ],
    },
    reading: {
      title: 'Choosing a laptop',
      text: 'I needed a new laptop, so I compared two models. The Alpha is lighter and smaller than the Beta, but it is also more expensive. The Beta has a bigger screen and a better battery. In the end I bought the Beta because I work for long hours and the battery is the most important thing for me.',
      questions: [
        { q: 'Which laptop is lighter?', options: ['Alpha', 'Beta', 'They are the same'], answer: 0 },
        { q: 'Why did the writer choose the Beta?', options: ['It was cheaper', 'The battery', 'The colour'], answer: 1 },
      ],
    },
    listening: {
      title: 'In a clothes shop',
      script: 'Excuse me, can I try on this shirt in a medium? Of course, the changing rooms are over there. And how much is it? It\'s thirty pounds, but it\'s on sale today, so it\'s twenty.',
      questions: [
        { q: 'What size does the customer want?', options: ['Small', 'Medium', 'Large'], answer: 1 },
        { q: 'How much is the shirt today?', options: ['£30', '£20', '£25'], answer: 1 },
      ],
    },
    pronunciation: { focus: 'Weak form of "than" /ðən/', tip: 'In fast speech "than" is very short: "cheaper-thən". Practise the linked phrase.' },
    speaking: {
      repeat: ['How much is this?', 'Can I try it on?', 'This one is cheaper than that one.', 'It\'s the best option for me.'],
      prompt: 'Compare two cities, phones or restaurants you know. Which do you prefer and why?',
    },
    writing: { prompt: 'Compare two places where you have lived or worked (60-80 words). Use at least 3 comparatives and 1 superlative.', minWords: 50 },
    homework: 'Write 6 sentences comparing things in your house or office. Use one irregular form (better/worse). Then review last weekend\'s past simple verbs in Review.',
  }),

  // ============================ B1 ============================
  L({
    id: 'en-b1-01', level: 'B1', order: 1, unit: 'Unit 3 · Life and experience',
    title: 'Life experiences: present perfect vs past simple',
    objectives: ['Talk about life experiences with the present perfect', 'Choose between present perfect and past simple', 'Use ever, never, already, yet, for, since'],
    vocabulary: [
      { term: 'Have you ever...?', meaning: 'Você já...? (alguma vez na vida)', example: 'Have you ever been to Japan?' },
      { term: 'so far', meaning: 'até agora', example: 'I\'ve read two chapters so far.' },
      { term: 'achievement', meaning: 'conquista', example: 'Running a marathon was my biggest achievement.' },
      { term: 'look forward to', meaning: 'aguardar ansiosamente', example: 'I\'m looking forward to the trip.' },
      { term: 'get used to', meaning: 'acostumar-se com', example: 'I\'ve got used to working from home.' },
      { term: 'take up', meaning: 'começar (um hobby)', example: 'She has taken up yoga.' },
    ],
    grammar: {
      title: 'Present perfect vs past simple',
      explanation: 'Present perfect (have/has + past participle) connects the past to now: experiences without a specific time (I\'ve been to Chile), unfinished periods (I\'ve lived here for 5 years / since 2020), recent results (I\'ve lost my keys). Past simple is for finished time: I went to Chile in 2019. Common error for Portuguese speakers: "I live here since 2020" → "I\'ve lived here since 2020".',
      examples: ['I\'ve worked here for three years.', 'I started this job in 2022.', 'Have you finished the report yet?', 'She\'s never tried sushi.'],
      exercise: [
        { q: 'I ___ in this company since 2021.', options: ['work', 'have worked', 'worked'], answer: 1 },
        { q: 'We ___ to Rome last summer.', options: ['have gone', 'went', 'have been'], answer: 1 },
        { q: 'Have you ___ been to Asia?', options: ['ever', 'yet', 'already'], answer: 0 },
      ],
    },
    reading: {
      title: 'Starting over at 40',
      text: 'I\'ve always loved animals, but I worked in finance for fifteen years. Two years ago I left my job and went back to university to study veterinary nursing. It hasn\'t been easy: I\'ve had to get used to living on a smaller budget, and I\'ve failed one exam. But I\'ve already done two internships and I\'ve never felt so motivated. I finish my course next spring and I\'m really looking forward to it.',
      questions: [
        { q: 'How long did the writer work in finance?', options: ['Two years', 'Fifteen years', 'Forty years'], answer: 1 },
        { q: 'Which is TRUE?', options: ['The writer has finished the course', 'The writer has done two internships', 'The writer has never failed an exam'], answer: 1 },
        { q: 'How does the writer feel now?', options: ['Very motivated', 'Regretful', 'Bored'], answer: 0 },
      ],
    },
    listening: {
      title: 'A job interview',
      script: 'So, tell me about your experience. Well, I\'ve worked in customer service for six years. I started at a call centre, and then in 2021 I moved to an e-commerce company, where I\'ve led a team of eight people since last year.',
      questions: [
        { q: 'How long has the candidate worked in customer service?', options: ['Six years', 'Eight years', 'Since 2021'], answer: 0 },
        { q: 'What has the candidate done since last year?', options: ['Worked at a call centre', 'Led a team', 'Studied'], answer: 1 },
      ],
    },
    pronunciation: { focus: 'Contracted "have": I\'ve /aɪv/, she\'s /ʃiːz/ (has)', tip: 'In speech, "I have been" becomes "I\'ve bin". Listen for the tiny /v/ — it changes the meaning!' },
    speaking: {
      repeat: ['Have you ever been abroad?', 'I\'ve lived here since 2020.', 'I haven\'t finished it yet.', 'I\'ve never tried it, but I\'d like to.'],
      prompt: 'Talk about one of your biggest achievements: what you did, when, and how it has changed your life since then.',
    },
    writing: { prompt: 'Write a short "About me" profile for a professional network, describing your experience (100-130 words). Use present perfect and past simple correctly.', minWords: 90 },
    homework: 'Write 8 "Have you ever...?" questions and answer them about yourself with details in the past simple ("Yes, I have. I went there in..."). Revisit comparatives in Review.',
  }),
  L({
    id: 'en-b1-02', level: 'B1', order: 2, unit: 'Unit 3 · Life and experience',
    title: 'Plans, predictions and conditionals',
    objectives: ['Talk about plans with going to / present continuous', 'Make predictions with will', 'Use the first conditional for real possibilities'],
    vocabulary: [
      { term: 'deadline', meaning: 'prazo final', example: 'The deadline is next Friday.' },
      { term: 'figure out', meaning: 'descobrir / entender', example: 'We need to figure out a solution.' },
      { term: 'likely / unlikely', meaning: 'provável / improvável', example: 'It\'s likely to rain later.' },
      { term: 'postpone', meaning: 'adiar', example: 'They postponed the meeting.' },
      { term: 'as soon as', meaning: 'assim que', example: 'I\'ll call you as soon as I arrive.' },
      { term: 'unless', meaning: 'a menos que', example: 'We\'ll go unless it rains.' },
    ],
    grammar: {
      title: 'Future forms and the first conditional',
      explanation: 'Going to: plans and intentions (I\'m going to study tonight). Present continuous: fixed arrangements (I\'m meeting Ana at 3). Will: predictions and instant decisions (I think it will work / I\'ll help you). First conditional: if + present, will + verb — never "will" after "if": If it rains, we\'ll stay in (NOT "if it will rain").',
      examples: ['I\'m going to apply for the job.', 'We\'re flying to Lisbon on Friday.', 'If you send it today, they\'ll receive it tomorrow.', 'I won\'t go unless you come with me.'],
      exercise: [
        { q: 'If she ___ early, she\'ll catch the train.', options: ['will leave', 'leaves', 'left'], answer: 1 },
        { q: 'Look at those clouds! It ___ rain.', options: ['is going to', 'will to', 'rains'], answer: 0 },
        { q: 'I ___ my dentist at 4 tomorrow — it\'s booked.', options: ['see', 'am seeing', 'will see'], answer: 1 },
      ],
    },
    reading: {
      title: 'Team update',
      text: 'Hi team, a quick update on the website launch. We\'re going to postpone it by one week because the payment system still has some bugs. The developers are working on it and they think they\'ll fix everything by Wednesday. If the tests go well on Thursday, we\'ll launch next Monday. Unless there are new problems, this will be the final date. I\'ll send another update as soon as I hear from them.',
      questions: [
        { q: 'Why is the launch postponed?', options: ['Design problems', 'Payment system bugs', 'Lack of staff'], answer: 1 },
        { q: 'When will they launch if tests go well?', options: ['Wednesday', 'Thursday', 'Next Monday'], answer: 2 },
      ],
    },
    listening: {
      title: 'Weekend plans',
      script: 'Are you doing anything this weekend? Yes, I\'m visiting my parents on Saturday. And on Sunday I\'m going to finally clean the garage. If the weather\'s nice, I\'ll probably go for a bike ride too.',
      questions: [
        { q: 'What is the fixed arrangement?', options: ['Cleaning the garage', 'Visiting parents', 'A bike ride'], answer: 1 },
        { q: 'When will the speaker go for a bike ride?', options: ['Definitely on Sunday', 'If the weather is nice', 'On Saturday morning'], answer: 1 },
      ],
    },
    pronunciation: { focus: '"Going to" → /ˈɡʌnə/ in fast informal speech', tip: 'You will hear "I\'m gonna..." a lot. Understand it, but write "going to" in formal texts.' },
    speaking: {
      repeat: ['I\'m going to start a new course.', 'If I finish early, I\'ll call you.', 'We\'re meeting the client on Tuesday.', 'I don\'t think it will be a problem.'],
      prompt: 'Describe your plans for the next 6 months and one thing that will happen if everything goes well.',
    },
    writing: { prompt: 'Write an email to your manager explaining a delay and your new plan (100-150 words). Use going to, will and a first conditional.', minWords: 90 },
    homework: 'Write your personal English-learning plan for the next month: 3 goals (going to), 2 predictions (will) and 2 conditions (if...). Practise "Have you ever" questions aloud.',
  }),

  // ============================ B2 ============================
  L({
    id: 'en-b2-01', level: 'B2', order: 1, unit: 'Unit 4 · Debate and opinion',
    title: 'Expressing and defending opinions',
    objectives: ['Structure an argument with clear linkers', 'Express agreement, partial agreement and disagreement politely', 'Use hedging language to sound less direct'],
    vocabulary: [
      { term: 'on the other hand', meaning: 'por outro lado', example: 'It\'s cheaper. On the other hand, it\'s slower.' },
      { term: 'to a certain extent', meaning: 'até certo ponto', example: 'I agree with you to a certain extent.' },
      { term: 'drawback', meaning: 'desvantagem', example: 'The main drawback is the cost.' },
      { term: 'whereas', meaning: 'enquanto (contraste)', example: 'I prefer mornings, whereas she prefers evenings.' },
      { term: 'it could be argued that', meaning: 'pode-se argumentar que', example: 'It could be argued that the policy failed.' },
      { term: 'take into account', meaning: 'levar em conta', example: 'We must take the costs into account.' },
    ],
    grammar: {
      title: 'Linkers of contrast, addition and consequence',
      explanation: 'Contrast: although/even though + clause; despite/in spite of + noun or -ing; however (new sentence); whereas (comparing two facts). Addition: moreover, furthermore, in addition. Consequence: therefore, as a result, consequently. Common error: "Despite it was late" → "Despite it being late" / "Although it was late".',
      examples: ['Although the plan is ambitious, it is achievable.', 'Despite the high costs, the project continued.', 'Sales fell. As a result, the company cut jobs.', 'Remote work saves time; however, it can feel isolating.'],
      exercise: [
        { q: '___ the rain, the event was a success.', options: ['Although', 'Despite', 'However'], answer: 1 },
        { q: 'The plan is risky. ___, it could be very profitable.', options: ['However', 'Despite', 'Whereas'], answer: 0 },
        { q: '___ he was tired, he finished the report.', options: ['In spite of', 'Even though', 'Therefore'], answer: 1 },
      ],
    },
    reading: {
      title: 'Should cities ban cars from the centre?',
      text: 'Supporters of car-free city centres argue that they reduce pollution and make streets safer and more pleasant. Furthermore, local shops often benefit from increased foot traffic. Critics, on the other hand, point out that such bans can penalise people with reduced mobility and those who live far from public transport. While these concerns are valid, many cities have shown that the drawbacks can be minimised through good planning, such as better bus networks and exemptions for disabled drivers. Therefore, the question is not so much whether to reduce car use, but how to do it fairly.',
      questions: [
        { q: 'What benefit for shops is mentioned?', options: ['Lower rents', 'More people walking past', 'Fewer deliveries'], answer: 1 },
        { q: 'What is the writer\'s conclusion?', options: ['Car bans should be avoided', 'The issue is how to reduce car use fairly', 'Critics are completely wrong'], answer: 1 },
        { q: '"Drawbacks" is closest in meaning to:', options: ['disadvantages', 'benefits', 'rules'], answer: 0 },
      ],
    },
    listening: {
      title: 'A meeting disagreement',
      script: 'I see where you\'re coming from, and to a certain extent I agree. However, I\'m not sure that hiring two more people is the best solution right now. It might be worth looking at automating some of the reporting first, and then we can review the situation in three months.',
      questions: [
        { q: 'What does the speaker suggest first?', options: ['Hiring two people', 'Automating reporting', 'Cancelling the project'], answer: 1 },
        { q: 'How does the speaker disagree?', options: ['Rudely', 'Politely, with partial agreement', 'They don\'t disagree'], answer: 1 },
      ],
    },
    pronunciation: { focus: 'Intonation for polite disagreement', tip: 'Use a fall-rise on "I see your point..." to signal a "but" is coming. A flat tone can sound rude in English.' },
    speaking: {
      repeat: ['I see where you\'re coming from, but...', 'To a certain extent, I agree.', 'It might be worth considering another option.', 'That\'s a fair point; however, we should take the costs into account.'],
      prompt: 'Give your opinion on this topic for 1-2 minutes: "Companies should adopt a four-day working week." Present one counter-argument and respond to it.',
    },
    writing: { prompt: 'Opinion essay (180-220 words): "Working from home is better than working in an office." Use at least 5 different linkers and include a counter-argument.', minWords: 170 },
    homework: 'Find a short news article in English (BBC or VOA), underline every linker, and write a 5-sentence summary using three of them. Review B1 conditionals in Review.',
  }),
  L({
    id: 'en-b2-02', level: 'B2', order: 2, unit: 'Unit 4 · Debate and opinion',
    title: 'Regrets and hypotheses: second and third conditionals',
    objectives: ['Talk about imaginary situations (2nd conditional)', 'Talk about past regrets (3rd conditional, I wish, should have)', 'Mix conditionals for past-present links'],
    vocabulary: [
      { term: 'in hindsight', meaning: 'olhando para trás / em retrospecto', example: 'In hindsight, I should have accepted the offer.' },
      { term: 'turn down', meaning: 'recusar', example: 'She turned down the job.' },
      { term: 'regret', meaning: 'arrepender-se', example: 'I regret not studying abroad.' },
      { term: 'make the most of', meaning: 'aproveitar ao máximo', example: 'Make the most of your free time.' },
      { term: 'a turning point', meaning: 'um ponto de virada', example: 'That trip was a turning point in my life.' },
      { term: 'had I known', meaning: 'se eu soubesse (formal)', example: 'Had I known, I would have helped.' },
    ],
    grammar: {
      title: '2nd, 3rd and mixed conditionals; wish / should have',
      explanation: '2nd: if + past, would + verb (unreal present/future): If I had more time, I would learn Italian. 3rd: if + past perfect, would have + participle (unreal past): If I had studied, I would have passed. Mixed: If I had taken that job, I would be living in Dublin now. Regrets: I wish I had + participle; I should have + participle.',
      examples: ['If I were you, I would talk to her.', 'If we had left earlier, we wouldn\'t have missed the flight.', 'I wish I had saved more money.', 'You should have told me!'],
      exercise: [
        { q: 'If I ___ rich, I would travel the world.', options: ['am', 'were', 'had been'], answer: 1 },
        { q: 'If she had asked, I ___ her.', options: ['would help', 'would have helped', 'helped'], answer: 1 },
        { q: 'I wish I ___ that email. It was a mistake.', options: ['didn\'t send', 'hadn\'t sent', 'don\'t send'], answer: 1 },
      ],
    },
    reading: {
      title: 'The job I turned down',
      text: 'Five years ago I was offered a position in Singapore. It was an incredible opportunity, but I turned it down because I didn\'t want to leave my family. In hindsight, I sometimes wonder what would have happened if I had accepted. I would probably be earning more now, and my English would be much better. But if I had gone, I wouldn\'t have met my partner, and I wouldn\'t have started my own business. So, do I regret it? Not really. I just wish I had made the decision with more information.',
      questions: [
        { q: 'Why did the writer refuse the job?', options: ['Low salary', 'Family', 'Bad English'], answer: 1 },
        { q: 'What does the writer regret?', options: ['Not going', 'Not having enough information', 'Starting a business'], answer: 1 },
      ],
    },
    listening: {
      title: 'Missed opportunity',
      script: 'I can\'t believe we lost the client. If we had answered their email on time, they wouldn\'t have gone to our competitor. We really should have set up an alert for urgent messages. If we had that system now, this wouldn\'t happen again.',
      questions: [
        { q: 'Why did they lose the client?', options: ['Price', 'They answered too late', 'Bad product'], answer: 1 },
        { q: 'What should they have done?', options: ['Set up an alert', 'Lowered prices', 'Hired more staff'], answer: 0 },
      ],
    },
    pronunciation: { focus: '"Would have" → /ˈwʊdəv/ ("woulda")', tip: 'In speech, "would have" is reduced. Never write "would of" — it is a common native-speaker spelling error.' },
    speaking: {
      repeat: ['If I were you, I\'d accept the offer.', 'If I had known, I would have helped.', 'I wish I had started earlier.', 'We should have planned it better.'],
      prompt: 'Talk about a decision in your life that was a turning point. What would be different now if you had chosen differently?',
    },
    writing: { prompt: 'Write a reflective text (180-220 words) about a decision you regret or are glad you made. Use 2nd, 3rd and mixed conditionals and "I wish".', minWords: 170 },
    homework: 'Write 6 sentences about "what if" scenarios in your career (3 unreal present, 3 unreal past). Then re-read your opinion essay from last lesson and improve 3 sentences.',
  }),

  // ============================ C1 ============================
  L({
    id: 'en-c1-01', level: 'C1', order: 1, unit: 'Unit 5 · Precision and nuance',
    title: 'Emphasis: inversion and cleft sentences',
    objectives: ['Add emphasis with negative inversion', 'Use cleft sentences (What I need is...; It was X that...)', 'Adapt register for formal writing and presentations'],
    vocabulary: [
      { term: 'under no circumstances', meaning: 'em nenhuma circunstância', example: 'Under no circumstances should you share your password.' },
      { term: 'seldom', meaning: 'raramente (formal)', example: 'Seldom have I seen such commitment.' },
      { term: 'to underpin', meaning: 'sustentar / embasar', example: 'Trust underpins every good partnership.' },
      { term: 'to bear in mind', meaning: 'ter em mente', example: 'Bear in mind that deadlines are tight.' },
      { term: 'compelling', meaning: 'convincente / irresistível', example: 'She made a compelling case for change.' },
      { term: 'to shed light on', meaning: 'esclarecer', example: 'The study sheds light on consumer habits.' },
    ],
    grammar: {
      title: 'Negative inversion and cleft sentences',
      explanation: 'After negative or restrictive adverbials at the start of a sentence, invert subject and auxiliary: Never have I..., Not only did she..., Rarely do we..., Only then did I realise..., No sooner had we arrived than... Cleft sentences focus information: What really matters is the outcome. It was the CEO who approved it. All I want is a clear answer.',
      examples: ['Not only did they miss the deadline, but they also exceeded the budget.', 'Only after the audit did we understand the problem.', 'What surprised me most was the lack of communication.', 'It\'s the details that make the difference.'],
      exercise: [
        { q: 'Rarely ___ such a well-written report.', options: ['I have read', 'have I read', 'I read'], answer: 1 },
        { q: 'No sooner ___ than the phone rang.', options: ['had I sat down', 'I had sat down', 'I sat down'], answer: 0 },
        { q: '___ I need is more time.', options: ['That', 'What', 'Which'], answer: 1 },
      ],
    },
    reading: {
      title: 'Leadership in uncertain times',
      text: 'Seldom has the role of leadership been scrutinised as intensely as it is today. What employees increasingly expect is not a leader with all the answers, but one who is willing to admit uncertainty while setting a clear direction. It is precisely this combination of humility and decisiveness that underpins trust. Not only does transparency reduce anxiety during periods of change, it also encourages people to raise problems early, before they escalate. Bear in mind, however, that transparency without a plan can be counterproductive: only when information is paired with action does it truly reassure.',
      questions: [
        { q: 'According to the text, employees expect leaders to...', options: ['have all the answers', 'admit uncertainty but give direction', 'avoid sharing information'], answer: 1 },
        { q: 'When can transparency be counterproductive?', options: ['When it lacks a plan', 'When it is too frequent', 'Never'], answer: 0 },
        { q: '"Underpins" is closest to:', options: ['undermines', 'supports', 'replaces'], answer: 1 },
      ],
    },
    listening: {
      title: 'Opening a presentation',
      script: 'What I\'d like to do today is walk you through three findings from our customer research. Not only do they challenge some of our assumptions, they also point to a significant opportunity. And it\'s the third finding, in particular, that I\'d ask you to bear in mind when we discuss next year\'s budget.',
      questions: [
        { q: 'How many findings will be presented?', options: ['Two', 'Three', 'Four'], answer: 1 },
        { q: 'Which finding is most relevant for the budget?', options: ['The first', 'The second', 'The third'], answer: 2 },
      ],
    },
    pronunciation: { focus: 'Contrastive stress', tip: 'Stress the word that carries new or contrasting information: "It was the CEO who approved it (not the manager)."' },
    speaking: {
      repeat: ['What I\'d like to focus on today is...', 'Not only does it save time, it also reduces errors.', 'Only then did we realise the scale of the problem.', 'It\'s the implementation that worries me.'],
      prompt: 'Give a 2-minute presentation opening on a topic from your work. Use at least one cleft sentence and one inversion.',
    },
    writing: { prompt: 'Write a formal report (220-260 words) proposing three measures to improve employee wellbeing. Include at least two inversions and two cleft sentences.', minWords: 200 },
    homework: 'Watch a TED talk of your choice with the transcript on. Note 5 sentences that use emphasis, then rewrite 5 of your own sentences from previous writing tasks using inversion or clefts.',
  }),
  L({
    id: 'en-c1-02', level: 'C1', order: 2, unit: 'Unit 5 · Precision and nuance',
    title: 'Collocations and hedging in academic & professional writing',
    objectives: ['Use strong collocations instead of literal translations', 'Hedge claims appropriately (tend to, arguably, it would appear)', 'Paraphrase and summarise sources'],
    vocabulary: [
      { term: 'to raise awareness', meaning: 'conscientizar', example: 'The campaign aims to raise awareness of mental health.' },
      { term: 'to meet a deadline', meaning: 'cumprir um prazo', example: 'We worked late to meet the deadline.' },
      { term: 'a sharp increase', meaning: 'um aumento acentuado', example: 'There was a sharp increase in costs.' },
      { term: 'arguably', meaning: 'possivelmente / pode-se dizer', example: 'It is arguably the best solution available.' },
      { term: 'to draw a conclusion', meaning: 'tirar uma conclusão', example: 'It is too early to draw conclusions.' },
      { term: 'to pose a threat', meaning: 'representar uma ameaça', example: 'Cyber attacks pose a serious threat.' },
    ],
    grammar: {
      title: 'Hedging and collocations',
      explanation: 'Academic and professional English avoids absolute claims. Use modal verbs (may, might, could), verbs (tend to, appear to, seem to, suggest), adverbs (arguably, largely, relatively) and phrases (to some extent, it would appear that). Collocations: make a decision (not "take" in BrE formal), do research, pay attention, reach an agreement, conduct a survey, play a key role. Translating literally from Portuguese ("make a question", "realise a meeting") sounds unnatural.',
      examples: ['The data suggest that remote workers tend to be more productive.', 'This may be partly due to fewer interruptions.', 'The findings appear to confirm our hypothesis.', 'We conducted a survey of 500 employees.'],
      exercise: [
        { q: 'We need to ___ a decision by Friday.', options: ['do', 'make', 'realise'], answer: 1 },
        { q: 'The study ___ that sleep affects memory.', options: ['proves definitely', 'suggests', 'tells'], answer: 1 },
        { q: 'They ___ a survey of 300 customers.', options: ['made', 'conducted', 'realised'], answer: 1 },
      ],
    },
    reading: {
      title: 'Summary of a study',
      text: 'A recent study of 2,000 adults suggests that learning a second language in adulthood may have measurable cognitive benefits. Participants who studied a language for at least three hours a week over six months tended to perform better on attention tasks than a control group. However, the authors caution against drawing firm conclusions: the effect was relatively small, and it would appear that motivation, rather than the language itself, plays a key role. Arguably, the most important finding is that consistency matters more than intensity.',
      questions: [
        { q: 'What do the authors warn against?', options: ['Studying too much', 'Drawing firm conclusions', 'Using a control group'], answer: 1 },
        { q: 'What is arguably the most important finding?', options: ['Intensity matters most', 'Consistency matters more than intensity', 'Only children benefit'], answer: 1 },
        { q: 'Which word is a hedging device?', options: ['measurable', 'tended', 'adults'], answer: 1 },
      ],
    },
    listening: {
      title: 'Discussing results',
      script: 'I\'d be careful about saying the campaign caused the increase in sales. What the data seem to show is a correlation. There may well be other factors at play, such as the seasonal effect, so I\'d suggest we conduct a proper A/B test before we draw any conclusions.',
      questions: [
        { q: 'What does the speaker say the data show?', options: ['Causation', 'A correlation', 'No relationship'], answer: 1 },
        { q: 'What does the speaker recommend?', options: ['An A/B test', 'A bigger campaign', 'Stopping sales'], answer: 0 },
      ],
    },
    pronunciation: { focus: 'Word stress in academic words', tip: 'aNAlysis, anaLYtical, hyPOthesis, signiFIcant, CONtext. Check doubtful words on Cambridge Dictionary or YouGlish.' },
    speaking: {
      repeat: ['The data seem to suggest that...', 'It would appear that this is largely due to...', 'I\'d be careful about drawing conclusions.', 'Arguably, consistency matters more than intensity.'],
      prompt: 'Summarise a trend in your industry in 2 minutes, hedging your claims appropriately and citing at least one source or piece of data.',
    },
    writing: { prompt: 'Write a 220-260 word summary of an article or report relevant to your field, paraphrasing (not copying) and using at least 5 hedging devices and 5 strong collocations.', minWords: 200 },
    homework: 'Build a personal list of 20 collocations you need for work. Write each in a sentence. Review inversion from the previous lesson in Review.',
  }),

  // ============================ C2 ============================
  L({
    id: 'en-c2-01', level: 'C2', order: 1, unit: 'Unit 6 · Mastery',
    title: 'Idiomatic and figurative language',
    objectives: ['Understand and use idioms naturally and appropriately', 'Interpret implied meaning, irony and understatement', 'Choose between near-synonyms with precision'],
    vocabulary: [
      { term: 'to tread carefully', meaning: 'agir com cautela', example: 'You\'ll need to tread carefully with the board.' },
      { term: 'a double-edged sword', meaning: 'faca de dois gumes', example: 'Fame can be a double-edged sword.' },
      { term: 'to pay lip service to', meaning: 'apoiar só da boca pra fora', example: 'They pay lip service to diversity.' },
      { term: 'perfunctory', meaning: 'feito por obrigação, superficial', example: 'He gave a perfunctory nod.' },
      { term: 'to split hairs', meaning: 'ser excessivamente detalhista', example: 'Let\'s not split hairs over the wording.' },
      { term: 'not exactly', meaning: 'nem um pouco (ironia/eufemismo)', example: 'It wasn\'t exactly a success.' },
    ],
    grammar: {
      title: 'Understatement, irony and register',
      explanation: 'Highly proficient users notice what is NOT said. British English in particular uses understatement ("It\'s not ideal" = it\'s bad), litotes ("not unlike", "not without merit") and distancing phrases ("Far be it from me to...", "With all due respect..."). Idioms must match register: "kick the bucket" is informal; in a report, write "die" or "pass away".',
      examples: ['With all due respect, I think you\'ve misunderstood the brief. (= strong disagreement)', 'The results were not without interest. (= somewhat interesting)', 'Far be it from me to interfere, but... (= I am about to interfere)'],
      exercise: [
        { q: '"It\'s not the best idea I\'ve heard" most likely means:', options: ['It\'s a great idea', 'It\'s a bad idea', 'It\'s the best idea'], answer: 1 },
        { q: 'Which is appropriate in a formal report?', options: ['The project went belly-up', 'The project failed', 'The project bit the dust'], answer: 1 },
        { q: '"Not unlike" means:', options: ['completely different', 'quite similar', 'opposite'], answer: 1 },
      ],
    },
    reading: {
      title: 'An editorial',
      text: 'The company\'s new sustainability pledge is, on the face of it, not without merit. Yet one cannot help noticing that its targets are conveniently set for a date when most of the current board will have long since retired. Far be it from us to question the sincerity of those involved, but a pledge that demands nothing of its authors is, at best, a double-edged sword: it buys goodwill today while deferring the cost to someone else tomorrow.',
      questions: [
        { q: 'What is the writer\'s real attitude to the pledge?', options: ['Enthusiastic', 'Sceptical', 'Neutral'], answer: 1 },
        { q: '"Far be it from us to question..." is an example of:', options: ['sincere praise', 'ironic distancing', 'an apology'], answer: 1 },
        { q: 'Why is the pledge a "double-edged sword"?', options: ['It is expensive now', 'It brings goodwill now but defers costs', 'It has two authors'], answer: 1 },
      ],
    },
    listening: {
      title: 'Office understatement',
      script: 'How did the presentation go? Well, let\'s just say it wasn\'t exactly my finest hour. The projector died, I forgot the client\'s name, and the CEO left halfway through. But apart from that, it went swimmingly.',
      questions: [
        { q: 'How did the presentation really go?', options: ['Very well', 'Very badly', 'It was cancelled'], answer: 1 },
        { q: '"It went swimmingly" is used:', options: ['literally', 'ironically', 'as a complaint about water'], answer: 1 },
      ],
    },
    pronunciation: { focus: 'Prosody of irony', tip: 'Irony is often marked by exaggerated or flat intonation and a pause before the key word. Shadow the listening script, copying the rhythm.' },
    speaking: {
      repeat: ['Let\'s just say it wasn\'t exactly a success.', 'With all due respect, I see it differently.', 'It\'s a double-edged sword.', 'Far be it from me to interfere, but...'],
      prompt: 'Tell a short story about a work situation that went wrong, using understatement and at least two idioms appropriately.',
    },
    writing: { prompt: 'Write an opinion column (280-320 words) on a current issue, using irony or understatement at least twice while keeping a coherent argument.', minWords: 260 },
    homework: 'Read an editorial in a quality newspaper. Identify 3 examples of implied meaning and explain what is really meant. Rewrite one of your C1 texts in a more nuanced register.',
  }),
  L({
    id: 'en-c2-02', level: 'C2', order: 2, unit: 'Unit 6 · Mastery',
    title: 'Advanced cohesion: nominalisation and reference',
    objectives: ['Use nominalisation for concise, formal writing', 'Maintain cohesion with reference, substitution and ellipsis', 'Edit your own texts for concision'],
    vocabulary: [
      { term: 'the implementation of', meaning: 'a implementação de', example: 'The implementation of the policy was delayed.' },
      { term: 'the former / the latter', meaning: 'o primeiro / o último (mencionado)', example: 'Of the two options, the latter is cheaper.' },
      { term: 'to streamline', meaning: 'simplificar / tornar eficiente', example: 'We streamlined the approval process.' },
      { term: 'hence', meaning: 'daí / portanto (formal)', example: 'Costs rose; hence the price increase.' },
      { term: 'notwithstanding', meaning: 'não obstante', example: 'Notwithstanding these issues, the project succeeded.' },
      { term: 'to warrant', meaning: 'justificar / merecer', example: 'The results warrant further research.' },
    ],
    grammar: {
      title: 'Nominalisation, substitution and ellipsis',
      explanation: 'Nominalisation turns verbs/adjectives into nouns to pack information: "Because prices increased rapidly, people bought less" → "The rapid increase in prices led to a fall in consumption." Cohesion: refer back with this/these + summarising noun (this decision, these findings), substitute with one/do so, and omit repeated words (ellipsis): "Some agreed; others didn\'t [agree]."',
      examples: ['The failure to communicate the changes caused confusion.', 'This oversight was costly.', 'We asked them to review the contract, and they did so promptly.', 'Of the two proposals, the former is more ambitious.'],
      exercise: [
        { q: 'Best nominalisation of "They decided to close the factory":', options: ['The decision to close the factory', 'Deciding close factory', 'The deciding of closing'], answer: 0 },
        { q: 'They asked us to leave, and we ___.', options: ['did so', 'did it so', 'so did'], answer: 0 },
        { q: 'Plan A is cheap; plan B is fast. ___ is better for tight deadlines.', options: ['The former', 'The latter', 'The one'], answer: 1 },
      ],
    },
    reading: {
      title: 'Policy brief extract',
      text: 'The introduction of flexible working hours in 2023 resulted in a marked reduction in absenteeism. This improvement, notwithstanding certain coordination challenges, warrants the extension of the scheme to all departments. Two options have been considered: a phased rollout and an immediate adoption. While the latter would maximise short-term gains, the former allows for the streamlining of procedures and the gradual resolution of scheduling conflicts; hence our recommendation of a phased approach.',
      questions: [
        { q: 'Which option is recommended?', options: ['Immediate adoption', 'Phased rollout', 'Ending the scheme'], answer: 1 },
        { q: '"This improvement" refers to:', options: ['coordination challenges', 'reduced absenteeism', 'the departments'], answer: 1 },
        { q: '"The latter" refers to:', options: ['phased rollout', 'immediate adoption', 'flexible hours'], answer: 1 },
      ],
    },
    listening: {
      title: 'Editing feedback',
      script: 'Your draft is strong, but it\'s wordy in places. Instead of "because the company did not plan carefully, it lost money", try "poor planning led to financial losses". Fewer words, more impact. And watch the repetition in paragraph two — you can just say "this approach" rather than repeating the whole phrase.',
      questions: [
        { q: 'What is the main criticism?', options: ['Too informal', 'Too wordy', 'Too short'], answer: 1 },
        { q: 'What technique is recommended?', options: ['Nominalisation and reference', 'More idioms', 'Longer sentences'], answer: 0 },
      ],
    },
    pronunciation: { focus: 'Chunking and pausing in long formal sentences', tip: 'Read the policy brief aloud, pausing at each clause boundary. Stress the head noun of each nominal group: the in-TRO-duction of FLEX-ible HOURS.' },
    speaking: {
      repeat: ['The introduction of the scheme led to a marked improvement.', 'Of the two options, the latter is more cost-effective.', 'These findings warrant further investigation.', 'Notwithstanding these challenges, we remain on track.'],
      prompt: 'Brief a senior colleague in 2 minutes on a decision your team must make, comparing two options and recommending one.',
    },
    writing: { prompt: 'Write a policy brief or executive summary (280-320 words) recommending a course of action. Use nominalisation, the former/the latter and at least 3 reference devices.', minWords: 260 },
    homework: 'Take your longest previous writing and cut it by 25% without losing content, using nominalisation and ellipsis. Submit both versions in the Writing Lab and compare the feedback.',
  }),
];
