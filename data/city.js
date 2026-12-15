/* A plan of Jerusalem in the days of the kings of Juda.  Schematic: the lie of the
   hills, valleys and waters follows the ground, but the walls, houses and several
   sites are drawn by conjecture.  Units are roughly metres; north is up. */
window.CITY = {
  width: 2200, height: 1900,

  /* Where the city sits on the world map. */
  world: [35.235, 31.778],

  /* Built-up ground.  `ruined` is how much of it still stands in the second and third books. */
  quarters: [
    { id: 'mount',  houses: 0,   poly: [[1080, 300], [1340, 290], [1352, 600], [1072, 606]] },
    { id: 'ophel',  houses: 0.3, standing: 0.25, poly: [[1072, 606], [1352, 600], [1338, 770], [1100, 790]] },
    { id: 'david',  houses: 1.0, standing: 0.45, poly: [[1100, 790], [1338, 770], [1318, 1000], [1268, 1250], [1200, 1450], [1128, 1482], [1096, 1300], [1112, 1050]] },
    { id: 'second', houses: 0.8, standing: 0.08, poly: [[1075, 530], [820, 548], [560, 630], [520, 1050], [640, 1380], [900, 1500], [1128, 1482], [1096, 1300], [1112, 1050], [1100, 790], [1072, 606]] }
  ],

  /* Walls, as lines.  The old wall rings the temple mount, Ophel and the city of David;
     the outer wall takes in the newer quarter on the western hill (2 Paralipomenon 32:5). */
  walls: [
    { id: 'old-east',  p: [[1080, 300], [1340, 290], [1352, 600], [1338, 770], [1318, 1000], [1268, 1250], [1200, 1450], [1128, 1482]] },
    { id: 'old-west',  p: [[1080, 300], [1072, 606], [1100, 790], [1112, 1050], [1096, 1300], [1128, 1482]] },
    { id: 'outer',     p: [[1075, 530], [820, 548], [560, 630], [520, 1050], [640, 1380], [900, 1500], [1128, 1482]] }
  ],

  gates: [
    { n: 'the fish gate', at: [820, 548], label: [820, 520] },
    { n: 'the gate of the valley', at: [528, 880], label: [436, 842] },
    { n: 'the gate of the fountain', at: [1128, 1482], label: [1010, 1530] },
    { n: 'the east gate', at: [1352, 450], label: [1404, 500] }
  ],

  temple: { house: [1150, 410, 96, 46], porch: [1246, 414, 14, 38], altar: [1276, 420, 24, 24], court: [1112, 372, 214, 122] },
  palace: [[1118, 650, 70, 46], [1196, 640, 46, 34], [1206, 684, 60, 40], [1278, 700, 50, 44], [1130, 706, 52, 34]],

  /* Valleys and torrent beds. */
  valleys: [
    { n: 'the torrent Cedron', p: [[1520, 100], [1470, 400], [1440, 700], [1420, 1000], [1350, 1300], [1250, 1560], [1210, 1720], [1190, 1900]], label: [1452, 560], a: 80 },
    { n: 'the valley of the son of Ennom', p: [[430, 460], [400, 900], [470, 1300], [700, 1570], [1000, 1650], [1210, 1720]], label: [560, 1500], a: 34 },
    { n: '', p: [[990, 560], [1040, 800], [1062, 1100], [1086, 1400]], faint: true }
  ],

  /* Ridges, drawn as hatching: [points, half-width]. */
  hills: [
    { p: [[1700, 80], [1760, 400], [1790, 800], [1740, 1200], [1640, 1560]], w: 120 },
    { p: [[700, 640], [660, 900], [720, 1200], [860, 1400]], w: 60 },
    { p: [[1210, 320], [1215, 700], [1200, 1000], [1170, 1380]], w: 34 },
    { p: [[240, 300], [200, 800], [260, 1300], [420, 1700]], w: 90 },
    { p: [[700, 1740], [1000, 1800], [1400, 1790]], w: 70 }
  ],

  waters: [
    { kind: 'spring', n: 'Gihon', at: [1322, 1030], label: [1372, 1040] },
    { kind: 'tunnel', p: [[1322, 1030], [1290, 1100], [1300, 1180], [1240, 1260], [1230, 1340], [1160, 1400], [1140, 1428]] },
    { kind: 'pool', n: 'Siloe', rect: [1118, 1428, 46, 30], label: [1052, 1452] },
    { kind: 'pool', n: 'the lower pool', rect: [1166, 1496, 40, 26], label: [1262, 1522] },
    { kind: 'pool', n: 'the upper pool', rect: [682, 414, 60, 38], label: [712, 396] },
    { kind: 'conduit', p: [[712, 452], [760, 500], [820, 548]] }
  ],

  roads: [
    { n: 'to Nobe and Anathoth', p: [[1000, 536], [1002, 380], [1012, 200], [1022, 0]], label: [1060, 60], exit: 'n' },
    { n: 'the way of the fuller\'s field', p: [[820, 548], [716, 462], [600, 372], [430, 250], [260, 120], [150, 0]], label: [420, 300], a: 37 },
    { n: 'to Bethlehem', p: [[1128, 1482], [1104, 1640], [1050, 1790], [1010, 1900]], label: [960, 1840], exit: 's' },
    { n: 'to Sorec and the sea', p: [[528, 880], [380, 870], [200, 850], [0, 836]], label: [150, 820], exit: 'w' },
    { n: 'to Jericho and the wilderness', p: [[1352, 450], [1462, 470], [1560, 450], [1700, 480], [1900, 440], [2200, 410]], label: [1960, 410], exit: 'e' }
  ],

  tombs: [[1468, 1060], [1482, 1100], [1478, 1140], [1466, 1180], [1450, 1220]],

  labels: [
    { t: 'THE HOUSE OF THE LORD', at: [1212, 392], s: 0, sp: 0.2 },
    { t: 'the king\'s house', at: [1220, 760], s: 0, italic: true },
    { t: 'OPHEL', at: [1268, 628], s: 0, sp: 0.4 },
    { t: 'THE CITY OF DAVID', at: [1222, 1120], s: 1, a: 80, sp: 0.3 },
    { t: 'THE SECOND', at: [790, 980], s: 1, sp: 0.5 },
    { t: 'MOUNT OLIVET', at: [1830, 760], s: 2, a: 84, sp: 0.5 },
    { t: 'Topheth', at: [830, 1700], s: 0, italic: true },
    { t: 'the sepulchres', at: [1560, 1140], s: 0, italic: true }
  ]
};
