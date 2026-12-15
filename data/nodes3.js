/* Book the Third: the prophet of the return (chapters 56-66).
   Like the second, this prophet has no name and no story in Scripture. */
(function () {
  var N = window.STORY.nodes;
  var A = 3;

  N.push({
    id: 'spirit', act: A, map: 'city', at: [1190, 1000], mode: 'body', icon: 'dove', thread: 'comfort', spine: true,
    place: 'The Waste Places', when: 'After the return · about 520 B.C.',
    title: ['61:1', 'The spirit of the Lord is upon me'], unlock: [['61:1', '61:11']], music: 'veni_sancte',
    steps: [
      ['say', `A third voice. He stands among those who came home, and tells in his own person how he was sent.`],
      ['write', '61:1', '61:4'],
      ['write', '61:10', '61:11']
    ],
    why: `{{61:4|they shall build the places that have been waste from of old}}.`,
    echo: `In the synagogue of Nazareth Jesus read this place, and said: {{Luke 4:21|This day is fulfilled this scripture in your ears}}. It is read at the Chrism Mass and on the Third Sunday of Advent (Year B); verse 10 is the Introit of the Immaculate Conception, Gaudens gaudebo.`
  });

  N.push({
    id: 'prayer', act: A, map: 'city', at: [1282, 432], mode: 'body', icon: 'altar', thread: 'nations', req: ['spirit'],
    place: 'The Altar of the House of the Lord', when: 'After the return',
    title: ['56:7', 'the house of prayer, for all nations'], unlock: [['56:1', '56:8']],
    steps: [
      ['say', `The first thing the returned captives built was the altar: {{1 Esdras 3:3|they set the altar of God upon its bases}}, while the temple still lay waste. Then came the question of who might stand before it.`],
      ['write', '56:1', '56:3'],
      ['ask', {
        prompt: `The stranger and the eunuch fear that they are shut out. Which word is for them?`,
        options: [['52:1', 'the uncircumcised, and unclean shall no more pass through thee'], ['56:7', 'my house shall be called the house of prayer, for all nations'], ['2:6', 'thou hast cast off thy people, the house of Jacob']],
        right: 1,
        wrong: `That is written in the scroll, but it is not the word that is given to you now. Hear what they are afraid of.`
      }],
      ['write', '56:4', '56:8']
    ],
    why: `{{56:7|their holocausts, and their victims shall please me upon my altar}}.`,
    echo: `Jesus quotes verse 7 when he casts the sellers out of the temple (Matthew 21:13). Read on the Twentieth Sunday in Ordinary Time (Year A).`
  });

  N.push({
    id: 'ennom', act: A, map: 'city', at: [830, 1640], mode: 'body', icon: 'fire', thread: 'justice', req: ['spirit'],
    place: 'The Valley of the Son of Ennom', when: 'After the return',
    title: ['57:19', 'peace, peace to him that is far off'], unlock: [['56:9', '57:21']],
    steps: [
      ['say', `The watchmen of the people are blind, dumb dogs not able to bark. The just man perishes and no man lays it to heart. Under the green trees and in the torrents the old rites have come back. Then the voice changes.`],
      ['write', '57:1', '57:2'],
      ['write', '57:14', '57:21']
    ],
    why: `In this valley, at Topheth, children had been passed through the fire (4 Kings 23:10). The oracle speaks of {{57:5|sacrificing children in the torrents}}.`,
    echo: `On Holy Saturday the Church sings verses 1–2 of Christ in the tomb: Ecce quomodo moritur justus. Saint Paul takes up verse 19 (Ephesians 2:17).`
  });

  N.push({
    id: 'fast', act: A, map: 'city', at: [1040, 900], mode: 'body', icon: 'bread', thread: 'justice', req: ['spirit'],
    place: 'The Streets of the City', when: 'After the return',
    title: ['58:7', 'Deal thy bread to the hungry'], unlock: [['58:1', '58:14']],
    steps: [
      ['say', `The people fast, and complain that God takes no notice.`],
      ['write', '58:1', '58:3'],
      ['ask', {
        prompt: `They ask why their fasting is not regarded. Which word is the answer?`,
        options: [['40:1', 'Be comforted, be comforted, my people'], ['22:12', 'call to weeping, and to mourning, to baldness, and to girding with sackcloth'], ['58:7', 'Deal thy bread to the hungry']],
        right: 2,
        wrong: `It is not more sackcloth that is asked of them, nor is it yet the hour of comfort. Look at how they keep their fast.`
      }],
      ['write', '58:4', '58:7'],
      ['write', '58:8', '58:12']
    ],
    why: `The oracle looks on a city still half in ruins: {{58:12|the places that have been desolate for ages shall be built in thee}}.`,
    echo: `Read on the Friday and Saturday after Ash Wednesday, at the opening of Lent, and on the Fifth Sunday in Ordinary Time (Year A).`
  });

  N.push({
    id: 'street', act: A, map: 'city', at: [1128, 1420], mode: 'body', icon: 'scales', thread: 'justice', req: ['spirit'],
    place: 'The Open Place by the Gate', when: 'After the return',
    title: ['59:14', 'truth hath fallen down in the street'], unlock: [['59:1', '59:21']],
    steps: [
      ['say', `If salvation is slow, it is not that the arm of the Lord has grown short. The prophet makes the people's confession for them; and when there is no man to stand up, the Lord puts on justice as a breastplate and comes himself.`],
      ['write', '59:1', '59:2'],
      ['write', '59:14', '59:17'],
      ['write', '59:20', '59:21']
    ],
    why: `{{59:14|truth hath fallen down in the street}}: judgment was given in the open place at the gate of a city.`,
    echo: `Saint Paul quotes verses 7–8 (Romans 3:15–17) and verse 20 (Romans 11:26). The armour of verse 17 returns in Ephesians 6:14–17.`
  });

  N.push({
    id: 'arise', act: A, map: 'city', at: [1600, 640], mode: 'body', icon: 'sunrise', thread: 'nations', req: ['spirit'], spine: true,
    place: 'Mount Olivet, at Sunrise', when: 'After the return',
    title: ['60:1', 'Arise, be enlightened, O Jerusalem'], unlock: [['60:1', '60:22']], music: 'gloria_palestrina',
    steps: [
      ['say', `The heart of the third book. Darkness covers the earth, and the sun comes up upon this one small, half-built city; and the nations begin to walk towards it.`],
      ['write', '60:1', '60:6'],
      ['write', '60:18', '60:20']
    ],
    why: `Seen from mount Olivet, the sun rises behind you and its light falls first upon the city: the glory of the Lord {{60:1|is risen upon thee}}.`,
    echo: `Read on the Epiphany, when the wise men come from the east with gold and frankincense (Matthew 2:11); verse 6 is its Gradual, Omnes de Saba venient. The Apocalypse sees the city that has no need of the sun (21:23–26).`
  });

  N.push({
    id: 'walls', act: A, map: 'city', at: [900, 544], mode: 'body', icon: 'tower', thread: 'comfort', req: ['spirit'],
    place: 'Upon the Walls', when: 'After the return',
    title: ['62:1', 'For Sion\'s sake I will not hold my peace'], unlock: [['62:1', '62:12']],
    steps: [
      ['say', `The walls were still broken down. The prophet sets watchmen upon them all the same, and their charge is to give the Lord no silence.`],
      ['write', '62:1', '62:7'],
      ['write', '62:10', '62:12']
    ],
    why: `{{62:6|Upon thy walls, O Jerusalem, I have appointed watchmen}}.`,
    echo: `Read at the Vigil Mass of Christmas, and at the Mass at Dawn.`
  });

  N.push({
    id: 'bosra', act: A, map: 'world', at: [35.61, 30.73], mode: 'vision', icon: 'press', thread: 'holy', req: ['spirit'],
    place: 'Bosra, in Edom', when: 'After the return',
    title: ['63:3', 'I have trodden the winepress alone'], unlock: [['63:1', '63:6']], music: 'dies_irae',
    steps: [
      ['say', `A watchman's challenge, and a traveller's answer. One comes up from Edom in dyed garments, alone.`],
      ['write', '63:1', '63:6']
    ],
    why: `{{63:1|Who is this that cometh from Edom, with dyed garments from Bosra}}. The prophet sees him coming; Edom lies south of the salt sea.`,
    echo: `The Apocalypse sees the Word of God in a garment sprinkled with blood, treading the winepress (19:13–15). In the older Roman Missal this place is read in Holy Week.`
  });

  N.push({
    id: 'lament', act: A, map: 'city', at: [1185, 445], mode: 'body', icon: 'jar', thread: 'holy', req: ['spirit'], spine: true,
    place: 'The Burnt House', when: 'After the return',
    title: ['64:1', 'O that thou wouldst rend the heavens'], unlock: [['63:7', '64:12']], music: 'civitas_byrd',
    steps: [
      ['say', `The longest prayer in the book. It begins from the mercies of old, and comes at last to the place where the fathers praised God.`],
      ['write', '63:15', '63:17'],
      ['write', '64:1', '64:4'],
      ['write', '64:8', '64:12']
    ],
    why: `{{64:11|The house of our holiness, and of our glory, where our fathers praised thee, is burnt with fire}}.`,
    echo: `Read on the First Sunday of Advent (Year B). The Advent prose Rorate caeli sings these verses: Ne irascaris, Domine. William Byrd set them, as Civitas sancti tui, among the Catholics of England in the years when this Bible was being made. Saint Paul quotes 64:4 (1 Corinthians 2:9).`
  });

  N.push({
    id: 'achor', act: A, map: 'world', at: [35.42, 31.84], mode: 'body', icon: 'newearth', thread: 'nations', req: ['spirit'], spine: true,
    place: 'The Valley of Achor', when: 'After the return',
    title: ['65:17', 'I create new heavens, and a new earth'], unlock: [['65:1', '65:25']], music: ['haec_dies', 'victimae'],
    steps: [
      ['say', `The answer to the prayer. The Lord has been found by those who did not seek him; and for his servants he makes all things new.`],
      ['write', '65:1', '65:2'],
      ['write', '65:17', '65:25']
    ],
    why: `{{65:10|the valley of Achor into a place for the herds to lie down in}}: the valley near Jericho whose name means trouble (Josue 7:26).`,
    echo: `Saint Paul quotes verses 1–2 (Romans 10:20–21). Saint John sees the new heaven and the new earth (Apocalypse 21:1). Verses 17–21 are read in the fourth week of Lent.`
  });

  N.push({
    id: 'throne', act: A, map: 'city', at: [1200, 330], mode: 'body', icon: 'throne', thread: 'holy', req: ['arise', 'lament', 'achor'], spine: true,
    place: 'The Holy Mount', when: 'When the house of the Lord was rising again',
    title: ['66:13', 'As one whom the mother caresseth, so will I comfort you'], unlock: [['66:1', '66:24']], music: 'sanctus_byrd',
    steps: [
      ['say', `The house of the Lord was built again, and finished in the sixth year of Darius the king (1 Esdras 6:15). The last chapter of the scroll begins by asking what house could hold him.`],
      ['write', '66:1', '66:2'],
      ['write', '66:10', '66:14'],
      ['write', '66:18', '66:19'],
      ['write', '66:22', '66:23']
    ],
    why: `The nations are brought {{66:20|to my holy mountain Jerusalem}}.`,
    echo: `Verses 10–11 are the Introit of the Fourth Sunday of Lent, Laetare Jerusalem. Read on the Fourteenth Sunday in Ordinary Time (Year C). Saint Stephen quotes verses 1–2 before the council (Acts 7:49–50).`
  });
})();
