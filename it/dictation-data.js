// Existing course recordings used by dictation and offline downloads.
const IT_DICTATION = [
  {
    "sounds": [
      "pala",
      "palla",
      "casa",
      "cassa",
      "cena",
      "bagno",
      "figlio"
    ],
    "scene": [
      "Ciao, come ti chiami?",
      "Mi chiamo Sara. E tu?",
      "Io sono Luca. Piacere!"
    ],
    "extras": [
      "cena",
      "che",
      "gelato",
      "spaghetti",
      "scena",
      "schema",
      "bagno",
      "figlio",
      "pala",
      "palla",
      "casa",
      "cassa",
      "lo zaino",
      "gli zaini",
      "l’amica",
      "le amiche",
      "Mi chiamo Eva.",
      "Ho diciotto anni.",
      "Mi chiamo Luca. Ho vent’anni.",
      "lo",
      "sono",
      "è",
      "Io ho diciotto anni.",
      "mi chiamo"
    ]
  },
  {
    "scene": [
      "Buongiorno, come si chiama?",
      "Mi chiamo Marta. Lavoro qui vicino.",
      "Piacere, sono Luca."
    ],
    "extras": [
      "lavoro",
      "prendo",
      "dormo",
      "finisco",
      "un amico",
      "un’amica",
      "uno studente",
      "Come si chiama?",
      "due studenti gentili",
      "Lui è Marco. È molto gentile.",
      "lavora",
      "prendiamo",
      "uno",
      "gentili",
      "Come si chiama Lei?",
      "Lei come si chiama?",
      "Mi può dire come si chiama?"
    ]
  },
  {
    "scene": [
      "Ti va di andare al cinema sabato?",
      "Volentieri! A che ora?",
      "Alle otto davanti al cinema."
    ],
    "extras": [
      "posso venire",
      "voglio uscire",
      "devo andare",
      "alle otto",
      "all’una",
      "le nove meno un quarto",
      "a Roma",
      "in Italia",
      "in treno",
      "Vuoi andare al cinema domenica alle sette?",
      "posso",
      "vuoi",
      "dobbiamo",
      "vado",
      "a",
      "in",
      "le otto e quarantacinque",
      "quinto"
    ]
  },
  {
    "scene": [
      "Buongiorno, vorrei spedire un pacco.",
      "Ha scritto l’indirizzo?",
      "Sì, è qui sulla scatola."
    ],
    "extras": [
      "al cinema",
      "sul tavolo",
      "del pane",
      "C’è un pacco.",
      "Ci sono due lettere.",
      "la mia lettera",
      "A che ora apre l’ufficio postale?",
      "A presto!",
      "sul",
      "al",
      "del",
      "ci sono",
      "c’è",
      "mia",
      "gennaio"
    ]
  },
  {
    "scene": [
      "Buongiorno. Cosa prende?",
      "Un cappuccino e un cornetto, grazie.",
      "Subito!"
    ],
    "extras": [
      "Anna è arrivata.",
      "Anna e Giulia sono arrivate.",
      "Ho camminato.",
      "fatto",
      "preso",
      "bevuto",
      "visto",
      "sono dovuta uscire",
      "Ho già mangiato.",
      "Ci siamo andati ieri.",
      "Un tè, per favore. Ieri ho bevuto un caffè.",
      "è arrivata",
      "sono partite",
      "ho",
      "ci",
      "già"
    ]
  },
  {
    "scene": [
      "Vorrei un biglietto per Bologna.",
      "Solo andata?",
      "Andata e ritorno, per favore."
    ],
    "extras": [
      "parlerò",
      "partirai",
      "andrò",
      "avrò",
      "sarò",
      "farò",
      "Quando avrò finito, partirò.",
      "Se pioverà, resteremo a casa.",
      "andata e ritorno",
      "Che tempo fa?",
      "Piove.",
      "Un biglietto per Bologna, per favore. Da quale binario parte il treno?",
      "partiremo",
      "avrò finito",
      "pioverà",
      "piove"
    ]
  },
  {
    "scene": [
      "Per me gli spaghetti, grazie.",
      "E come contorno?",
      "Un’insalata, per favore."
    ],
    "extras": [
      "mia sorella",
      "le mie sorelle",
      "la loro sorella",
      "Mi piace l’insalata.",
      "Mi piacciono gli spaghetti.",
      "un bel piatto",
      "quello zaino",
      "Ci vogliono dieci minuti.",
      "Ci metto dieci minuti.",
      "Per me gli spaghetti. Possiamo avere il conto?",
      "piace",
      "piacciono",
      "bel",
      "quello",
      "vogliono",
      "metto"
    ]
  },
  {
    "scene": [
      "Ti è piaciuto il film?",
      "Sì, ma era un po’ lungo.",
      "Sono d’accordo."
    ],
    "extras": [
      "Da piccolo andavo al cinema.",
      "Ieri sono andato al cinema.",
      "Il film era già iniziato quando siamo arrivati.",
      "Volevo andare al cinema.",
      "Il film era divertente. Alla fine tutti hanno riso.",
      "andavo",
      "pioveva",
      "è arrivata",
      "era già iniziato",
      "era iniziato",
      "volevo",
      "secondo me"
    ]
  },
  {
    "scene": [
      "Vorrei due etti di parmigiano.",
      "Altro?",
      "Sì, queste mele. Ne prendo tre."
    ],
    "extras": [
      "La vedo.",
      "Le ho comprate.",
      "Lo so.",
      "Lo sapevo.",
      "Lo saprò.",
      "Ne prendo due.",
      "Ce l’ho.",
      "Ce n’è.",
      "Lo posso comprare.",
      "Posso comprarlo.",
      "Vorrei del pane. Di mele ne prendo quattro.",
      "le",
      "ne",
      "Io le ho comprate.",
      "Io lo posso comprare.",
      "Io posso comprarlo.",
      "ce l’ho",
      "due etti di parmigiano"
    ]
  },
  {
    "scene": [
      "Posso provare questa giacca?",
      "Certo. Il camerino è lì a destra.",
      "Grazie! Quanto costa?"
    ],
    "extras": [
      "Mi vesto.",
      "Marta e Anna si sono vestite.",
      "Si incontrano.",
      "Qui si paga in contanti.",
      "Mi devo vestire.",
      "Devo vestirmi.",
      "Che taglia è? Posso pagare con la carta?",
      "mi",
      "veste",
      "si sono vestite",
      "mi devo vestire",
      "devo vestirmi",
      "io mi devo vestire",
      "io devo vestirmi",
      "si",
      "Che taglia è?",
      "Di che taglia è?"
    ]
  },
  {
    "scene": [
      "Scusi, dov’è la piazza?",
      "Vada dritto e poi giri a destra.",
      "Grazie mille!"
    ],
    "extras": [
      "La chiamo.",
      "Le telefono.",
      "Le posso telefonare.",
      "Posso telefonarle.",
      "Gira a destra.",
      "Prendilo.",
      "Non lo prendere.",
      "Non prenderlo.",
      "Vai dritto e gira a sinistra. La piazza è lì.",
      "la",
      "le",
      "gira a destra",
      "gira a destra, per favore",
      "per favore, gira a destra",
      "puoi girare a destra?",
      "puoi girare a destra, per favore?",
      "potresti girare a destra?",
      "prendilo",
      "non lo prendere",
      "non prenderlo",
      "le posso telefonare",
      "posso telefonarle",
      "io le posso telefonare",
      "io posso telefonarle"
    ]
  },
  {
    "scene": [
      "Ti piacerebbe andare al concerto?",
      "Sì, volentieri. Potresti prenotare due biglietti?",
      "Certo, controllo subito."
    ],
    "extras": [
      "Vorrei un biglietto.",
      "Dovresti prenotare.",
      "Potresti venire?",
      "Sarei andata, ma non ho trovato un biglietto.",
      "Ha detto che sarebbe venuta.",
      "Ti piacerebbe andare al concerto? Potresti prendere due biglietti?",
      "vorrei",
      "dovresti",
      "potresti",
      "sarei andata",
      "sarebbe venuta",
      "avrei comprato"
    ]
  }
];
