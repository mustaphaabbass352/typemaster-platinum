/* TypeMaster Platinum 2 - content: words, passages, lesson plan, coach lines. */
(function (root) {
  'use strict';
  const TM = root.TM = root.TM || {};
  const W = s => s.trim().split(/\s+/);

  const EN = W(`
  a as ad all ask fad lad dad sad fall lass salad flask alas falls asks adds flak dads lads fads lads salsa
  she he has had his hid hi if is like life file field glad glass leaf safe ideal shelf eagle hill half flash slide
  desk seed feed keel legal hedge deals jade fields shield geese dish fish leash sash gold hail jail kale lake fake
  sail self shelf idea head heal held shade slid glide fiddle giggle hassle lease flag edge ledge sled silk skill
  the that this there three truth year right light their just still after first start earth river study they try
  yet tree street rule true fruit guitar letter sister little thirty eight rate late great tiger fight drift
  sugar hurry rusty style title guide height theatre sturdy jury duty fire tired tall tidy gift greet stairs
  you your out our work word world water who how two own pool people paper power open otherow would could quite quiet
  quick quote upon up top two stop sport photo poet profit route royal square squad equal require outlook hopeful workshop
  copper powder polish flower tower proper report pearl purple tulip equip plaque opaque
  be been before number never ever over every move give above believe between above member remember November brave
  velvet marble bubble kingdom morning evening behind beyond bright robin human moment memory number thumb nimble
  violin villa vibrant beam ribbon invent environment government mountain remain bamboo vine seven eleven
  can come city cycle cloud close clock back black check zero zebra lazy crazy breeze frozen size prize maze
  box fix six mix next text exact extra expert explore oxygen complex axis wax relax fox
  magic music picnic circle chance chemist accent ocean success welcome machine kitchen pocket jacket
  and are at but by did do down each find for from get go good hand have here high home house in into it its know
  large last learn left less line live long look made make many may mean men might mile more most much must my name near
  need new night no not now of off often old on once one only or page part place plant play point put read real run said
  same saw say school sea second see seem sentence set should show side small so some something sometimes song soon
  sound spell stand state story such take talk tell than thank them then these thing think those thought through time
  to together took turn under until us use very walk want was watch way we well went were what when where which
  while white why will with without wood write young
  amber anchor arch autumn balance basket bridge bronze button cabin candle canvas carbon castle cedar chapter
  cinder coast cobalt compass cotton craft crystal current dawn deliver distant dream early echo ember engine
  falcon feather ferry finger forest foundry furnace garden glacier granite harbour harvest hammer hollow horizon
  honest iron island ivory journal journey ladder lantern launch leather letter library linen magnet maple market
  meadow metal method midnight mineral mirror needle nickel north notebook orchard paint parcel patient pattern
  pebble pencil pepper platinum pioneer planet pocket polite press print quarry rapid rhythm rocket saddle sailor
  sandstone satin shadow signal silver simple sketch solid spark spindle spring station steady steel stone storm
  summer sunrise swift table temper thread ticket timber travel tunnel valley vessel village voyage wagon weather
  whistle window winter wonder workbench yellow zinc
  `);

  const WORDS = {
    en: Array.from(new Set(EN)),
    es: W(`el la de y a en un ser se no haber por con su para como estar tener le lo todo pero más hacer o poder decir este
      ir otro ese si yo ya ver dar cuando mucho saber qué vida mano tiempo año día mundo casa agua luz amigo camino jardín verano
      invierno sencillo viento sol puerta ventana ciudad letra plata hierro fuego noche mañana libro papel tinta mesa montaña río
      barco pájaro música palabra escuela trabajo familia pequeño grande rápido lento azul verde blanco negro nueve siete cielo`),
    fr: W(`le de un être et à il avoir ne je son que se qui ce dans en du elle au pour pas vous par sur faire plus dire me on mon
      temps vie main monde maison eau lumière ami route jardin été hiver simple vent soleil chemin chanson musique ville fleuve
      porte fenêtre lettre argent fer feu nuit matin livre papier encre table montagne bateau oiseau mot école travail famille
      petit grand rapide lent bleu vert blanc noir neuf sept ciel atelier métal forge cloche marché pierre`),
    de: W(`der die und in den von zu das mit sich des auf für ist im dem nicht ein eine als auch es an werden aus er hat dass sie
      nach wird bei zeit leben hand welt haus wasser licht freund weg garten sommer winter einfach wind sonne lied musik stadt
      fluss tür fenster brief silber eisen feuer nacht morgen buch papier tinte tisch berg schiff vogel wort schule arbeit familie
      klein groß schnell langsam blau grün weiß schwarz neun sieben himmel werkstatt metall glocke markt stein`),
    pt: W(`o de a e que do da em um para é com não uma os no se na por mais as dos como mas ao ele das tem seu sua ou ser quando
      muito há nos já está eu também só pelo pela até isso ela entre era depois sem mesmo aos quem nas porta janela cidade letra
      prata ferro fogo noite manhã livro papel tinta mesa montanha rio barco pássaro música palavra escola trabalho família
      pequeno grande rápido lento azul verde branco preto nove sete céu oficina metal sino mercado pedra luz amigo`),
    it: W(`il di che e la un a per in è non con si da una su le come ma mi ha io lo sono anche questo ci più o se tempo vita mano
      mondo casa acqua luce amico strada giardino estate inverno semplice vento sole canzone musica città fiume porta finestra
      lettera argento ferro fuoco notte mattina libro carta inchiostro tavolo montagna barca uccello parola scuola lavoro famiglia
      piccolo grande veloce lento azzurro verde bianco nero nove sette cielo officina metallo campana mercato pietra`)
  };

  /* Original passages written for this app. */
  const PASSAGES = {
    en: [
      `The foundry opens before sunrise. Someone lights the furnace, someone else sweeps the floor, and for a few minutes the only sound is the slow tick of warming iron. Then the first ladle tips, and the day begins in a bright thin line of silver.`,
      `Good typing is mostly quiet. The hands stay low, the wrists float, and each finger travels only as far as it must. Speed arrives later, almost by accident, once the small movements have stopped being decisions.`,
      `A magpie landed on the windowsill and looked at the tray of letters. It chose a capital Q, considered the tail, and put it back. Too heavy, perhaps, or too much personality for one bird to carry home.`,
      `There is a trick to long passages: do not look at how much is left. Look at the next word, give it your full attention, and let it go. A page is only a few hundred small goodbyes.`,
      `The ferry was late, so the passengers invented a game. Each of them described the weather as if it were a person. By the time the boat arrived, the wind had a limp, the rain owed money, and the fog was engaged to be married.`,
      `My grandfather repaired clocks and never wore a watch. He said that a man surrounded by ticking has no need to check the time; he only has to listen for the one that disagrees with the others.`,
      `If you make a mistake, slow down for the next three words instead of the next three minutes. Most errors travel in groups, and the second one usually happens because you are still thinking about the first.`,
      `On the last train home, a woman was sorting buttons into a tin: brass with brass, pearl with pearl. When the lights went out in the tunnel she kept going, and when they came back on, not one was out of place.`,
      `Rain makes a city honest. The gutters show you where the streets really lean, the awnings show you who repairs things, and the puddles hold up small, wobbling copies of every sign in town.`,
      `The recipe asked for patience, which was not in the cupboard. So they baked the bread with what they had: flour, salt, warm water, and a loud argument about the oven. It rose anyway.`,
      `Every keyboard has two small ridges, one on F and one on J. They are there so that your hands can find their way home in the dark. Trust them, and you will never need to look down.`,
      `We painted the boat twice. The first coat was for the sea, which is rude to bare wood, and the second was for us, because nobody wants to row to an island in something the colour of old soup.`,
      `The library kept one shelf for books that had been returned with notes in them. Visitors could borrow the arguments of strangers, written small in the margins, and add a reply before the due date.`,
      `At the top of the hill the map ran out. Ahead of them was a long green valley with no name printed on it, so they stood for a while, passing the pencil back and forth, and could not agree on what to call it.`,
      `Practise for ten minutes today and ten minutes tomorrow. Skill does not notice heroic weekends; it notices whether you came back. Little and often is the whole secret, and it is not even a secret.`,
      `The night watchman knew the factory by its noises. The pump coughed at midnight, the roof clicked at two, and just before dawn the whole building sighed, as though it had been holding its breath for him.`
    ],
    es: [
      `El taller abre antes del amanecer. Alguien enciende el horno, alguien barre el suelo, y durante unos minutos solo se oye el hierro que se calienta poco a poco.`,
      `Un ritmo constante en el teclado construye velocidad y confianza, una tecla cuidadosa a la vez. Practica diez minutos hoy y diez minutos mañana.`,
      `La urraca se posó en la ventana, miró las letras de plata y eligió la más brillante. Después pensó en el camino de vuelta y la dejó en su sitio.`
    ],
    fr: [
      `L'atelier ouvre avant le lever du soleil. Quelqu'un allume le four, un autre balaie le sol, et pendant quelques minutes on entend seulement le fer qui chauffe.`,
      `Un rythme régulier au clavier construit à la fois la vitesse et la confiance. Dix minutes aujourd'hui et dix minutes demain valent mieux qu'une longue soirée.`,
      `La pie se posa sur la fenêtre, regarda les lettres d'argent et choisit la plus brillante. Puis elle pensa au chemin du retour et la remit à sa place.`
    ],
    de: [
      `Die Werkstatt öffnet vor dem Sonnenaufgang. Jemand heizt den Ofen an, jemand fegt den Boden, und ein paar Minuten lang hört man nur das warme Eisen.`,
      `Ein gleichmäßiger Rhythmus an der Tastatur baut Geschwindigkeit und Selbstvertrauen auf. Zehn Minuten heute und zehn Minuten morgen sind genug.`,
      `Die Elster landete am Fenster, sah die silbernen Buchstaben an und wählte den hellsten. Dann dachte sie an den Heimweg und legte ihn zurück.`
    ],
    pt: [
      `A oficina abre antes do nascer do sol. Alguém acende o forno, alguém varre o chão, e durante alguns minutos só se ouve o ferro a aquecer devagar.`,
      `Um ritmo constante no teclado constrói velocidade e confiança, uma tecla de cada vez. Pratique dez minutos hoje e dez minutos amanhã.`,
      `A ave pousou na janela, olhou para as letras de prata e escolheu a mais brilhante. Depois pensou no caminho de volta e deixou-a no lugar.`
    ],
    it: [
      `L'officina apre prima dell'alba. Qualcuno accende il forno, qualcuno spazza il pavimento, e per qualche minuto si sente solo il ferro che si scalda.`,
      `Un ritmo costante sulla tastiera costruisce velocità e sicurezza, un tasto alla volta. Dieci minuti oggi e dieci minuti domani bastano.`,
      `La gazza si posò sulla finestra, guardò le lettere d'argento e scelse la più lucente. Poi pensò alla strada del ritorno e la rimise al suo posto.`
    ]
  };

  const LANGS = { en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch', pt: 'Português', it: 'Italiano' };
  const NAV = {
    en: ['Workshop', 'Lessons', 'Practice bench', 'The Ladder', 'Games', 'Speed test', 'Your texts', 'Progress', 'Settings'],
    es: ['Taller', 'Lecciones', 'Banco de práctica', 'La Escalera', 'Juegos', 'Prueba de velocidad', 'Tus textos', 'Progreso', 'Ajustes'],
    fr: ['Atelier', 'Leçons', 'Entraînement', "L'Échelle", 'Jeux', 'Test de vitesse', 'Vos textes', 'Progrès', 'Réglages'],
    de: ['Werkstatt', 'Lektionen', 'Übungsbank', 'Die Leiter', 'Spiele', 'Tempotest', 'Deine Texte', 'Fortschritt', 'Einstellungen'],
    pt: ['Oficina', 'Lições', 'Bancada de prática', 'A Escada', 'Jogos', 'Teste de velocidade', 'Seus textos', 'Progresso', 'Ajustes'],
    it: ['Officina', 'Lezioni', 'Banco di pratica', 'La Scala', 'Giochi', 'Test di velocità', 'I tuoi testi', 'Progressi', 'Impostazioni']
  };

  /* Ten chapters of ten lessons. Keys are introduced in pairs, one per hand where possible. */
  const CHAPTERS = [
    { id: 1, name: 'Home row', pairs: ['fj', 'dk', 'sl', 'a;'], tip: 'Feel for the small ridges on F and J. Your index fingers live there, and every other finger falls into line beside them.' },
    { id: 2, name: 'Reaching in', pairs: ['gh', 'ei'], tip: 'G and H are a sideways reach for the index fingers. Stretch, strike, and come straight back to F and J.' },
    { id: 3, name: 'Top row, first half', pairs: ['ru', 'ty'], tip: 'Reach up without lifting your palm. Only the finger that is typing should leave home.' },
    { id: 4, name: 'Top row, outer edge', pairs: ['wo', 'qp'], tip: 'Ring and little fingers are the weakest. Give them time: accuracy now, speed later.' },
    { id: 5, name: 'Bottom row, centre', pairs: ['vm', 'bn'], tip: 'Curl your fingers down towards you. B belongs to the left index finger, N to the right.' },
    { id: 6, name: 'Bottom row, outer edge', pairs: ['c,', 'x.', 'z/'], tip: 'The last letters. Tuck the finger under rather than moving the whole hand.' },
    { id: 7, name: 'Capitals and punctuation', pairs: [], tip: 'Hold Shift with the hand that is not typing the letter. Little finger down, letter, little finger up.' },
    { id: 8, name: 'Numbers', pairs: [], tip: 'The number row is a long reach. Keep one finger of each hand touching home so you can find your way back.' },
    { id: 9, name: 'Symbols', pairs: [], tip: 'Every symbol is a number key plus Shift from the other hand. Say its name as you type it.' },
    { id: 10, name: 'Fluency', pairs: [], tip: 'You know every key. Now read one word ahead of your hands and let the rhythm carry you.' }
  ];
  const METALS = [
    { name: 'Lead', min: 0, c: ['#8a929b', '#5d656e'] }, { name: 'Tin', min: 15, c: ['#c3c8cc', '#8f979e'] },
    { name: 'Copper', min: 25, c: ['#e2976b', '#a4562f'] }, { name: 'Bronze', min: 35, c: ['#d3a45a', '#8a6021'] },
    { name: 'Silver', min: 45, c: ['#f1f4f6', '#a3afb9'] }, { name: 'Gold', min: 60, c: ['#f7d774', '#b98a1c'] },
    { name: 'Platinum', min: 80, c: ['#ffffff', '#b9c9d6'] }
  ];

  /* ---------- text builders ---------- */
  function rng(seed) { let s = (seed * 48271) % 2147483647 || 1; return () => { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
  const pick = (a, r) => a[Math.floor(r() * a.length)];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function lettersUpTo(ch) { return CHAPTERS.slice(0, ch).map(c => c.pairs.join('')).join('').replace(/[^a-z]/g, ''); }
  function wordsFrom(letters, must, min, max) {
    const ok = new Set(letters), need = must ? new Set(must) : null;
    return WORDS.en.filter(w => w.length >= (min || 1) && w.length <= (max || 20) && [...w].every(c => ok.has(c)) && (!need || [...w].some(c => need.has(c))));
  }
  function joinWords(pool, r, chars) {
    const out = []; let n = 0, prev = '';
    while (n < chars) { let w = pick(pool, r); if (w === prev && pool.length > 1) w = pick(pool, r); prev = w; out.push(w); n += w.length + 1; }
    return out.join(' ');
  }
  function drill(keys, r, chars) { // short, even groups built from a few keys
    const k = [...keys], out = []; let n = 0;
    while (n < chars) {
      const a = pick(k, r), b = pick(k, r), m = Math.floor(r() * 5);
      const g = m === 0 ? a + a + a : m === 1 ? a + b + a : m === 2 ? a + a + b : m === 3 ? a + b + b : a + b + a + b;
      out.push(g); n += g.length + 1;
    }
    return out.join(' ');
  }
  function sentence(r, o) {
    o = o || {}; const n = 4 + Math.floor(r() * 5), ws = [];
    for (let i = 0; i < n; i++) ws.push(pick(o.pool || WORDS.en, r));
    if (o.caps && r() < .6) ws[1 + Math.floor(r() * (n - 1))] = pick(['Oslo', 'Lagos', 'Lima', 'Kyoto', 'Mara', 'Felix', 'Nadia', 'Tuesday', 'June', 'Abuja', 'Quito'], r);
    if (o.punct) { const i = 1 + Math.floor(r() * (n - 2)); ws[i] += pick([',', ';', ',', ':'], r); }
    return cap(ws.join(' ')) + (o.punct ? pick(['.', '.', '?', '!'], r) : '.');
  }
  const d = (r, n) => { let s = String(1 + Math.floor(r() * 9)); while (s.length < n) s += Math.floor(r() * 10); return s; };
  function numberBit(r, level) {
    const kinds = [() => d(r, 2), () => d(r, 3), () => d(r, 4), () => String(1900 + Math.floor(r() * 127)), () => d(r, 1) + '.' + d(r, 2), () => String(1 + Math.floor(r() * 12)) + ':' + String(10 + Math.floor(r() * 50)), () => d(r, 2) + '-' + d(r, 3)];
    return pick(kinds.slice(0, 2 + Math.min(5, level)), r)();
  }
  function symbolBit(r) {
    const w = pick(['ink', 'lead', 'tin', 'page', 'type', 'press', 'case'], r);
    return pick([() => w + '@example.com', () => '#' + w, () => '$' + d(r, 2), () => d(r, 2) + '%', () => '(' + w + ')', () => w + ' & ' + pick(['co', 'son', 'daughter'], r), () => d(r, 1) + ' + ' + d(r, 1) + ' = ' + d(r, 1), () => '*' + w + '*', () => '"' + w + '"', () => w + '_' + d(r, 1), () => '[' + w + ']', () => '!' + w], r)();
  }
  function bits(fn, r, chars) { const out = []; let n = 0; while (n < chars) { const b = fn(r); out.push(b); n += b.length + 1; } return out.join(' '); }

  const LESSON_KIND = ['First keys', 'Second keys', 'Both together', 'Mixed with what you know', 'Short words', 'Longer words', 'Word flow', 'Tricky pairs', 'Review', 'Proof'];
  const KIND_BY_CH = {
    1: ['F and J', 'D and K', 'S and L', 'A and semicolon', 'Whole home row', 'First words', 'Word flow', 'Alternating hands', 'Review', 'Proof'],
    6: ['C and comma', 'X and full stop', 'Z and slash', 'All six together', 'Short words', 'Longer words', 'Word flow', 'Tricky pairs', 'Review', 'Proof'],
    7: ['Left-hand capitals', 'Right-hand capitals', 'Names and places', 'Full stops', 'Commas', 'Questions and shouts', 'Apostrophes', 'Mixed punctuation', 'Review', 'Proof'],
    8: ['4 5 6 7', '3 and 8', '2 and 9', '1 and 0', 'All digits', 'Years and times', 'Numbers in words', 'Long numbers', 'Review', 'Proof'],
    9: ['! @ # $', '% ^ & *', 'Brackets', 'Quotes and dashes', 'Email shapes', 'Prices', 'Sums', 'Mixed symbols', 'Review', 'Proof'],
    10: ['Easy passage', 'Steady passage', 'Dialogue pace', 'Two passages', 'No looking down', 'Rhythm run', 'Accuracy run', 'Speed run', 'Review', 'Platinum proof']
  };
  const keyName = k => ({ ';': 'semicolon', ',': 'comma', '.': 'full stop', '/': 'slash' })[k] || k.toUpperCase();

  function lesson(n) { // n = 1..100
    const ch = Math.ceil(n / 10), step = (n - 1) % 10 + 1, c = CHAPTERS[ch - 1], r = rng(n * 7919 + 17);
    const names = (KIND_BY_CH[ch] || LESSON_KIND).slice();
    if (ch >= 2 && ch <= 5) { names[0] = [...c.pairs[0]].map(keyName).join(' and '); names[1] = [...c.pairs[1]].map(keyName).join(' and '); }
    let text = '', focus = '';
    const len = 70 + step * 14 + ch * 6;
    if (ch <= 6) {
      const neu = c.pairs.join(''), known = lettersUpTo(ch), np = c.pairs.length, punct = neu.replace(/[a-z]/g, '');
      focus = step <= np ? c.pairs[step - 1] : neu;
      if (step <= np) text = drill(c.pairs[step - 1], r, len * .45) + ' ' + drill(c.pairs.slice(0, step).join('') + (ch > 1 ? 'fj' : ''), r, len * .55);
      else if (step === np + 1) text = drill(neu, r, len);
      else {
        const short = wordsFrom(known, neu.replace(/[^a-z]/g, ''), 2, 4), long = wordsFrom(known, neu.replace(/[^a-z]/g, ''), ch === 1 ? 4 : 5, 12), all = wordsFrom(known, null, 2, 12);
        if (step === 4) text = drill(neu + known.slice(0, 8), r, len);
        else if (step === 5) text = joinWords(short, r, len);
        else if (step === 6) text = joinWords(long, r, len);
        else if (step === 7) text = joinWords(all, r, len);
        else if (step === 8) text = drill(neu, r, len * .4) + ' ' + joinWords(long.concat(short), r, len * .6);
        else text = joinWords(short.concat(long, all), r, len + (step === 10 ? 50 : 0));
        if (ch === 1 && step > 5) text = text.split(' ').map((w, i) => i % 5 === 4 ? w + ';' : w).join(' ');
        if (ch === 6 && step > 4) text = text.split(' ').map((w, i) => i % 6 === 5 ? w + '.' : i % 6 === 2 ? w + ',' : i % 11 === 7 ? w + '/' + pick(short, r) : w).join(' ');
        if (punct === '' && step === 9) text += ' ' + joinWords(all, r, 30);
      }
    } else if (ch === 7) {
      const L = 'QWERTASDFGZXCVB', R = 'YUIOPHJKLNM';
      const capDrill = set => bits(q => { const k = pick([...set], q); const w = WORDS.en.filter(x => x[0] === k.toLowerCase() && x.length < 6); return w.length ? cap(pick(w, q)) : k + k.toLowerCase(); }, r, len);
      const names7 = ['Ada', 'Ben', 'Chidi', 'Dora', 'Emeka', 'Farah', 'Grace', 'Hugo', 'Iris', 'Jonah', 'Kemi', 'Liam', 'Mina', 'Noor', 'Omar', 'Priya', 'Quinn', 'Rosa', 'Sami', 'Tess', 'Umar', 'Vera', 'Wale', 'Yuki', 'Zane', 'Lagos', 'Oslo', 'Cairo', 'Lima', 'Delhi', 'Paris', 'Kano'];
      text = step === 1 ? capDrill(L) : step === 2 ? capDrill(R) : step === 3 ? joinWords(names7, r, len)
        : step === 4 ? bits(q => sentence(q), r, len) : step === 5 ? bits(q => sentence(q).replace(/^(\S+ \S+)/, '$1,'), r, len)
        : step === 6 ? bits(q => sentence(q).replace(/\.$/, pick(['?', '!'], q)), r, len)
        : step === 7 ? joinWords(["it's", "don't", "we'll", "can't", "that's", "you're", "I'm", "Mina's", "o'clock", "won't", "they've", "isn't"], r, len)
        : bits(q => sentence(q, { caps: true, punct: true }), r, len + (step - 8) * 20);
      focus = step === 7 ? "'" : step === 5 ? ',' : step === 6 ? '?!' : '';
    } else if (ch === 8) {
      const sets = ['4567', '38', '29', '10', '1234567890'];
      text = step <= 5 ? drill(sets[step - 1], r, len * .5) + ' ' + drill(sets.slice(0, step).join(''), r, len * .5)
        : step === 6 ? bits(q => pick([String(1900 + Math.floor(q() * 127)), (1 + Math.floor(q() * 12)) + ':' + (10 + Math.floor(q() * 50))], q), r, len)
        : step === 7 ? bits(q => pick([d(q, 1), d(q, 2), d(q, 3)], q) + ' ' + pick(['boxes', 'pages', 'miles', 'letters', 'tins', 'trains'], q), r, len)
        : step === 8 ? bits(q => d(q, 5 + Math.floor(q() * 4)), r, len) : bits(q => q() < .5 ? numberBit(q, 5) : pick(WORDS.en, q), r, len + 20);
      focus = step <= 5 ? sets[step - 1] : '1234567890';
    } else if (ch === 9) {
      text = step === 1 ? drill('!@#$', r, len * .7) : step === 2 ? drill('%^&*', r, len * .7)
        : step === 3 ? bits(q => { const w = pick(WORDS.en, q); return pick(['(' + w + ')', '[' + w + ']', '{' + w + '}'], q); }, r, len)
        : step === 4 ? bits(q => { const w = pick(WORDS.en, q); return pick(['"' + w + '"', w + '-' + pick(WORDS.en, q), "'" + w + "'", w + ' - '], q).trim(); }, r, len)
        : step === 5 ? bits(q => pick(['mina', 'felix', 'press', 'hello', 'type'], q) + pick(['.', '_', ''], q) + pick(['desk', 'shop', 'box'], q) + '@example.' + pick(['com', 'org', 'net'], q), r, len)
        : step === 6 ? bits(q => pick(['$' + d(q, 2) + '.' + d(q, 2), d(q, 2) + '%', '#' + d(q, 3)], q), r, len)
        : step === 7 ? bits(q => d(q, 2) + pick([' + ', ' - ', ' * ', ' / '], q) + d(q, 1) + ' = ' + d(q, 2), r, len) : bits(symbolBit, r, len + (step - 8) * 20);
      focus = step === 1 ? '!@#$' : step === 2 ? '%^&*' : '';
    } else {
      const p = PASSAGES.en, i = (step * 3) % p.length;
      text = step < 4 ? p[i] : p[i] + ' ' + p[(i + 5) % p.length] + (step === 10 ? ' ' + p[(i + 9) % p.length] : '');
    }
    return { n, ch, step, title: names[step - 1], chapter: c.name, text: text.replace(/\s+/g, ' ').trim(), focus, proof: step === 10, tip: c.tip };
  }
  function lessonTarget(n, goal) { return Math.round(8 + (Math.max(20, goal) - 8) * Math.pow((n - 1) / 99, 1.15)); }

  function words(lang, count, r, o) {
    o = o || {}; const pool = WORDS[lang] || WORDS.en, out = [];
    for (let i = 0; i < count; i++) {
      let w = pick(pool, r); if (w === out[out.length - 1]) w = pick(pool, r);
      if (o.caps && r() < .2) w = cap(w);
      if (o.numbers && r() < .15) w = numberBit(r, 2);
      if (o.punct && r() < .16 && i < count - 1) w += pick([',', '.', ';', '?', '!'], r);
      out.push(w);
    }
    return out.join(' ');
  }
  function passage(lang, r, chars) {
    const p = PASSAGES[lang] || PASSAGES.en, order = p.map((_, i) => i).sort(() => r() - .5); let s = '', i = 0;
    while (s.length < chars) { s += (s ? ' ' : '') + p[order[i % order.length]]; i++; }
    return s;
  }
  function rung(n, lang) { // The Ladder: 100 timed hurdles
    const t = (n - 1) / 99, big = n % 10 === 0, r = rng(n * 104729 + 5);
    const text = big ? passage(lang, r, 150 + t * 200) : words(lang, 12 + Math.floor(t * 34), r, { caps: n > 30, punct: n > 20, numbers: n > 50 });
    return { n, big, text, wpm: Math.round(15 + t * 85 + (big ? 5 : 0)), acc: Math.min(98, Math.round(90 + t * 7 + (big ? 1 : 0))) };
  }
  /* Smart drill: words weighted towards the letters this person misses or hesitates on. */
  function smart(weak, r, chars) {
    const letters = weak.filter(k => /[a-z]/.test(k)), other = weak.filter(k => !/[a-z ]/.test(k));
    const scored = WORDS.en.filter(w => w.length > 2).map(w => [w, [...w].filter(c => letters.includes(c)).length / Math.sqrt(w.length)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 60).map(x => x[0]);
    const pool = scored.length ? scored : WORDS.en;
    let t = joinWords(pool, r, chars);
    if (other.length) t = t.split(' ').map((w, i) => i % 3 === 1 ? w + ' ' + drill(other.slice(0, 3).join(''), r, 3) : w).join(' ');
    return t;
  }
  function letterDrill(k, r, chars) {
    const pool = WORDS.en.filter(w => w.includes(k) && w.length > 1).sort((a, b) => b.split(k).length - a.split(k).length).slice(0, 40);
    return pool.length > 3 ? joinWords(pool, r, chars) : drill(k + 'fj', r, chars);
  }

  /* ---------- coaches ---------- */
  const COACHES = {
    pica: {
      name: 'Pica', role: 'Magpie, head of the type room',
      hello: 'I am Pica. I collect shiny things, and a clean line of type is the shiniest thing I know. Hands on the home row. We start slowly.',
      lines: {
        start: ['Light hands. The metal does the work.', 'Eyes on the line, not on the keys.', 'One letter at a time. I will keep count.', 'Shoulders down. Wings in. Begin.'],
        streak: ['Lovely even strikes.', 'That is a tidy line.', 'Oh, that one shines.', 'Keep that rhythm exactly there.'],
        slip: ['Small slip. Carry on.', 'Ease off a touch.', 'Let it go, next letter.'],
        trouble: ['Slow right down for three words.', 'Back to F and J, then go again.', 'Accuracy first. Speed follows it home.'],
        pass: ['Clean proof. I am keeping this one.', 'Set, locked and printed. Nice work.', 'That line can go to press.'],
        great: ['Flawless. I may line my nest with it.', 'Platinum work. Not a letter out of place.'],
        fail: ['Not yet. The metal was a little cold. Once more?', 'Close. Take it slower and it will come.', 'We melt it down and cast it again. That is the job.'],
        record: ['A new record! Look at it gleam.']
      }
    },
    mia: {
      name: 'Mia', role: 'Your original coach',
      hello: "Hi, I'm Mia. I'll help you build speed, accuracy and confidence, one lesson at a time. I'll react to how you're doing along the way.",
      lines: {
        start: ["Let's do this. Keep your fingers light.", 'Nice and relaxed. Ready when you are.', "Eyes up, hands home. Let's go."],
        streak: ['Great run! Keep it going.', "You're in the zone.", "That's the rhythm."],
        slip: ['No stress. Next letter.', 'Shake it off.', 'Breathe, then carry on.'],
        trouble: ['Slow down for a sec. Accuracy first.', 'Reset on F and J and go again.', "Let's take the next few gently."],
        pass: ['Nice work! On to the next one.', "That's a pass. Proud of you.", 'You earned that.'],
        great: ["Now THAT'S typing!", 'Basically perfect. Wow.'],
        fail: ["Don't give up, you're closer than you think.", 'Good effort. One more go?', 'Take it slower this time, you have got this.'],
        record: ['New personal best! Yes!']
      }
    }
  };

  const BADGES = [
    ['first', 'First cast', 'Finish any session'], ['home', 'Home and dry', 'Finish the home row chapter'], ['alpha', 'Full case', 'Finish all six letter chapters'],
    ['century', 'The whole hundred', 'Pass all 100 lessons'], ['clean', 'Clean proof', 'Finish 100+ characters with no mistakes'], ['w30', 'Warm metal', 'Reach 30 net WPM'],
    ['w50', 'Red hot', 'Reach 50 net WPM'], ['w80', 'Platinum hands', 'Reach 80 net WPM'], ['streak3', 'Three in a row', 'Practise 3 days running'],
    ['streak7', 'Full week', 'Practise 7 days running'], ['games', 'Night worker', 'Win a level in all five games'], ['ladder10', 'Ten rungs up', 'Clear rung 10 of the Ladder'],
    ['ladder50', 'Halfway to the roof', 'Clear rung 50 of the Ladder'], ['test5', 'Long haul', 'Finish a five-minute test'], ['author', 'Own words', 'Practise with a text you saved'], ['hour', 'Ten hours in', 'Practise for ten hours in total']
  ];

  TM.data = { WORDS, PASSAGES, LANGS, NAV, CHAPTERS, METALS, COACHES, BADGES, rng, pick, cap, lesson, lessonTarget, words, passage, rung, smart, letterDrill, drill, numberBit, symbolBit, bits, sentence, wordsFrom, lettersUpTo };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof window !== 'undefined' ? window : globalThis);
