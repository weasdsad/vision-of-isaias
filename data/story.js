/* The frame of the game: threads, the three books, preface and epilogue.

   Rule for all prose in the data files:
     {{6:3}}                 quotes a whole verse of Isaias
     {{6:3|Holy, holy}}      quotes part of a verse; the words must stand in that verse
     {{4 Kings 16:7|...}}    the same for another book
   tools/check_story.js verifies every quotation against the Douay-Rheims text.
   Anything not inside {{ }} is the game's own narration and is shown in a different type. */
window.STORY = {

  title: 'The Vision of Isaias',
  subtitle: 'Three prophets, one scroll',

  /* The seven threads that run through the three books. */
  threads: {
    holy:     { name: 'The Holy One',      motto: '6:3',   frag: 'Holy, holy, holy',                      color: '#b08a2e' },
    justice:  { name: 'Judgment',          motto: '1:17',  frag: 'seek judgment, relieve the oppressed', color: '#8c2f25' },
    faith:    { name: 'Faith',             motto: '7:9',   frag: 'If you will not believe, you shall not continue', color: '#2f5d8c' },
    emmanuel: { name: 'Emmanuel',          motto: '7:14',  frag: 'his name shall be called Emmanuel',     color: '#6b3f8f' },
    servant:  { name: 'The Servant',       motto: '42:1',  frag: 'Behold my servant',                     color: '#7a4a2a' },
    comfort:  { name: 'Comfort',           motto: '40:1',  frag: 'Be comforted, be comforted, my people', color: '#3f7f5f' },
    nations:  { name: 'All Nations',       motto: '56:7',  frag: 'the house of prayer, for all nations',  color: '#b5651d' }
  },

  /* The golden thread: a name of God that binds the three books together. */
  golden: { phrase: 'Holy One of Israel', label: 'the Holy One of Israel' },

  preface: [
    { kicker: 'Before you set out', title: 'One Scroll', body: [
      `The Book of Isaias is one scroll of sixty-six chapters. The Church reads it whole, as the word of God, and no prophet is heard more often at Mass.`,
      `Readers have long noticed that the book speaks from three moments in the history of Israel, generations apart. Most scholars now hold that it grew from three prophets within one tradition:`,
      `• Isaias, the son of Amos, in Jerusalem, about 740–700 B.C. (chapters 1–39);`,
      `• a prophet of the captivity in Babylon, about 550–538 B.C., whose name is not recorded (chapters 40–55);`,
      `• a prophet of the return to Jerusalem, after 538 B.C., also unnamed (chapters 56–66).`
    ] },
    { kicker: 'Before you set out', title: 'Three Hands', body: [
      `This game follows that view, and lets you walk as each of the three in turn. It is a way of reading and not a ruling. The older view, that Isaias the son of Amos wrote the whole book, is the one that Bishop Challoner's notes to the Douay-Rheims Bible assume; the Church has made no definition about who held the pen.`,
      `Whoever held it, one name of God runs through all sixty-six chapters and is hardly found anywhere else in Scripture: the Holy One of Israel. It is written in gold in your scroll. Watch for it.`
    ] },
    { kicker: 'Before you set out', title: 'The Rule of the Game', body: [
      `{{55:11|So shall my word be, which shall go forth from my mouth}}`,
      `Every word of Scripture in this game is given, with its chapter and verse, from the Douay-Rheims Bible in Bishop Challoner's revision of 1749–1752, as it was typed out for Project Gutenberg. Where that typing was touched, and where it was left alone, is told under Sources and credits. Scripture is always set in this upright letter and this dark ink.`,
      `Everything else is set in this slanting letter: a few lines of history from the Books of Kings, Paralipomenon and Esdras, to say where and when. Nothing is put into a prophet's mouth that Scripture does not give him.`,
      `Scripture places Isaias in Jerusalem and Juda. His oracles on Babylon, Egypt and the other nations are things that he saw. So within Juda you walk in the body; beyond it you walk in vision.`
    ] },
    { kicker: 'Before you set out', title: 'How to Walk', body: [
      `Tap or click the map, and you walk there. Drag to look about; scroll or pinch to draw near.`,
      `Where a lamp burns, the word of the Lord is waiting. Go to it, and write it into the scroll.`,
      `The scroll, at the top of the screen, keeps everything you have written and shows where the word still waits. The eye beside it lifts your sight to the far nations.`
    ] }
  ],

  acts: [
    {
      id: 1, numeral: 'I', name: 'The Prophet of Jerusalem', who: 'Isaias, the son of Amos', span: 'about 740–700 B.C.',
      chapters: [1, 39], start: { map: 'city', at: [1196, 575] }, first: 'call', last: 'envoys', ruined: false,
      music: ['kyrie_byrd', 'pater_noster', 'kyrie_palestrina', 'veni_emmanuel', 'kyrie_xi', 'agnus_palestrina'],
      visionMusic: ['dies_irae'],
      intro: [
        { kicker: 'Book the First · Isaias 1–39', title: 'The Prophet of Jerusalem', body: [
          `{{1:1}}`,
          `You are Isaias. For forty years, under four kings, you will speak in this one city, while the empire of the Assyrians swallows the kingdoms round about.`,
          `It begins in the temple, in the year that king Ozias died.`
        ] }
      ],
      outro: [
        { kicker: 'The end of the first book', title: 'The Testimony Is Bound Up', body: [
          `Here the words of Isaias the son of Amos end. An old tradition, set down in the preface to his book in the Douay-Rheims Bible, tells that he died a martyr under king Manasses.`,
          `He had written what he saw: {{30:8}}`,
          `And he had given it to those who would keep it: {{8:16}}`
        ] },
        { kicker: 'A hundred years and more', title: 'The Days Came', body: [
          `The Assyrians did not take Jerusalem. What Isaias had told Ezechias came to pass under another empire. Nabuchodonosor king of Babylon besieged the city, and his general came into it:`,
          `{{4 Kings 25:9}}`,
          `The people were carried away to Babylon. Someone carried the scroll.`
        ] }
      ]
    },
    {
      id: 2, numeral: 'II', name: 'The Prophet of the Captivity', who: 'a voice among the captives', span: 'about 550–538 B.C.',
      chapters: [40, 55], start: { map: 'world', at: [44.70, 32.46] }, first: 'voice', last: 'thirst', ruined: true,
      music: ['kyrie_palestrina', 'agnus_palestrina', 'rorate_caeli', 'kyrie_byrd', 'pater_noster'],
      visionMusic: ['rorate_introit', 'dies_irae'],
      intro: [
        { kicker: 'Book the Second · Isaias 40–55', title: 'The Prophet of the Captivity', body: [
          `{{Psalms 136:1}}`,
          `Some fifty years have passed in Babylon. A new voice rises among the captives. Scripture does not record his name; his words were written into the scroll of Isaias, and scholars call him the Second Isaias.`,
          `You are that voice. Your calling is told in a single line: {{40:6|The voice of one, saying: Cry. And I said: What shall I cry?}}`,
          `The road home is long. It begins beside the waters of Babylon.`
        ] }
      ],
      outro: [
        { kicker: 'The end of the second book', title: 'The Scroll Comes Home', body: [
          `The captives who came up from Babylon found the city in heaps. In the second year of their coming they laid the foundation of the temple of the Lord, and the ancients who had seen the former house wept aloud, while many others shouted for joy:`,
          `{{1 Esdras 3:13}}`,
          `The prophet of the captivity is heard no more. The scroll is still open.`
        ] }
      ]
    },
    {
      id: 3, numeral: 'III', name: 'The Prophet of the Return', who: 'a voice among those who came home', span: 'after 538 B.C.',
      chapters: [56, 66], start: { map: 'city', at: [1150, 1060] }, first: 'spirit', last: 'throne', ruined: true,
      music: ['veni_sancte', 'kyrie_palestrina', 'haec_dies', 'pater_noster', 'agnus_byrd', 'victimae'],
      visionMusic: ['dies_irae'],
      intro: [
        { kicker: 'Book the Third · Isaias 56–66', title: 'The Prophet of the Return', body: [
          `The joy of the return did not last. The harvests were poor, creditors pressed their debtors, and for years the house of the Lord lay unfinished. {{Aggeus 1:4}}`,
          `A third voice takes up the scroll. He too is unnamed; scholars call him the Third Isaias. He knows the words of both who went before him, and he speaks to a people who are home, and disappointed.`,
          `You are that voice.`
        ] }
      ],
      outro: []
    }
  ],

  /* After the third book: what became of the scroll.  ['read', book, from, to] shows Scripture. */
  epilogue: [
    { kicker: 'Afterwards', title: 'The Scroll Is Carried On', steps: [
      ['say', `The three prophets are silent. The scroll they wrote is copied and recopied, and read aloud on the sabbath, for five hundred years. Then, in a village of Galilee:`],
      ['read', 'Luke', '4:16', '4:21']
    ] },
    { kicker: 'Afterwards', title: 'On the Road to Gaza', steps: [
      ['say', `A few years later a traveller is going home from Jerusalem by the desert road, reading as he rides.`],
      ['read', 'Acts', '8:27', '8:35']
    ] },
    { kicker: 'Afterwards', title: 'At Every Altar', steps: [
      ['say', `And at every Mass, in every tongue, the Church sings what Isaias heard in the temple in the year that king Ozias died.`],
      ['read', 'Isaias', '6:3', '6:3'],
      ['read', 'Apocalypse', '4:8', '4:8'],
      ['say', `Of Isaias himself the Scripture says:`],
      ['read', 'Ecclesiasticus', '48:27', '48:28']
    ] }
  ],

  nodes: []
};
