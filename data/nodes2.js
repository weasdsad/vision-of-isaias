/* Book the Second: the prophet of the captivity (chapters 40-55).
   Scripture gives no name, no place and no story for this prophet.  The places below
   are tied to the words wherever the words allow it; where they do not, the note says so. */
(function () {
  var N = window.STORY.nodes;
  var A = 2;

  N.push({
    id: 'voice', act: A, map: 'world', at: [44.62, 32.47], mode: 'body', icon: 'river', thread: 'comfort', spine: true,
    place: 'By the Rivers of Babylon', when: 'In the captivity · about 540 B.C.',
    title: ['40:1', 'Be comforted, be comforted, my people'], unlock: [['40:1', '40:11']], music: 'kyrie_palestrina',
    steps: [
      ['say', `{{Psalms 136:1|Upon the rivers of Babylon, there we sat and wept: when we remembered Sion}}. Among the captives a voice is heard. Scripture does not say whose.`],
      ['write', '40:1', '40:5'],
      ['say', `The prophet's own calling is told in two lines: a voice that says Cry, and his question.`],
      ['write', '40:6', '40:8'],
      ['write', '40:9', '40:11']
    ],
    why: `Psalm 136 remembers the captives sitting by the rivers of Babylon. Scripture does not say where these words were first spoken; they are set here among them.`,
    echo: `Read on the Second Sunday of Advent (Year B). All four Gospels hear in it the voice of John the Baptist (Matthew 3:3). Saint Peter quotes verses 6–8 (1 Peter 1:24–25).`
  });

  N.push({
    id: 'stars', act: A, map: 'world', at: [45.02, 32.82], mode: 'body', icon: 'eagle', thread: 'holy', req: ['voice'],
    place: 'The Plain of Sennaar, by Night', when: 'In the captivity',
    title: ['40:31', 'they shall take wings as eagles'], unlock: [['40:12', '40:31']],
    steps: [
      ['say', `In Babylon the stars were gods, and the fates of kings were read in them. The prophet bids the captives look up, and ask who made these things.`],
      ['write', '40:25', '40:26'],
      ['say', `The captives answer him:`],
      ['write', '40:27', '40:27'],
      ['ask', {
        prompt: `They are weary, and think themselves forgotten. Which word is for them?`,
        options: [['47:1', 'Come down, sit in the dust'], ['44:9', 'The makers of idols are all of them nothing'], ['40:31', 'they that hope in the Lord shall renew their strength']],
        right: 2,
        wrong: `That is a true word, but it is not spoken to the weary. Listen again to what they said.`
      }],
      ['write', '40:28', '40:31']
    ],
    why: `Babylon stands in the plain of the land of Sennaar (Genesis 11:2), under a wide sky. The oracle bids the captives: {{40:26|Lift up your eyes on high, and see who hath created these things}}.`,
    echo: `Read in the second week of Advent. Saint Paul quotes verse 13 (Romans 11:34).`
  });

  N.push({
    id: 'ur', act: A, map: 'world', at: [46.10, 30.96], mode: 'body', icon: 'tree', thread: 'comfort', req: ['voice'],
    place: 'Ur of the Chaldees', when: 'In the captivity',
    title: ['41:14', 'Fear not, thou worm of Jacob'], unlock: [['41:1', '41:29']],
    steps: [
      ['say', `The nations are summoned to judgment: who raised up the just one from the east, before whom kings fall? Their gods have no answer. Then the Lord turns to Israel, and calls her by the oldest of her names.`],
      ['write', '41:8', '41:10'],
      ['write', '41:13', '41:14'],
      ['write', '41:17', '41:20']
    ],
    why: `Abraham was brought out of Ur of the Chaldees (Genesis 11:31), in the same land where his children are now captive. The oracle calls Israel {{41:8|the seed of Abraham my friend}}.`,
    echo: `Read in the second week of Advent. Saint James recalls that Abraham was called the friend of God (James 2:23).`
  });

  N.push({
    id: 'chobar', act: A, map: 'world', at: [45.23, 32.13], mode: 'body', icon: 'reed', thread: 'servant', req: ['voice'],
    place: 'Among the Captives by the River Chobar', when: 'In the captivity',
    title: ['42:1', 'Behold my servant'], unlock: [['42:1', '42:25']], music: 'agnus_palestrina',
    steps: [
      ['say', `The first of four songs about one whom the Lord calls my servant. He does not cry out, nor break the bruised reed; and he is given for a light of the Gentiles.`],
      ['write', '42:1', '42:4'],
      ['write', '42:5', '42:9'],
      ['write', '42:10', '42:10']
    ],
    why: `The prophet Ezechiel had lived among the captives by the river Chobar (Ezechiel 1:1). Scripture does not say where this song was first heard; it is set here among them.`,
    echo: `Read on the feast of the Baptism of the Lord, and on Monday of Holy Week. Saint Matthew quotes it of Jesus (Matthew 12:18–21).`
  });

  N.push({
    id: 'waters', act: A, map: 'world', at: [44.24, 33.07], mode: 'body', icon: 'river', thread: 'comfort', req: ['voice'],
    place: 'The Crossing of the River', alt: 'the Euphrates above Babylon', when: 'In the captivity',
    title: ['43:1', 'Fear not, for I have redeemed thee'], unlock: [['43:1', '43:28']],
    steps: [
      ['say', `The way home lies across the great river and the desert. The prophet speaks of it as a second going out of Egypt, and greater than the first.`],
      ['write', '43:1', '43:7'],
      ['write', '43:16', '43:21']
    ],
    why: `{{43:2|When thou shalt pass through the waters, I will be with thee}}. The road out of Babylon crosses the Euphrates.`,
    echo: `Verses 16–21 are read on the Fifth Sunday of Lent (Year C).`
  });

  N.push({
    id: 'idols', act: A, map: 'world', at: [44.62, 32.80], mode: 'body', icon: 'idol', thread: 'holy', req: ['voice'],
    place: 'The Craftsmen of Cutha', when: 'In the captivity',
    title: ['44:6', 'I am the first, and I am the last'], unlock: [['44:1', '44:23']],
    steps: [
      ['say', `The captives lived among the workshops of the gods. The prophet describes one from within: a man plants a tree, warms himself at half of it, bakes his bread upon it, and bows down to what is left.`],
      ['write', '44:6', '44:8'],
      ['write', '44:14', '44:17'],
      ['write', '44:21', '44:22']
    ],
    why: `Cutha was a city near Babylon whose people are named in Scripture as makers of a god: {{4 Kings 17:30|the Cuthites made Nergel}}.`,
    echo: `The Apocalypse gives the name of verse 6 to Christ (1:17; 22:13).`
  });

  N.push({
    id: 'cyrus', act: A, map: 'world', at: [48.52, 34.80], mode: 'vision', icon: 'crown', thread: 'nations', req: ['voice'], spine: true,
    place: 'Ecbatana, in the Land of the Medes', when: 'Cyrus the Persian takes the kingdom of the Medes · about 550 B.C.',
    title: ['45:8', 'Drop down dew, ye heavens'], unlock: [['44:24', '45:26']], music: 'rorate_introit',
    steps: [
      ['say', `News came out of the east. Cyrus king of the Persians had overthrown the Medes, and was taking kingdom after kingdom. The prophet names him, and gives him a title that until then belonged to the kings of Israel: the Lord's anointed.`],
      ['write', '44:28', '44:28'],
      ['write', '45:1', '45:4'],
      ['write', '45:5', '45:8']
    ],
    why: `The decree of Cyrus for the house of God was afterwards found {{1 Esdras 6:2|in Ecbatana, which is a castle in the province of Media}}. The prophet sees his rising from afar.`,
    echo: `Verse 8 is the Introit of the Fourth Sunday of Advent, Rorate caeli desuper, and the refrain of the Advent prose. Saint Paul takes up verse 24, that every knee shall bow (Romans 14:11).`
  });

  N.push({
    id: 'bel', act: A, map: 'world', at: [44.32, 32.36], mode: 'body', icon: 'beast', thread: 'holy', req: ['voice'],
    place: 'Borsippa, the City of Nebo', when: 'In the captivity',
    title: ['46:4', 'Even to your old age I am the same'], unlock: [['46:1', '46:12']],
    steps: [
      ['say', `At the feasts of Babylon the images of Bel and of Nebo were carried in procession. The prophet sees them loaded upon weary beasts and going into captivity; and he sets beside them a God who carries.`],
      ['write', '46:1', '46:4'],
      ['write', '46:9', '46:10']
    ],
    why: `{{46:1|Bel is broken, Nebo is destroyed}}. Bel was the god of Babylon; the house of Nebo stood at Borsippa, a little to the south.`
  });

  N.push({
    id: 'daughter', act: A, map: 'world', at: [44.42, 32.56], mode: 'body', icon: 'ziggurat', thread: 'justice', req: ['voice'], spine: true,
    place: 'Babylon', when: 'Before the city fell to Cyrus · 539 B.C.',
    title: ['47:1', 'Come down, sit in the dust'], unlock: [['47:1', '47:15']], music: 'dies_irae',
    steps: [
      ['say', `A taunt over the city that said in her heart: {{47:8|I am, and there is none else besides me}}. In the year 539 before Christ, Babylon opened her gates to Cyrus.`],
      ['write', '47:1', '47:3'],
      ['write', '47:5', '47:8']
    ],
    why: `The taunt is spoken to her face: {{47:1|O virgin daughter of Babylon}}.`,
    echo: `The Apocalypse hears the same boast from Babylon the great (18:7).`
  });

  N.push({
    id: 'goforth', act: A, map: 'world', at: [43.62, 33.42], mode: 'body', icon: 'gate', thread: 'comfort', req: ['cyrus', 'daughter'], spine: true,
    place: 'The Road out of Babylon', when: 'In the first year of Cyrus king of the Persians · 538 B.C.',
    title: ['48:20', 'Come forth out of Babylon'], unlock: [['48:1', '48:22']],
    steps: [
      ['say', `{{1 Esdras 1:1|In the first year of Cyrus king of the Persians}}, the king made a proclamation through all his kingdom: {{1 Esdras 1:3|Who is there among you of all his people? His God be with him. Let him go up to Jerusalem}}.`],
      ['write', '48:10', '48:11'],
      ['write', '48:17', '48:22']
    ],
    why: `The decree of Cyrus opened the road home (1 Esdras 1:1–4). It follows the Euphrates to the north-west.`,
    echo: `Verse 20 is sung in Eastertide as the Introit Vocem jucunditatis.`,
    after: `The road is open. It runs up the river, through the desert, and down to Sion.`
  });

  N.push({
    id: 'servant2', act: A, map: 'world', at: [41.05, 34.50], mode: 'body', icon: 'sunrise', thread: 'servant', req: ['goforth'],
    place: 'On the Road by the River', when: 'On the way',
    title: ['49:6', 'the light of the Gentiles'], unlock: [['49:1', '49:13']],
    steps: [
      ['say', `The second song of the servant. He speaks for himself now, and to the islands and the people from afar. He has laboured in vain, he says; and he is told that to restore Israel is too small a thing.`],
      ['write', '49:1', '49:6'],
      ['write', '49:9', '49:10'],
      ['write', '49:13', '49:13']
    ],
    why: `Scripture names no place for this song. The road from Babylon follows the Euphrates; the song promises that those who return {{49:9|shall feed in the ways}}.`,
    echo: `Read on the Nativity of Saint John the Baptist and on Tuesday of Holy Week. Simeon sings of the light of the Gentiles (Luke 2:32); Paul and Barnabas take verse 6 as their own command (Acts 13:47).`
  });

  N.push({
    id: 'sionsaid', act: A, map: 'world', at: [35.06, 31.66], mode: 'vision', icon: 'hand', thread: 'comfort', req: ['goforth'],
    place: 'Sion, Seen from Afar', when: 'On the way',
    title: ['49:16', 'I have graven thee in my hands'], unlock: [['49:14', '50:3']],
    steps: [
      ['say', `While the captives are still on the road, the prophet hears the ruined city speak, as a mother who thinks herself forgotten.`],
      ['write', '49:14', '49:14'],
      ['ask', {
        prompt: `Sion has spoken. Which word is the Lord's answer to her?`,
        options: [['49:15', 'Can a woman forget her infant'], ['3:26', 'she shall sit desolate on the ground'], ['1:21', 'How is the faithful city, that was full of judgment, become a harlot?']],
        right: 0,
        wrong: `Those words were spoken to her long ago, before she fell. She is asking now whether she is forgotten.`
      }],
      ['write', '49:15', '49:18']
    ],
    why: `{{49:14|And Sion said}}: the prophet hears her. The city herself is still many weeks' journey away.`,
    echo: `Verses 14–15 are read on the Eighth Sunday in Ordinary Time (Year A).`
  });

  N.push({
    id: 'servant3', act: A, map: 'world', at: [38.27, 34.55], mode: 'body', icon: 'stone', thread: 'servant', req: ['goforth'],
    place: 'Palmira, in the Desert', when: 'On the way',
    title: ['50:7', 'therefore have I set my face as a most hard rock'], unlock: [['50:4', '50:11']], music: 'agnus_byrd',
    steps: [
      ['say', `The third song. The servant is a hearer before he is a teacher: morning by morning his ear is wakened. And here, for the first time, he suffers.`],
      ['write', '50:4', '50:9']
    ],
    why: `Scripture names no place for this song. It is set at the watering place of the desert road, which Solomon built (2 Paralipomenon 8:4).`,
    echo: `Read on Palm Sunday, before the Passion, and on Wednesday of Holy Week.`
  });

  N.push({
    id: 'haran', act: A, map: 'world', at: [39.03, 36.87], mode: 'body', icon: 'tents', thread: 'faith', req: ['goforth'],
    place: 'Haran', when: 'On the way',
    title: ['51:2', 'Look unto Abraham your father'], unlock: [['51:1', '51:23']],
    steps: [
      ['say', `To a few returning captives, who wonder how so few can become a people again, the prophet points back along this same road, to the one man who first walked it.`],
      ['write', '51:1', '51:3'],
      ['write', '51:9', '51:11']
    ],
    why: `Abraham dwelt in Haran, and from here he set out for the land of Chanaan (Genesis 12:4–5). The captives' road home is his road.`
  });

  N.push({
    id: 'feet', act: A, map: 'world', at: [35.36, 31.87], mode: 'body', icon: 'feet', thread: 'comfort', req: ['goforth'], spine: true,
    place: 'The Mountains before Jerusalem', when: 'At the end of the way',
    title: ['52:7', 'How beautiful upon the mountains'], unlock: [['52:1', '52:12']], music: 'puer_natus',
    steps: [
      ['say', `The watchmen on the broken walls see a runner upon the hills. The tidings he carries to Sion are short: {{52:7|Thy God shall reign}}.`],
      ['write', '52:1', '52:2'],
      ['write', '52:7', '52:12']
    ],
    why: `{{52:7|How beautiful upon the mountains are the feet of him that bringeth good tidings}}. These are the last hills on the road up from the Jordan.`,
    echo: `Read at the Mass of Christmas Day. Saint Paul quotes verse 7 of those who preach the gospel (Romans 10:15).`,
    after: `Jerusalem lies before you. Go up into the city.`
  });

  N.push({
    id: 'sorrows', act: A, map: 'city', at: [470, 880], mode: 'body', icon: 'lamb', thread: 'servant', req: ['feet'], spine: true,
    place: 'Without the Gate', when: 'The fourth song of the servant',
    title: ['53:5', 'by his bruises we are healed'], unlock: [['52:13', '53:12']], music: ['ecce_lignum', 'agnus_byrd'],
    steps: [
      ['say', `The fourth song of the servant. The prophet does not name him.`],
      ['write', '52:13', '52:15'],
      ['write', '53:1', '53:6'],
      ['write', '53:7', '53:12']
    ],
    why: `Scripture names no place for this song. It is set outside the wall, because the Epistle to the Hebrews says that Jesus suffered without the gate (Hebrews 13:12).`,
    echo: `Read every Good Friday, at the Passion of the Lord. This is the place that the man of Ethiopia was reading when Philip {{Acts 8:35|preached unto him Jesus}}.`
  });

  N.push({
    id: 'barren', act: A, map: 'city', at: [1200, 960], mode: 'body', icon: 'ruin', thread: 'comfort', req: ['feet'], spine: true,
    place: 'Among the Ruins', when: 'In the desolate city',
    title: ['54:8', 'with everlasting kindness have I had mercy on thee'], unlock: [['54:1', '54:17']],
    steps: [
      ['say', `The city for which the captives had wept lay in heaps, as the army of the Chaldeans had left her: they {{4 Kings 25:10|broke down the walls of Jerusalem round about}}. The prophet speaks to her as to a wife who is taken back.`],
      ['write', '54:1', '54:1'],
      ['write', '54:7', '54:13']
    ],
    why: `{{54:11|O poor little one, tossed with tempest, without all comfort, behold I will lay thy stones in order}}.`,
    echo: `Read at the Easter Vigil.`
  });

  N.push({
    id: 'thirst', act: A, map: 'city', at: [1322, 1030], mode: 'body', icon: 'spring', thread: 'comfort', req: ['sorrows', 'barren'], spine: true,
    place: 'The Fountain of Gihon', when: 'In the desolate city',
    title: ['55:1', 'All you that thirst, come to the waters'], unlock: [['55:1', '55:13']], music: 'rorate_caeli',
    steps: [
      ['say', `The book of the unnamed prophet ends as it began, with the word that goes forth and does not return void.`],
      ['write', '55:1', '55:3'],
      ['write', '55:6', '55:13']
    ],
    why: `The spring that had watered the city of David still ran among the ruins.`,
    echo: `Read at the Easter Vigil; verse 1 is the Introit Sitientes. Verses 10–11 are read on the Fifteenth Sunday in Ordinary Time (Year A).`
  });
})();
