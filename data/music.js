/* The music: recordings of chant and of Mass settings, all released by their makers under free licences
   and fetched from Wikimedia Commons as MP3.  To add a recording, put the file in assets/audio and add an entry here.
   `isaias` is the verse of Isaias that the piece sings, if it sings one. */
window.MUSIC = {
  /* The order of the list from which a listener may choose (js/ui.js names the groups). */
  "groups": [
    { "key": "palestrina", "ids": ["kyrie_palestrina", "gloria_palestrina", "sanctus_palestrina", "agnus_palestrina"] },
    { "key": "byrd", "ids": ["kyrie_byrd", "sanctus_byrd", "agnus_byrd", "civitas_byrd"] },
    { "key": "chant", "ids": ["kyrie_xi", "pater_noster", "rorate_caeli", "rorate_introit", "veni_emmanuel", "puer_natus", "ecce_lignum", "haec_dies", "victimae", "veni_sancte", "dies_irae"] }
  ],
  "tracks": {
    "rorate_caeli": {
      "file": "assets/audio/rorate_caeli.mp3",
      "name": "Rorate caeli",
      "what": "Gregorian chant for Advent, on Isaias 45:8",
      "latin": "Rorate caeli desuper, et nubes pluant justum.",
      "isaias": "45:8",
      "by": "Sung by Inritter",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "source": "https://commons.wikimedia.org/wiki/File:Rorate_Caeli_~_Gregorian_Chant.ogg",
      "seconds": 142
    },
    "rorate_introit": {
      "file": "assets/audio/rorate_introit.mp3",
      "name": "Rorate caeli desuper",
      "what": "Introit of the Fourth Sunday of Advent, on Isaias 45:8",
      "latin": "Rorate caeli desuper, et nubes pluant justum: aperiatur terra, et germinet Salvatorem.",
      "isaias": "45:8",
      "by": "Sung by Membeth",
      "license": "Public domain",
      "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Rorate.ogg",
      "seconds": 62
    },
    "puer_natus": {
      "file": "assets/audio/puer_natus.mp3",
      "name": "Puer natus est nobis",
      "what": "Introit of Christmas Day, on Isaias 9:6",
      "latin": "Puer natus est nobis, et filius datus est nobis.",
      "isaias": "9:6",
      "by": "Sung by Membeth",
      "license": "Public domain",
      "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Puer.natus.est.ogg",
      "seconds": 78
    },
    "sanctus_palestrina": {
      "file": "assets/audio/sanctus_palestrina.mp3",
      "name": "Sanctus",
      "what": "Palestrina, Missa Papae Marcelli. The Sanctus is the song of the seraphim, Isaias 6:3",
      "latin": "Sanctus, Sanctus, Sanctus Dominus Deus Sabaoth. Pleni sunt caeli et terra gloria tua.",
      "isaias": "6:3",
      "by": "European Archive, by way of Musopen",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "source": "https://commons.wikimedia.org/wiki/File:Missa_Papae_Marcelli_-_IV._Sanctus.flac",
      "seconds": 354
    },
    "kyrie_palestrina": {
      "file": "assets/audio/kyrie_palestrina.mp3",
      "name": "Kyrie",
      "what": "Palestrina, Missa Papae Marcelli",
      "latin": "Kyrie eleison. Christe eleison. Kyrie eleison.",
      "isaias": null,
      "by": "European Archive, by way of Musopen",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "source": "https://commons.wikimedia.org/wiki/File:Missa_Papae_Marcelli_-_I._Kyrie.flac",
      "seconds": 214
    },
    "gloria_palestrina": {
      "file": "assets/audio/gloria_palestrina.mp3",
      "name": "Gloria",
      "what": "Palestrina, Missa Papae Marcelli",
      "latin": "Gloria in excelsis Deo, et in terra pax hominibus bonae voluntatis.",
      "isaias": null,
      "by": "European Archive, by way of Musopen",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "source": "https://commons.wikimedia.org/wiki/File:Missa_Papae_Marcelli_-_II._Gloria.flac",
      "seconds": 314
    },
    "agnus_palestrina": {
      "file": "assets/audio/agnus_palestrina.mp3",
      "name": "Agnus Dei",
      "what": "Palestrina, Missa Papae Marcelli. Compare Isaias 53:7",
      "latin": "Agnus Dei, qui tollis peccata mundi, miserere nobis.",
      "isaias": "53:7",
      "by": "European Archive, by way of Musopen",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "source": "https://commons.wikimedia.org/wiki/File:Missa_Papae_Marcelli_-_V._Agnus_Dei_I.flac",
      "seconds": 148
    },
    "sanctus_byrd": {
      "file": "assets/audio/sanctus_byrd.mp3",
      "name": "Sanctus",
      "what": "William Byrd, Mass for Four Voices. Isaias 6:3",
      "latin": "Sanctus, Sanctus, Sanctus Dominus Deus Sabaoth.",
      "isaias": "6:3",
      "by": "Ensemble Morales, by way of Musopen",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
      "source": "https://commons.wikimedia.org/wiki/File:Byrd_4-Part_Mass_-_Sanctus.ogg",
      "seconds": 226
    },
    "kyrie_byrd": {
      "file": "assets/audio/kyrie_byrd.mp3",
      "name": "Kyrie",
      "what": "William Byrd, Mass for Four Voices",
      "latin": "Kyrie eleison. Christe eleison. Kyrie eleison.",
      "isaias": null,
      "by": "Ensemble Morales, by way of Musopen",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
      "source": "https://commons.wikimedia.org/wiki/File:Byrd_4-Part_Mass_-_Kyrie.ogg",
      "seconds": 138
    },
    "agnus_byrd": {
      "file": "assets/audio/agnus_byrd.mp3",
      "name": "Agnus Dei",
      "what": "William Byrd, Mass for Four Voices. Compare Isaias 53:7",
      "latin": "Agnus Dei, qui tollis peccata mundi, dona nobis pacem.",
      "isaias": "53:7",
      "by": "Ensemble Morales, by way of Musopen",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
      "source": "https://commons.wikimedia.org/wiki/File:Byrd_4-Part_Mass_-_Agnus_Dei.ogg",
      "seconds": 199
    },
    "civitas_byrd": {
      "file": "assets/audio/civitas_byrd.mp3",
      "name": "Civitas sancti tui",
      "what": "William Byrd, motet on Isaias 64:10",
      "latin": "Civitas sancti tui facta est deserta. Sion deserta facta est, Jerusalem desolata est.",
      "isaias": "64:10",
      "by": "The Tudor Consort, directed by Alastair Carey; live in the parish church of Ordizia, Spain",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
      "source": "https://commons.wikimedia.org/wiki/File:The_Tudor_Consort_-_02_-_William_Byrd_-_Civitas_Sancti_Tui.ogg",
      "seconds": 290
    },
    "veni_emmanuel": {
      "file": "assets/audio/veni_emmanuel.mp3",
      "name": "Veni, veni Emmanuel",
      "what": "Advent hymn on the O Antiphons. Isaias 7:14; 11:1; 22:22",
      "latin": "Veni, veni Emmanuel, captivum solve Israel.",
      "isaias": "7:14",
      "by": "Sung in the Church of the Missionary Fathers, Kraków; recorded by MeteorTV Misjonarze",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
      "source": "https://commons.wikimedia.org/wiki/File:Veni,_Veni_Emmanuel_-_Ko%C5%9Bciele_Ksi%C4%99%C5%BCy_Misjonarzy_w_Krakowie.opus",
      "seconds": 256
    },
    "dies_irae": {
      "file": "assets/audio/dies_irae.mp3",
      "name": "Dies irae",
      "what": "Sequence of the Mass for the Dead. Compare Isaias 13:9",
      "latin": "Dies irae, dies illa, solvet saeclum in favilla.",
      "isaias": "13:9",
      "by": "Sung by Membeth",
      "license": "Public domain",
      "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Dies.irae.ogg",
      "seconds": 434
    },
    "veni_sancte": {
      "file": "assets/audio/veni_sancte.mp3",
      "name": "Veni Sancte Spiritus",
      "what": "Sequence of Pentecost. Compare Isaias 61:1",
      "latin": "Veni, Sancte Spiritus, et emitte caelitus lucis tuae radium.",
      "isaias": "61:1",
      "by": "Sung by Membeth",
      "license": "Public domain",
      "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Veni.sancte.spiritus.ogg",
      "seconds": 157
    },
    "victimae": {
      "file": "assets/audio/victimae.mp3",
      "name": "Victimae paschali laudes",
      "what": "Sequence of Easter Day",
      "latin": "Victimae paschali laudes immolent Christiani.",
      "isaias": null,
      "by": "Sung by Membeth",
      "license": "Public domain",
      "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Ostersequenz.ogg",
      "seconds": 102
    },
    "ecce_lignum": {
      "file": "assets/audio/ecce_lignum.mp3",
      "name": "Ecce lignum Crucis",
      "what": "Good Friday, at the showing of the Cross",
      "latin": "Ecce lignum Crucis, in quo salus mundi pependit. Venite, adoremus.",
      "isaias": null,
      "by": "Sung by Membeth",
      "license": "Public domain",
      "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
      "source": "https://commons.wikimedia.org/wiki/File:Ecce.lignum.Crucis.ogg",
      "seconds": 53
    },
    "pater_noster": {
      "file": "assets/audio/pater_noster.mp3",
      "name": "Pater noster",
      "what": "The Lord's Prayer, as it is sung at Mass",
      "latin": "Pater noster, qui es in caelis, sanctificetur nomen tuum.",
      "isaias": null,
      "by": "The Tudor Consort",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
      "source": "https://commons.wikimedia.org/wiki/File:The_Tudor_Consort_-_17_-_Pater_Noster.ogg",
      "seconds": 92
    },
    "haec_dies": {
      "file": "assets/audio/haec_dies.mp3",
      "name": "Haec dies",
      "what": "Gradual of Easter Day",
      "latin": "Haec dies quam fecit Dominus: exsultemus et laetemur in ea.",
      "isaias": null,
      "by": "The Tudor Consort",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
      "source": "https://commons.wikimedia.org/wiki/File:The_Tudor_Consort_-_07_-_Gradual_-_Haec_Dies.ogg",
      "seconds": 109
    },
    "kyrie_xi": {
      "file": "assets/audio/kyrie_xi.mp3",
      "name": "Kyrie XI, Orbis factor",
      "what": "Gregorian chant, Mass XI",
      "latin": "Kyrie eleison. Christe eleison. Kyrie eleison.",
      "isaias": null,
      "by": "Sung by Paterm",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
      "source": "https://commons.wikimedia.org/wiki/File:Kyrie_XI.ogg",
      "seconds": 35
    }
  }
};
