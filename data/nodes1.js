/* Book the First: Isaias the son of Amos, in Jerusalem (chapters 1-39).
   City positions are in the units of data/city.js; world positions are [longitude, latitude]. */
(function () {
  var N = window.STORY.nodes;
  var A = 1;

  N.push({
    id: 'call', act: A, map: 'city', at: [1268, 432], mode: 'body', icon: 'seraph', thread: 'holy', spine: true,
    place: 'The Temple', when: 'In the year that king Ozias died · about 740 B.C.',
    title: ['6:8', 'Lo, here am I, send me'], unlock: [['6:1', '6:13']], music: 'sanctus_palestrina',
    steps: [
      ['say', `Ozias had reigned two and fifty years in Jerusalem, and he died a leper, {{2 Paralipomenon 26:21|cast out of the house of the Lord}}. In the year of his death Isaias, the son of Amos, saw the Lord.`],
      ['write', '6:1', '6:4'],
      ['write', '6:5', '6:8'],
      ['say', `He is sent to a people that will hear and not understand, {{6:11|Until the cities be wasted without inhabitant}}. Yet what is left standing in the land {{6:13|shall be a holy seed}}.`]
    ],
    why: `The vision itself is set in the temple: it names the altar, the lintels of the doors, and the house filled with smoke.`,
    echo: `At every Mass the Church takes up the cry of the seraphim: Sanctus, Sanctus, Sanctus Dominus Deus Sabaoth. Pleni sunt caeli et terra gloria tua.`
  });

  N.push({
    id: 'arraign', act: A, map: 'city', at: [1200, 960], mode: 'body', icon: 'scales', thread: 'justice', req: ['call'],
    place: 'The Streets of the City', when: 'In the days of Ozias, Joathan, Achaz, and Ezechias',
    title: ['1:18', 'if your sins be as scarlet, they shall be made as white as snow'], unlock: [['1:1', '1:31']],
    steps: [
      ['say', `The book opens in a court of law. Heaven and earth are called as witnesses, and the charge is read against the city: sacrifices in plenty, and no judgment for the fatherless and the widow.`],
      ['write', '1:2', '1:4'],
      ['write', '1:16', '1:18']
    ],
    why: `Scripture gives no place for this opening oracle. It is spoken against {{1:21|the faithful city}}, and is set here in her streets.`,
    echo: `Verses 16–20 are read at Mass in the second week of Lent.`
  });

  N.push({
    id: 'mountain', act: A, map: 'city', at: [1128, 345], mode: 'body', icon: 'mountain', thread: 'nations', req: ['call'],
    place: 'The Mountain of the House of the Lord', when: 'The word that Isaias saw concerning Juda and Jerusalem',
    title: ['2:5', 'let us walk in the light of the Lord'], unlock: [['2:1', '4:6']],
    steps: [
      ['say', `Isaias sees the temple hill in the last days, lifted above the mountains, and all nations going up to it.`],
      ['write', '2:2', '2:5'],
      ['say', `Then the day of the Lord, against all that is proud and high: the idols thrown to the moles and the bats, the daughters of Sion stripped of their ornaments. And after it a remnant, and {{4:2|the bud of the Lord}}.`],
      ['write', '4:2', '4:6']
    ],
    why: `The oracle speaks of {{2:2|the mountain of the house of the Lord}}: the hill on which the temple stands.`,
    echo: `Read on the First Sunday of Advent (Year A).`
  });

  N.push({
    id: 'vineyard', act: A, map: 'world', at: [34.98, 31.76], mode: 'body', icon: 'vine', thread: 'justice', req: ['call'],
    place: 'A Vineyard in the Hills', alt: 'the valley of Sorec', when: 'In the days of Joathan',
    title: ['5:1', 'My beloved had a vineyard'], unlock: [['5:1', '5:30']],
    steps: [
      ['say', `A song for the vintage, begun as a love song. Then the singer turns upon his hearers and asks them to judge.`],
      ['write', '5:1', '5:7'],
      ['say', `Six woes follow: against those who join house to house, who rise early to follow drunkenness, who are wise in their own eyes.`],
      ['write', '5:20', '5:21']
    ],
    why: `The song does not name its hill. The vine of verse 2 is in Hebrew sorek, and the valley of Sorec, which bears that name, lies in these hills west of Jerusalem (Judges 16:4).`,
    echo: `Read on the Twenty-seventh Sunday in Ordinary Time (Year A). In the older Easter Vigil it is sung as the canticle Vinea facta est. Jesus takes up the vineyard in his own parable (Matthew 21:33).`
  });

  N.push({
    id: 'pool', act: A, map: 'city', at: [712, 432], mode: 'body', icon: 'pool', thread: 'faith', req: ['call'], spine: true,
    place: 'The Conduit of the Upper Pool', when: 'In the days of Achaz · about 734 B.C.',
    title: ['7:9', 'If you will not believe, you shall not continue'], unlock: [['7:1', '7:25']], music: 'veni_emmanuel',
    steps: [
      ['say', `Rasin king of Syria and Phacee king of Israel came up against Jerusalem. When it was told to the house of David, {{7:2|his heart was moved, and the heart of his people, as the trees of the woods are moved with the wind}}. The Lord sent Isaias out to meet the king, with his son Jasub, where the king was looking to his water before the siege.`],
      ['ask', {
        prompt: `Achaz stands before you, afraid. Which word are you sent to give him?`,
        options: [['7:4', 'See thou be quiet: fear not, and let not thy heart be afraid'], ['5:8', 'Woe to you that join house to house'], ['1:16', 'Wash yourselves, be clean']],
        right: 0,
        wrong: `That word was given for another hour. Look again at the king's face.`
      }],
      ['write', '7:3', '7:9'],
      ['say', `The king was offered a sign, as deep as hell or as high as heaven. He would not ask. He had already sent to the king of the Assyrians: {{4 Kings 16:7|I am thy servant, and thy son: come up, and save me}}.`],
      ['write', '7:10', '7:14']
    ],
    why: `Scripture names the spot: {{7:3|the conduit of the upper pool in the way of the fuller's field}}. Where it lay is no longer certain; it is drawn here outside the wall, to the north-west.`,
    echo: `Read on the Fourth Sunday of Advent (Year A) and on the Annunciation, and sung as the Communion Ecce virgo concipiet. Saint Matthew sees it fulfilled in the birth of Jesus (Matthew 1:23).`
  });

  N.push({
    id: 'book', act: A, map: 'city', at: [760, 820], mode: 'body', icon: 'scroll', thread: 'faith', req: ['pool'],
    place: 'The House of the Prophet', when: 'In the days of Achaz',
    title: ['8:16', 'Bind up the testimony'], unlock: [['8:1', '8:4'], ['8:16', '8:22']],
    steps: [
      ['say', `Isaias was told to write a name in a great book before witnesses, and afterwards to give it to his own son. Before the child could say father and mother, Damascus and Samaria would be spoiled.`],
      ['write', '8:1', '8:4'],
      ['say', `The king and the people would not hear. So the word was put away among those who would keep it. Here Scripture first speaks of the prophet's disciples, and of a testimony written and sealed for another day.`],
      ['write', '8:16', '8:18']
    ],
    why: `Scripture does not say where Isaias lived. His house is placed here, in the newer quarter of the city.`,
    echo: `The Epistle to the Hebrews puts verse 18 on the lips of Christ (Hebrews 2:13).`
  });

  N.push({
    id: 'siloe', act: A, map: 'city', at: [1140, 1440], mode: 'body', icon: 'river', thread: 'emmanuel', req: ['pool'],
    place: 'The Waters of Siloe', when: 'In the days of Achaz',
    title: ['8:6', 'the waters of Siloe, that go with silence'], unlock: [['8:5', '8:15']],
    steps: [
      ['say', `A quiet channel carried the water of Gihon along the foot of the city of David. The people despised it, and looked instead to the great river of the Assyrians.`],
      ['write', '8:5', '8:10'],
      ['say', `Isaias himself was warned not to walk in the way of this people, nor to fear what they feared.`],
      ['write', '8:11', '8:14']
    ],
    why: `The oracle names {{8:6|the waters of Siloe}}, which ran to the pool at the southern end of the city.`,
    echo: `Saint Matthew gives the meaning of the name: God with us (Matthew 1:23). Verse 14 returns in Romans 9:33 and 1 Peter 2:8.`
  });

  N.push({
    id: 'galilee', act: A, map: 'world', at: [35.42, 32.86], mode: 'vision', icon: 'star', thread: 'emmanuel', req: ['pool'],
    place: 'Galilee of the Gentiles', when: 'After the Assyrians took the north · about 732 B.C.',
    title: ['9:6', 'a child is born to us'], unlock: [['9:1', '9:7']], music: 'puer_natus',
    steps: [
      ['say', `The king of the Assyrians came and took {{4 Kings 15:29|Galilee, and all the land of Nephthali: and carried them captives into Assyria}}. Over the first land of Israel to go into the dark, Isaias sees a light.`],
      ['write', '9:1', '9:2'],
      ['write', '9:6', '9:7']
    ],
    why: `The oracle names {{9:1|the land of Zabulon, and the land of Nephtali}}, and {{9:1|Galilee of the Gentiles}}.`,
    echo: `Read at the Mass of Christmas night, and sung as the Introit of Christmas Day: Puer natus est nobis. Saint Matthew quotes it when Jesus begins to preach in Galilee (Matthew 4:15–16).`
  });

  N.push({
    id: 'samaria', act: A, map: 'world', at: [35.19, 32.28], mode: 'vision', icon: 'wall', thread: 'justice', req: ['pool'],
    place: 'Samaria', when: 'Before the fall of the northern kingdom · 722 B.C.',
    title: ['9:12', 'his hand is stretched out still'], unlock: [['9:8', '10:4']],
    steps: [
      ['say', `A word sent against Ephraim, who said in pride that fallen bricks would be rebuilt in square stones. Four times the same refrain closes the stanza.`],
      ['write', '9:8', '9:12'],
      ['write', '10:1', '10:4'],
      ['say', `A few years later {{4 Kings 17:6|the king of the Assyrians took Samaria, and carried Israel away to Assyria}}.`]
    ],
    why: `The oracle is spoken to {{9:9|all the people of Ephraim}} and to {{9:9|the inhabitants of Samaria}}.`
  });

  N.push({
    id: 'ninive', act: A, map: 'world', at: [43.15, 36.36], mode: 'vision', icon: 'axe', thread: 'holy', req: ['pool'],
    place: 'Ninive, of the Assyrians', when: 'In the days of Achaz and Ezechias',
    title: ['10:5', 'Woe to the Assyrian'], unlock: [['10:5', '10:23'], ['14:24', '14:27']],
    steps: [
      ['say', `The Assyrian believed that his own hand had won him the nations. Isaias sees him as a tool that does not know who holds it.`],
      ['write', '10:5', '10:7'],
      ['write', '10:12', '10:15'],
      ['say', `And of Israel, a remnant.`],
      ['write', '10:20', '10:22'],
      ['write', '14:24', '14:27']
    ],
    why: `Ninive was the royal city to which Sennacherib went home: he {{37:37|returned, and dwelt in Ninive}}.`,
    echo: `Saint Paul quotes the promise of the remnant (Romans 9:27–28).`
  });

  N.push({
    id: 'nobe', act: A, map: 'city', at: [1012, 150], mode: 'body', icon: 'road', thread: 'faith', req: ['pool'],
    place: 'The Road from the North', when: 'In the days of the Assyrian',
    title: ['10:24', 'be not afraid of the Assyrian'], unlock: [['10:24', '10:34']],
    steps: [
      ['say', `Isaias sees the enemy come down the hill road from the north, village by village, each one nearer. At the last halt he can see the temple mount, and he shakes his hand at it. There the Lord stops him.`],
      ['write', '10:24', '10:25'],
      ['write', '10:28', '10:34']
    ],
    why: `The march ends at Nobe: {{10:32|It is yet day enough, to remain in Nobe}}. Nobe lay on this road, within sight of the city.`
  });

  N.push({
    id: 'jesse', act: A, map: 'world', at: [35.20, 31.705], mode: 'body', icon: 'stump', thread: 'emmanuel', req: ['pool'],
    place: 'Bethlehem', when: 'In the days of Achaz',
    title: ['11:1', 'a rod out of the root of Jesse'], unlock: [['11:1', '11:16']], music: 'veni_emmanuel',
    steps: [
      ['say', `In Achaz the house of David had failed the prophet. Isaias looks past the felled tree to its root, to Jesse the father of David, and to one on whom the spirit of the Lord shall rest.`],
      ['write', '11:1', '11:5'],
      ['write', '11:6', '11:10']
    ],
    why: `Jesse was a Bethlehemite, and David kept his father's sheep in these fields (1 Kings 16:1, 11; in other Bibles, 1 Samuel).`,
    echo: `Read on the Second Sunday of Advent (Year A). The Church names the gifts of the Holy Ghost from verses 2–3, and on 19 December sings verse 10 in the antiphon O Radix Jesse.`
  });

  N.push({
    id: 'gihon', act: A, map: 'city', at: [1322, 1030], mode: 'body', icon: 'spring', thread: 'comfort', req: ['pool'],
    place: 'The Fountain of Gihon', when: 'In that day',
    title: ['12:3', 'You shall draw waters with joy'], unlock: [['12:1', '12:6']],
    steps: [
      ['say', `The first oracles of the book close with a short canticle of thanksgiving, for the day when the anger is turned away.`],
      ['write', '12:1', '12:6']
    ],
    why: `Gihon is the one living spring of Jerusalem. The canticle sings of {{12:3|the saviour's fountains}}.`,
    echo: `Sung at the Easter Vigil, in answer to the reading from Isaias 55.`
  });

  N.push({
    id: 'philistia', act: A, map: 'world', at: [34.60, 31.66], mode: 'vision', icon: 'serpent', thread: 'faith', req: ['pool'], spine: true,
    place: 'Philistia', when: 'In the year that king Achaz died',
    title: ['14:32', 'the Lord hath founded Sion'], unlock: [['14:28', '14:32']],
    steps: [
      ['say', `{{14:28|In the year that king Achaz died, was this burden}}. The Philistines were glad that the rod which had struck them was broken. Isaias warns them of what is coming out of the north, and tells the messengers of the nations where the poor may hope.`],
      ['write', '14:29', '14:32'],
      ['say', `Achaz slept with his fathers, and Ezechias his son reigned in his stead.`]
    ],
    why: `The burden is spoken to {{14:29|whole Philistia}}, the cities of the coast west of Juda.`,
    after: `Ezechias reigns in Jerusalem. The burdens of the nations are opened to you.`
  });

  N.push({
    id: 'babylon', act: A, map: 'world', at: [44.42, 32.54], mode: 'vision', icon: 'ziggurat', thread: 'holy', req: ['philistia'],
    place: 'Babylon', when: 'The burden of Babylon, which Isaias saw',
    title: ['14:12', 'How art thou fallen from heaven, O Lucifer'], unlock: [['13:1', '14:23']], music: 'dies_irae',
    steps: [
      ['say', `The burdens of the nations begin with one that Isaias saw from afar: Babylon, glorious among kingdoms, overthrown.`],
      ['write', '13:1', '13:1'],
      ['write', '13:19', '13:22'],
      ['say', `Then Israel takes up a parable against the king of Babylon, who said in his heart that he would set his throne above the stars of God.`],
      ['write', '14:12', '14:15']
    ],
    why: `{{13:1}} He saw it. Scripture does not say that he went there.`,
    echo: `Christian tradition has heard in the fall of the day star the fall of Satan (compare Luke 10:18).`
  });

  N.push({
    id: 'moab', act: A, map: 'world', at: [35.72, 31.25], mode: 'vision', icon: 'lamb', thread: 'comfort', req: ['philistia'],
    place: 'Moab', when: 'The burden of Moab',
    title: ['16:1', 'Send forth, O Lord, the lamb'], unlock: [['15:1', '16:14']],
    steps: [
      ['say', `Moab is laid waste in a night, and the prophet weeps for her: {{15:5|My heart shall cry to Moab}}. In the midst of the lament her fugitives are pointed to the mount of the daughter of Sion, where a throne shall be prepared in mercy.`],
      ['write', '15:1', '15:1'],
      ['write', '16:1', '16:5']
    ],
    why: `{{15:1|The burden of Moab.}} The towns it names lie east of the salt sea: Ar, Dibon, Nabo, Medaba, Hesebon.`,
    echo: `The Advent prose Rorate caeli sings verse 1: Emitte Agnum, Domine, dominatorem terrae.`
  });

  N.push({
    id: 'damascus', act: A, map: 'world', at: [36.29, 33.51], mode: 'vision', icon: 'ruin', thread: 'holy', req: ['pool'],
    place: 'Damascus', when: 'Before Damascus fell · 732 B.C.',
    title: ['17:1', 'Damascus shall cease to be a city'], unlock: [['17:1', '17:14']],
    steps: [
      ['say', `Damascus had leagued with Ephraim against Juda. Isaias sees both glories made thin together, like a field after the reapers; and afterwards a man looking again to his Maker.`],
      ['write', '17:1', '17:3'],
      ['write', '17:7', '17:8'],
      ['say', `The king of the Assyrians {{4 Kings 16:9|went up against Damascus, and laid it waste}}.`]
    ],
    why: `{{17:1|The burden of Damascus.}}`
  });

  N.push({
    id: 'ethiopia', act: A, map: 'world', at: [31.5, 22.15], mode: 'vision', icon: 'ship', thread: 'nations', req: ['philistia'],
    place: 'Ethiopia, beyond the Rivers', when: 'In the days of Ezechias',
    title: ['18:7', 'a present be brought to the Lord of hosts'], unlock: [['18:1', '18:7']],
    steps: [
      ['say', `Envoys were passing between the kingdoms, to raise them against the Assyrians. Isaias sends the swift messengers home: the Lord will act in his own time. And one day this far people too shall bring a gift to mount Sion.`],
      ['write', '18:1', '18:7']
    ],
    why: `The oracle is spoken to the land {{18:1|which is beyond the rivers of Ethiopia}}. It lies up the Nile, off the southern edge of this map.`,
    echo: `A man of Ethiopia, who had come to Jerusalem to adore, was reading Isaias in his chariot when Philip met him (Acts 8:27–28).`
  });

  N.push({
    id: 'egypt', act: A, map: 'world', at: [31.25, 29.85], mode: 'vision', icon: 'pyramid', thread: 'nations', req: ['philistia'],
    place: 'Egypt', alt: 'Memphis', when: 'The burden of Egypt',
    title: ['19:25', 'Blessed be my people of Egypt'], unlock: [['19:1', '19:25']],
    steps: [
      ['say', `The burden of Egypt begins with the Lord upon a swift cloud, and the idols of Egypt shaken. It ends in one of the widest promises in the book: an altar of the Lord in the midst of Egypt, a way from Egypt to the Assyrians, and Israel the third with them.`],
      ['write', '19:1', '19:1'],
      ['write', '19:19', '19:25']
    ],
    why: `{{19:1|The burden of Egypt.}} The oracle names Memphis and Tanis, the cities of Pharao's counsellors.`,
    echo: `Christian tradition has read verse 1 of the flight of the Holy Family into Egypt (Matthew 2:14).`
  });

  N.push({
    id: 'barefoot', act: A, map: 'city', at: [860, 1250], mode: 'body', icon: 'feet', thread: 'faith', req: ['philistia'],
    place: 'The Streets of the City', when: 'In the year that Tharthan entered into Azotus · 711 B.C.',
    title: ['20:3', 'naked and barefoot'], unlock: [['20:1', '20:6']],
    steps: [
      ['say', `Azotus of the Philistines had risen against the king of the Assyrians, trusting in Egypt and Ethiopia, and Juda was tempted to join. For three years Isaias himself was the oracle.`],
      ['write', '20:1', '20:6']
    ],
    why: `The sign was given in Jerusalem, for Juda to see where hope in Egypt would end. It is one of the few deeds of the prophet that Scripture records.`
  });

  N.push({
    id: 'watch', act: A, map: 'city', at: [1338, 880], mode: 'body', icon: 'tower', thread: 'holy', req: ['philistia'],
    place: 'The Watchtower', when: 'The burden of the desert of the sea',
    title: ['21:11', 'Watchman, what of the night?'], unlock: [['21:1', '21:17']],
    steps: [
      ['say', `Three short burdens, seen as from a tower: the desert of the sea, Duma, and Arabia. A watchman is set, and told to report whatever he sees.`],
      ['write', '21:6', '21:12']
    ],
    why: `{{21:8|I am upon the watchtower of the Lord, standing continually by day}}. The prophet's post is on the wall; what he sees from it lies many days' journey away.`,
    echo: `The cry over Babylon is heard again in the Apocalypse (14:8; 18:2).`
  });

  N.push({
    id: 'valley', act: A, map: 'city', at: [950, 1030], mode: 'body', icon: 'wall', thread: 'justice', req: ['philistia'],
    place: 'The Valley of Vision', when: 'In the days of Ezechias',
    title: ['22:13', 'Let us eat and drink; for to morrow we shall die'], unlock: [['22:1', '22:14']],
    steps: [
      ['say', `A burden against Jerusalem herself. The whole city has gone up to the housetops to make merry. Isaias recalls how she made ready for the siege: she numbered the houses, broke some down to fortify the wall, and gathered the waters of the lower pool. To him who made it she did not look.`],
      ['write', '22:1', '22:2'],
      ['write', '22:8', '22:14']
    ],
    why: `{{22:1|The burden of the valley of vision.}} Jerusalem lies among her valleys, and it is in her that the prophet sees.`,
    echo: `Saint Paul quotes verse 13 (1 Corinthians 15:32).`
  });

  N.push({
    id: 'sobna', act: A, map: 'city', at: [1480, 1130], mode: 'body', icon: 'key', thread: 'emmanuel', req: ['philistia'],
    place: 'A Sepulchre in the Rock', when: 'In the days of Ezechias',
    title: ['22:22', 'the key of the house of David'], unlock: [['22:15', '22:25']], music: 'veni_emmanuel',
    steps: [
      ['say', `Sobna, who was over the temple, was hewing himself a sepulchre on the height. Isaias was sent to him there. His robe and his office would pass to Eliacim the son of Helcias.`],
      ['write', '22:15', '22:23']
    ],
    why: `The great men of Jerusalem cut their tombs in the cliff across the torrent Cedron. One of them, found in modern times, bears the title of a man 'who is over the house', and is often thought to be Sobna's; the name on it is broken.`,
    echo: `Sung on 20 December in the antiphon O Clavis David. Read with the giving of the keys to Peter on the Twenty-first Sunday in Ordinary Time (Year A); compare Apocalypse 3:7.`
  });

  N.push({
    id: 'tyre', act: A, map: 'world', at: [35.20, 33.27], mode: 'vision', icon: 'ship', thread: 'nations', req: ['philistia'],
    place: 'Tyre', when: 'The burden of Tyre',
    title: ['23:1', 'Howl, ye ships of the sea'], unlock: [['23:1', '23:18']],
    steps: [
      ['say', `The last of the burdens falls on the merchant city, whose traders were princes. After seventy years her hire shall be {{23:18|sanctified to the Lord}}.`],
      ['write', '23:1', '23:1'],
      ['write', '23:7', '23:9'],
      ['write', '23:17', '23:18']
    ],
    why: `{{23:1|The burden of Tyre.}}`
  });

  N.push({
    id: 'feast', act: A, map: 'city', at: [1300, 340], mode: 'body', icon: 'vessel', thread: 'nations', req: ['philistia'],
    place: 'Mount Sion', when: 'In that day',
    title: ['25:8', 'He shall cast death down headlong for ever'], unlock: [['24:1', '25:12']],
    steps: [
      ['say', `After the nations one by one, the whole earth: {{24:1|Behold the Lord shall lay waste the earth}}. And then, on this mountain, a feast for all peoples.`],
      ['write', '25:1', '25:1'],
      ['write', '25:6', '25:9']
    ],
    why: `The feast is made {{25:6|in this mountain}}. The chapter before it ends with the Lord reigning {{24:23|in mount Sion, and in Jerusalem}}.`,
    echo: `Read at funerals, and on the Twenty-eighth Sunday in Ordinary Time (Year A). Saint Paul quotes verse 8 (1 Corinthians 15:54), and the Apocalypse takes up the wiping away of tears (21:4).`
  });

  N.push({
    id: 'gates', act: A, map: 'city', at: [820, 548], mode: 'body', icon: 'gate', thread: 'faith', req: ['philistia'],
    place: 'The Gate', when: 'In that day',
    title: ['26:2', 'Open ye the gates'], unlock: [['26:1', '27:13']],
    steps: [
      ['write', '26:1', '26:4'],
      ['say', `The song turns to prayer in the night, and then to a promise for the dead.`],
      ['write', '26:8', '26:9'],
      ['write', '26:19', '26:19'],
      ['say', `It ends with a trumpet, to call home those who were lost in the land of the Assyrians and outcast in the land of Egypt.`],
      ['write', '27:12', '27:13']
    ],
    why: `The canticle belongs to those who stand before the city and ask to be let in.`,
    echo: `Verses 1–6 are read in the first week of Advent.`
  });

  N.push({
    id: 'stone', act: A, map: 'city', at: [1345, 612], mode: 'body', icon: 'stone', thread: 'emmanuel', req: ['philistia'],
    place: 'The Foundations of Sion', when: 'In the days of Ezechias',
    title: ['28:16', 'a corner stone, a precious stone'], unlock: [['28:1', '28:29']],
    steps: [
      ['say', `Samaria, the crown of pride of the drunkards of Ephraim, is about to be trodden under foot. Then Isaias turns upon the rulers of Jerusalem, who boast that they have made a covenant with death.`],
      ['write', '28:14', '28:18']
    ],
    why: `The stone is laid {{28:16|in the foundations of Sion}}.`,
    echo: `Applied to Christ in Romans 9:33 and 1 Peter 2:6, and sung on 22 December in the antiphon O Rex Gentium.`
  });

  N.push({
    id: 'ariel', act: A, map: 'city', at: [1180, 1210], mode: 'body', icon: 'altar', thread: 'justice', req: ['philistia'],
    place: 'Ariel, the City of David', when: 'In the days of Ezechias',
    title: ['29:13', 'their heart is far from me'], unlock: [['29:1', '29:24']],
    steps: [
      ['say', `Year after year the feasts go round in the city which David took; and the vision of all this has become to her like the words of a book that is sealed.`],
      ['write', '29:11', '29:14'],
      ['say', `Yet a little while.`],
      ['write', '29:18', '29:19']
    ],
    why: `{{29:1|Woe to Ariel, to Ariel the city which David took}}: the old city on the ridge below the temple.`,
    echo: `Jesus quotes verse 13 against the Pharisees (Matthew 15:8–9).`
  });

  N.push({
    id: 'south', act: A, map: 'world', at: [34.80, 31.26], mode: 'body', icon: 'palm', thread: 'faith', req: ['philistia'],
    place: 'The Road down to Egypt', alt: 'by Bersabee', when: 'In the days of Ezechias',
    title: ['30:15', 'in silence and in hope shall your strength be'], unlock: [['30:1', '31:9']],
    steps: [
      ['say', `The king's counsellors were sending to Pharao for horses. Isaias watches the envoys' beasts go down through the south country with their treasures, to {{30:6|a people that shall not be able to profit them}}.`],
      ['write', '30:6', '30:8'],
      ['say', `The word is to be written down, and kept.`],
      ['write', '30:15', '30:18'],
      ['write', '30:20', '30:21']
    ],
    why: `{{30:6|The burden of the beasts of the south.}} The road to Egypt leaves Juda by Bersabee.`,
    echo: `The Introit of the Second Sunday of Advent, Populus Sion, is taken from this chapter (30:19, 30).`
  });

  N.push({
    id: 'king', act: A, map: 'city', at: [1150, 690], mode: 'body', icon: 'crown', thread: 'emmanuel', req: ['philistia'],
    place: 'The King\'s House', when: 'In the days of Ezechias',
    title: ['32:1', 'Behold a king shall reign in justice'], unlock: [['32:1', '33:24']],
    steps: [
      ['say', `Against the counsels of the court Isaias sets a king who reigns in justice, and a people at rest; and he asks who can dwell with devouring fire.`],
      ['write', '32:1', '32:2'],
      ['write', '32:15', '32:18'],
      ['write', '33:14', '33:17'],
      ['write', '33:22', '33:22']
    ],
    why: `The oracle concerns the king and his princes. It is set at the king's house, below the temple.`,
    echo: `On 23 December the antiphon O Emmanuel calls on Christ in the words of 33:22: our king and lawgiver.`
  });

  N.push({
    id: 'edom', act: A, map: 'world', at: [35.61, 30.73], mode: 'vision', icon: 'sword', thread: 'justice', req: ['philistia'],
    place: 'Bosra, in Edom', when: 'The day of the vengeance of the Lord',
    title: ['34:16', 'Search ye diligently in the book of the Lord'], unlock: [['34:1', '34:17']], music: 'dies_irae',
    steps: [
      ['say', `A judgment upon all nations, in which Edom, the brother and old enemy, stands for them all. Its houses are given to the bittern and the ericius. And the reader is sent to the book, to see that nothing has failed.`],
      ['write', '34:1', '34:2'],
      ['write', '34:8', '34:8'],
      ['write', '34:16', '34:17']
    ],
    why: `{{34:6|there is a victim of the Lord in Bosra and a great slaughter in the land of Edom}}.`
  });

  N.push({
    id: 'desert', act: A, map: 'world', at: [35.40, 31.70], mode: 'body', icon: 'flower', thread: 'comfort', req: ['philistia'],
    place: 'The Wilderness of Juda', when: 'In that day',
    title: ['35:1', 'the wilderness shall rejoice'], unlock: [['35:1', '35:10']],
    steps: [
      ['say', `The oracles of the first book end in the desert, and with a road: a holy way, by which the redeemed of the Lord come back to Sion. Nothing in Isaias's own day answered to it. The words were kept.`],
      ['write', '35:1', '35:10']
    ],
    why: `East of Jerusalem the land falls away at once into desert, down to the Jordan and the salt sea.`,
    echo: `Read on the Third Sunday of Advent (Year A), and sung as its Communion: Dicite, pusillanimes. Jesus answers the messengers of John in these words (Matthew 11:5).`
  });

  N.push({
    id: 'rabsaces', act: A, map: 'city', at: [600, 372], mode: 'body', icon: 'tents', thread: 'faith', req: ['philistia'], spine: true,
    place: 'The Way of the Fuller\'s Field', when: 'In the fourteenth year of king Ezechias · 701 B.C.',
    title: ['36:4', 'What is this confidence wherein thou trustest?'], unlock: [['36:1', '36:22']],
    steps: [
      ['say', `Sennacherib king of the Assyrians came up against all the fenced cities of Juda, and took them. From Lachis he sent Rabsaces with a great army. He stood where Isaias had once met Achaz, and cried out in the Jews' language to the people upon the wall.`],
      ['write', '36:4', '36:7'],
      ['write', '36:13', '36:21']
    ],
    why: `{{36:2|he stood by the conduit of the upper pool in the way of the fuller's field}}: the same place where Achaz had refused to believe.`,
    echo: `The same account is given in 4 Kings 18.`
  });

  N.push({
    id: 'letter', act: A, map: 'city', at: [1150, 545], mode: 'body', icon: 'letter', thread: 'holy', req: ['rabsaces'], spine: true,
    place: 'The House of the Lord', when: 'In the fourteenth year of king Ezechias · 701 B.C.',
    title: ['37:14', 'Ezechias spread it before the Lord'], unlock: [['37:1', '37:38']],
    steps: [
      ['say', `Ezechias rent his garments, and sent the ancients of the priests, covered with sackcloth, to Isaias the son of Amos.`],
      ['ask', {
        prompt: `The king's servants stand before you. What answer shall they carry back to him?`,
        options: [['31:1', 'Woe to them that go down to Egypt for help'], ['37:6', 'Be not afraid of the words that thou hast heard'], ['22:13', 'Let us eat and drink; for to morrow we shall die']],
        right: 1,
        wrong: `Those words were spoken on another day. The king has not gone down to Egypt, nor up to the housetops: he has gone into the house of the Lord.`
      }],
      ['write', '37:5', '37:7'],
      ['say', `Then Sennacherib sent a letter.`],
      ['write', '37:14', '37:20'],
      ['say', `Isaias sent the king the word of the Lord concerning Sennacherib: he had lifted up his eyes {{37:23|against the Holy One of Israel}}.`],
      ['write', '37:33', '37:38']
    ],
    why: `Ezechias {{37:14|went up to the house of the Lord}} with the letter in his hand.`,
    echo: `The same account is given in 4 Kings 19.`
  });

  N.push({
    id: 'sick', act: A, map: 'city', at: [1235, 705], mode: 'body', icon: 'sundial', thread: 'comfort', req: ['letter'], spine: true,
    place: 'The King\'s Chamber', when: 'In those days',
    title: ['38:5', 'I have heard thy prayer, and I have seen thy tears'], unlock: [['38:1', '38:22']],
    steps: [
      ['write', '38:1', '38:8'],
      ['say', `The king wrote down his prayer.`],
      ['write', '38:9', '38:12'],
      ['write', '38:17', '38:20']
    ],
    why: `Isaias came to the king where he lay, in his own house.`,
    echo: `The Canticle of Ezechias is sung in the morning prayer of the Church, and in the Office of the Dead.`
  });

  N.push({
    id: 'envoys', act: A, map: 'city', at: [1305, 725], mode: 'body', icon: 'jar', thread: 'justice', req: ['sick'], spine: true,
    place: 'The King\'s Storehouses', when: 'At that time',
    title: ['39:6', 'carried away into Babylon'], unlock: [['39:1', '39:8']],
    steps: [
      ['say', `Merodach Baladan king of Babylon sent letters and presents to Ezechias, for he had heard that he had been sick and was recovered. The king was glad of them.`],
      ['write', '39:1', '39:8']
    ],
    why: `Ezechias {{39:2|shewed them the storehouses of his aromatical spices}}, and all that was found in his treasures.`
  });
})();
