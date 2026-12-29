// Portes logiques de No Man's Sky, en 3D et animées. Module autonome : creerPortes(zone, {MOD, TEX}, options).
// Il ne connaît ni la page ni l'outil qui l'affiche. Dépend seulement de three.js (global THREE).
(function () {
  // Prises : 'P' secteur, 'A>' sortie d'un interrupteur, '1<' et '1>' prises latérales du composant 1, '1^' sa commande, 'L' lampe.
  // Fil : [signal, départ, ...points [x, z] ou nœuds, arrivée]. Le signal d'un fil dit d'où vient son courant.
  const PORTES = {
    non: { entrees: ['A'], bat: 0, inter: { A: [-.55, .6] }, comp: [['ON', .5, -.5, 'P', 'O', 'A']], lampe: [1.35, -.5], noeuds: { J: [-1.1, 0, 'P'] },
      fils: [['P', 'P', 'J'], ['P', 'J', [-1.1, -.5], '1<'], ['P', 'J', [-1.1, .6], 'A<'], ['A', 'A>', [.5, .6], '1^'], ['O', '1>', 'L']] },
    // Versions simples : les interrupteurs font le travail. inter : [x, z, signal d'entrée, signal de sortie], par défaut du secteur vers son propre signal.
    et: { entrees: ['A', 'B'], bat: 0, inter: { A: [-.6, 0, 'P', 'A'], B: [.4, 0, 'A', 'O'] }, comp: [], lampe: [1.3, 0], noeuds: {}, fils: [['P', 'P', 'A<'], ['A', 'A>', 'B<'], ['O', 'B>', 'L']] },
    ou: { entrees: ['A', 'B'], bat: 0, inter: { A: [-.3, -.5, 'P', 'O'], B: [-.3, .5, 'P', 'O'] }, comp: [], lampe: [1.2, 0], noeuds: { J: [-1.1, 0, 'P'], S: [.65, 0, 'O'] },
      fils: [['P', 'P', 'J'], ['P', 'J', [-1.1, -.5], 'A<'], ['P', 'J', [-1.1, .5], 'B<'], ['O', 'A>', [.65, -.5], 'S'], ['O', 'B>', [.65, .5], 'S'], ['O', 'S', 'L']] },
    'non-et': { entrees: ['A', 'B'], bat: 0, inter: { A: [-.65, .55, 'P', 'A'], B: [.12, .55, 'A', 'X'] }, comp: [['ON', .8, -.5, 'P', 'O', 'X']], lampe: [1.5, -.5], noeuds: { J: [-1.1, 0, 'P'] },
      fils: [['P', 'P', 'J'], ['P', 'J', [-1.1, -.5], '1<'], ['P', 'J', [-1.1, .55], 'A<'], ['A', 'A>', 'B<'], ['X', 'B>', [.8, .55], '1^'], ['O', '1>', 'L']] },
    'non-ou': { entrees: ['A', 'B'], bat: 0, inter: { A: [-.5, 0, 'P', 'X'], B: [-.5, .9, 'P', 'X'] }, comp: [['ON', .6, -.7, 'P', 'O', 'X']], lampe: [1.4, -.7], noeuds: { J: [-1.1, 0, 'P'], S: [.6, 0, 'X'] },
      fils: [['P', 'P', 'J'], ['P', 'J', 'A<'], ['P', 'J', [-1.1, -.7], '1<'], ['P', 'J', [-1.1, .9], 'B<'], ['X', 'A>', 'S'], ['X', 'B>', [.6, .9], 'S'], ['X', 'S', '1^'], ['O', '1>', 'L']] },
    // Versions isolées : A et B restent indépendants et peuvent commander autre chose.
    'et-isole': { entrees: ['A', 'B'], bat: 0, inter: { A: [-.55, -.5], B: [-.55, .6] }, comp: [['CA', .5, -.5, 'A', 'O', 'B']], lampe: [1.35, -.5], noeuds: { J: [-1.1, 0, 'P'] },
      fils: [['P', 'P', 'J'], ['P', 'J', [-1.1, -.5], 'A<'], ['P', 'J', [-1.1, .6], 'B<'], ['A', 'A>', '1<'], ['B', 'B>', [.5, .6], '1^'], ['O', '1>', 'L']] },
    'ou-isole': parallele('CA'),
    'non-et-isole': parallele('ON'),
    'non-ou-isole': { entrees: ['A', 'B'], bat: -.1, inter: { A: [-.55, -.1], B: [-.55, .8] }, comp: [['ON', .1, -.8, 'P', 'M', 'A'], ['ON', .95, -.8, 'M', 'O', 'B']], lampe: [1.55, -.8], noeuds: { J: [-1.1, -.1, 'P'] },
      fils: [['P', 'P', 'J'], ['P', 'J', 'A<'], ['P', 'J', [-1.1, -.8], '1<'], ['P', 'J', [-1.1, .8], 'B<'], ['A', 'A>', [.1, -.1], '1^'], ['B', 'B>', [.95, .8], '2^'], ['M', '1>', '2<'], ['O', '2>', 'L']] },
    'ou-exclusif': { entrees: ['A', 'B'], bat: 0, inter: { A: [-.6, -.7], B: [-.6, .5] }, comp: [['ON', .65, -.7, 'A', 'O', 'B'], ['ON', .65, .5, 'B', 'O', 'A']], lampe: [1.5, -.1],
      noeuds: { J: [-1.1, 0, 'P'], K: [.03, -.7, 'A'], N: [.25, .5, 'B'], S: [1.15, -.1, 'O'] },
      fils: [['P', 'P', 'J'], ['P', 'J', [-1.1, -.7], 'A<'], ['P', 'J', [-1.1, .5], 'B<'], ['A', 'A>', 'K'], ['A', 'K', '1<'], ['A', 'K', 'bas', [.03, 1.02], [.65, 1.02], '2^'], ['B', 'B>', 'N'], ['B', 'N', '2<'], ['B', 'N', [.25, -.14], [.65, -.14], '1^'],
        ['O', '1>', [1.15, -.7], 'S'], ['O', '2>', [1.15, .5], 'S'], ['O', 'S', 'L']] },
    // Montages astucieux. sources : pièces qui produisent du courant [x, z, genre]. sorties : [signal, x, z, genre]. Le 5e élément d'inter est le genre d'interrupteur.
    jour: { entrees: ['S'], bat: -.5, inter: {}, sources: { S: [-.65, .65, 'SOL'] }, comp: [['ON', .5, -.5, 'P', 'O', 'S']], lampe: [1.35, -.5], noeuds: {},
      fils: [['P', 'P', '1<'], ['S', 'S>', [.5, .65], '1^'], ['O', '1>', 'L']] },
    presence: { entrees: ['S', 'A'], bat: -.5, inter: { A: [.8, -.5, 'X', 'O', 'PROX'] }, sources: { S: [-1.05, .65, 'SOL'] }, comp: [['ON', -.3, -.5, 'P', 'X', 'S']], lampe: [1.5, -.5], noeuds: {},
      fils: [['P', 'P', '1<'], ['S', 'S>', [-.3, .65], '1^'], ['X', '1>', 'A<'], ['O', 'A>', 'L']] },
    // La sortie du Changement automatique (2) entretient sa propre commande : c'est la mémoire.
    memoire: { memoire: true, entrees: ['A', 'B'], bat: -.6, inter: { A: [.05, 1, 'P', 'O', 'BTN'], B: [-.75, .25, 'P', 'B', 'BTN'] }, comp: [['ON', -.25, -.6, 'P', 'M', 'B'], ['CA', .6, -.6, 'M', 'O', 'O']], lampe: [1.45, -.6],
      noeuds: { J: [-1.15, -.6, 'P'], K: [-1.15, .25, 'P'], S: [1.12, -.6, 'O'], N: [1.12, .1, 'O'] },
      fils: [['P', 'P', 'J'], ['P', 'J', '1<'], ['P', 'J', 'K'], ['P', 'K', 'B<'], ['P', 'K', [-1.15, 1], 'A<'], ['B', 'B>', [-.25, .25], '1^'], ['M', '1>', '2<'], ['O', '2>', 'S'], ['O', 'S', 'N'], ['O', 'N', [.6, .1], '2^'], ['O', 'A>', [1.12, 1], 'N'], ['O', 'S', 'L']] },
    secours: { entrees: ['P'], bat: -.8, inter: {}, sources: { R: [-1.8, .7, 'BAT'] }, comp: [['CA', .2, -.8, 'P', 'O', 'P'], ['ON', .2, .7, 'R', 'O', 'P']], lampe: [1.35, -.05], noeuds: { J: [-.75, -.8, 'P'], N: [-.75, -.1, 'P'], S: [.95, -.05, 'O'] },
      fils: [['P', 'P', 'J'], ['P', 'J', '1<'], ['P', 'J', 'N'], ['P', 'N', [.2, -.1], '1^'], ['P', 'N', 'bas', [-.75, 1.2], [.2, 1.2], '2^'], ['R', 'R>', '2<'], ['O', '1>', [.95, -.8], 'S'], ['O', '2>', [.95, .7], 'S'], ['O', 'S', 'L']] },
    // Une porte électrique est fermée quand elle reçoit du courant : le bon code coupe donc son courant.
    // Chaque Bouton du code (A, B, C) a sa mémoire, et ne reçoit du courant que si le précédent a été appuyé. D remplit la mémoire d'erreur. R vide tout.
    code: { memoire: true, cadre: [.4, -.65, 3.75, 2.3], entrees: ['A', 'B', 'C', 'D', 'R'], bat: -1.2, batx: -2.8,
      inter: { A: [-.55, .55, 'M', 'Q', 'BTN'], B: [.35, .55, 'Q', 'T', 'BTN'], C: [1.25, .55, 'T', 'U', 'BTN'], D: [2.15, .55, 'M', 'E', 'BTN'], R: [-1.85, .2, 'P', 'Z', 'BTN'] },
      comp: [['ON', -1.4, -1.2, 'P', 'M', 'Z'], ['CA', -.55, -.5, 'M', 'Q', 'Q'], ['CA', .35, -.5, 'M', 'T', 'T'], ['CA', 1.25, -.5, 'M', 'U', 'U'], ['CA', 2.15, -.5, 'M', 'E', 'E'], ['ON', 2.15, -1.6, 'U', 'X', 'E'], ['ON', 3.4, -1.6, 'P', 'O', 'X']],
      sorties: [['O', 3.05, .25, 'PORTE']], roles: ['Onduleur', 'Mémoire A', 'Mémoire B', 'Mémoire C', 'Mémoire D', 'Onduleur\nde blocage', 'Onduleur\nde la porte'],
      noeuds: { J: [-2.3, -1.2, 'P'], F: [-.91, -1.2, 'M'], G: [-.91, -.5, 'M'], H: [-.01, -1.2, 'M'], I: [.89, -1.2, 'M'], K: [1.79, -.5, 'M'], q: [-.19, 0, 'Q'], s: [-.19, .55, 'Q'], t: [.71, 0, 'T'], u: [.71, .55, 'T'], v: [1.61, -.5, 'U'], w: [1.61, 0, 'U'], x: [2.51, -.5, 'E'], y: [2.51, 0, 'E'] },
      fils: [['P', 'P', 'J'], ['P', 'J', '1<'], ['P', 'J', [-2.3, .2], 'R<'], ['P', 'J', [-2.3, -2.5], [3, -2.5], [3, -1.6], '7<'], ['Z', 'R>', [-1.4, .2], '1^'],
        ['M', '1>', 'F'], ['M', 'F', 'G'], ['M', 'G', '2<'], ['M', 'G', [-.91, .55], 'A<'], ['M', 'F', 'H'], ['M', 'H', [-.01, -.5], '3<'], ['M', 'H', 'I'], ['M', 'I', [.89, -.5], '4<'], ['M', 'I', [1.79, -1.2], 'K'], ['M', 'K', '5<'], ['M', 'K', [1.79, .55], 'D<'],
        ['Q', '2>', [-.19, -.5], 'q'], ['Q', 'q', [-.55, 0], '2^'], ['Q', 'A>', 's'], ['Q', 's', 'q'], ['Q', 's', 'B<'], ['T', '3>', [.71, -.5], 't'], ['T', 't', [.35, 0], '3^'], ['T', 'B>', 'u'], ['T', 'u', 't'], ['T', 'u', 'C<'],
        ['U', '4>', 'v'], ['U', 'v', 'w'], ['U', 'w', [1.25, 0], '4^'], ['U', 'C>', [1.61, .55], 'w'], ['U', 'v', 'bas', [1.61, -1.6], '6<'],
        ['E', '5>', 'x'], ['E', 'x', 'y'], ['E', 'y', [2.15, 0], '5^'], ['E', 'D>', [2.51, .55], 'y'], ['E', 'x', [2.51, -1.15], [2.15, -1.15], '6^'],
        ['X', '6>', [2.75, -1.6], [2.75, -1.1], [3.4, -1.1], '7^'], ['O', '7>', [3.85, -1.6], [3.85, -.85], [2.95, -.85], [2.95, .4], 'L']] },
    sas: { entrees: ['A'], bat: 0, inter: { A: [-.45, .7] }, comp: [['ON', .4, -.8, 'P', 'O', 'A']], sorties: [['A', 1.45, .6, 'PORTE'], ['O', 1.45, -.95, 'PORTE']], noeuds: { J: [-1.15, 0, 'P'], N: [.4, .7, 'A'] },
      fils: [['P', 'P', 'J'], ['P', 'J', [-1.15, .7], 'A<'], ['P', 'J', [-1.15, -.8], '1<'], ['A', 'A>', 'N'], ['A', 'N', 'L'], ['A', 'N', '1^'], ['O', '1>', 'L2']] },
    // Pas d'état stable : l'Onduleur se coupe lui-même, puis se rallume. L'état avance d'un pas à la fois.
    clignotant: { clignote: true, entrees: [], bat: -.35, inter: {}, comp: [['ON', .05, -.35, 'P', 'O', 'O']], lampe: [1.25, -.35], noeuds: { S: [.75, -.35, 'O'] },
      fils: [['P', 'P', '1<'], ['O', '1>', 'S'], ['O', 'S', [.75, .45], [.05, .45], '1^'], ['O', 'S', 'L']] },
  };
  // Blocs du mod Asterhall Circuits : '1^' est la commande A (devant), '1v' la commande B (derrière).
  const bloc = g => ({ entrees: ['A', 'B'], bat: 0, inter: { A: [-.4, .85], B: [-.4, -.85] }, comp: [[g, .45, 0, 'P', 'O', ['A', 'B']]], lampe: [1.4, 0], noeuds: { J: [-1.1, 0, 'P'] },
    fils: [['P', 'P', 'J'], ['P', 'J', '1<'], ['P', 'J', [-1.1, .85], 'A<'], ['P', 'J', [-1.1, -.85], 'B<'], ['A', 'A>', [.45, .85], '1^'], ['B', 'B>', [.45, -.85], '1v'], ['O', '1>', 'L']] });
  PORTES['bloc-et'] = bloc('ET'); PORTES['bloc-non-ou'] = bloc('NO'); PORTES['bloc-a-sans-b'] = bloc('AB');
  // Version 2 du mod. À 3 ou 4 entrées : '1a' et '1b' devant, '1c' et '1d' derrière. joues : les cas montrés dans la leçon, le tableau les donne tous.
  const PRISES = { ET3: { a: [-.078, 1], b: [.078, 1], c: [0, -1] }, ET4: { a: [-.078, 1], b: [.078, 1], c: [.078, -1], d: [-.078, -1] } }; PRISES.NO4 = PRISES.ET4;
  const multi = (g, joues) => {
    const l = Object.keys(PRISES[g]), q = l.length > 3, z = { A: [0, .6], B: [-.6, 1.2], C: q ? [-.6, -1.2] : [-.3, -.8], D: [0, -.65] }, L = l.map(c => c.toUpperCase());
    return { joues, cadre: [0, q ? .12 : .3, 2.55, q ? 1.95 : 1.75], entrees: L, bat: 0, inter: Object.fromEntries(L.map(n => [n, z[n]])), comp: [[g, .75, 0, 'P', 'O', L]], lampe: [1.65, 0], noeuds: { J: [-1.1, 0, 'P'] },
      fils: [['P', 'P', 'J'], ['P', 'J', '1<'], ...L.map(n => ['P', 'J', [-1.1, z[n][1]], n + '<']), ...L.map(n => [n, n + '>', [.75 + PRISES[g][n.toLowerCase()][0], z[n][1]], '1' + n.toLowerCase()]), ['O', '1>', 'L']] };
  };
  PORTES['bloc-et-3'] = multi('ET3', ['', 'AB', 'ABC']); PORTES['bloc-et-4'] = multi('ET4', ['', 'ABC', 'ABCD']); PORTES['bloc-non-ou-4'] = multi('NO4', ['', 'A', 'D', 'ABCD']);
  // Les capteurs et le Bouton à minuterie s'actionnent comme un interrupteur ; le Clignotant change d'état tout seul, chaque seconde.
  const seul = (n, g) => ({ entrees: [n], bat: 0, inter: { [n]: [0, 0, 'P', 'O', g] }, comp: [], lampe: [1.1, 0], noeuds: {}, fils: [['P', 'P', n + '<'], ['O', n + '>', 'L']] });
  PORTES['bloc-presence'] = seul('A', 'PRES'); PORTES['bloc-tempete'] = seul('T', 'TEMP'); PORTES['bloc-minuterie'] = seul('A', 'MINUT');
  // Version 3. Le Capteur de porte automatique coupe le courant quand quelqu'un est là ; le Générateur infini remplace le secteur.
  PORTES['bloc-porte'] = { ...seul('A', 'PAUTO'), sorties: [['O', 1, -.1, 'PORTE']] }; PORTES['bloc-generateur'] = { source: 'GENE', entrees: [], bat: 0, batx: -.9, inter: {}, comp: [], lampe: [.6, 0], noeuds: {}, fils: [['P', 'P', 'L']], sorties: [['P', .6, 0, 'LV']] };
  PORTES['bloc-jour'] = { ...PORTES.jour, sources: { S: [-.65, .65, 'JOUR'] } };
  PORTES['bloc-clignotant'] = { clignote: true, rythme: 1, entrees: [], bat: 0, inter: {}, comp: [['CLIGN', 0, 0, 'P', 'O']], lampe: [1.1, 0], noeuds: {}, fils: [['P', 'P', '1<'], ['O', '1>', 'L']] };
  PORTES['va-et-vient'] = PORTES['ou-exclusif'];
  for (const p of Object.values(PORTES)) p.sorties = p.sorties || [['O', ...p.lampe, 'LV']];
  function parallele(t) {
    return { entrees: ['A', 'B'], bat: 0, inter: { A: [-.55, -.35], B: [-.55, .95] }, comp: [[t, .6, -.95, 'P', 'O', 'A'], [t, .6, .3, 'P', 'O', 'B']], lampe: [1.45, -.3],
      noeuds: { J: [-1.1, 0, 'P'], K: [-1.1, -.35, 'P'], N: [-1.1, .3, 'P'], S: [1.12, -.3, 'O'] },
      fils: [['P', 'P', 'J'], ['P', 'J', 'K'], ['P', 'K', 'A<'], ['P', 'K', [-1.1, -.95], '1<'], ['P', 'J', 'N'], ['P', 'N', '2<'], ['P', 'N', [-1.1, .95], 'B<'], ['A', 'A>', [.6, -.35], '1^'], ['B', 'B>', [.6, .95], '2^'],
        ['O', '1>', [1.12, -.95], 'S'], ['O', '2>', [1.12, .3], 'S'], ['O', 'S', 'L']] };
  }
  // Pas à pas : à quelle étape de câblage chaque signal est posé (0 = les pièces).
  const ETAPES = { non: { P: 1, A: 2, O: 3 }, et: { P: 1, A: 2, O: 3 }, ou: { P: 1, O: 2 }, 'non-et': { P: 1, A: 2, X: 3, O: 4 }, 'non-ou': { P: 1, X: 2, O: 3 },
    'et-isole': { P: 1, A: 2, B: 3, O: 4 }, 'ou-isole': { P: 1, A: 2, B: 2, O: 3 }, 'non-et-isole': { P: 1, A: 2, B: 2, O: 3 }, 'non-ou-isole': { P: 1, M: 2, A: 3, B: 3, O: 4 }, 'ou-exclusif': { P: 1, A: 2, B: 3, O: 4 },
    jour: { P: 1, S: 2, O: 3 }, presence: { P: 1, S: 2, X: 3, O: 4 }, memoire: { P: 1, B: 2, M: 3, O: 4 }, secours: { P: 1, R: 2, O: 3 }, code: { P: 1, Z: 2, M: 3, Q: 4, T: 4, U: 4, E: 5, X: 6, O: 7 }, sas: { P: 1, A: 2, O: 3 }, clignotant: { P: 1, O: 2 } };
  ETAPES['bloc-et'] = ETAPES['bloc-non-ou'] = ETAPES['bloc-a-sans-b'] = { P: 1, A: 2, B: 3, O: 4 };
  ETAPES['bloc-et-3'] = ETAPES['bloc-et-4'] = ETAPES['bloc-non-ou-4'] = { P: 1, A: 2, B: 2, C: 3, D: 3, O: 4 };
  ETAPES['bloc-presence'] = ETAPES['bloc-tempete'] = ETAPES['bloc-minuterie'] = ETAPES['bloc-clignotant'] = ETAPES['bloc-porte'] = ETAPES['bloc-generateur'] = { P: 1, O: 2 }; ETAPES['bloc-jour'] = ETAPES.jour;
  ETAPES['va-et-vient'] = ETAPES['ou-exclusif'];
  const ALIMENTE = 0x2a9bff, COUPE = 0xd8284a; // comme les câbles du jeu
  // noms : étiquette de chaque genre de pièce. etats : [au repos, actif]. Une porte est « active » quand elle reçoit du courant.
  const TEXTES = { commande: 'commande', remise: 'Remise à zéro', secteur: 'Secteur', reserve: 'Réserve', noms: { ET: 'Bloc ET', NO: 'Bloc NON-OU', AB: 'Bloc A SANS B', ET3: 'Bloc ET à 3 entrées', ET4: 'Bloc ET à 4 entrées', NO4: 'Bloc NON-OU à 4 entrées', PRES: 'Capteur de présence', JOUR: 'Capteur de jour', TEMP: 'Capteur de tempête', CLIGN: 'Clignotant', MINUT: 'Bouton à minuterie', PAUTO: 'Capteur de porte automatique', GENE: 'Générateur infini', ON: 'Onduleur', CA: 'Changement automatique', MUR: 'Interrupteur mural', BTN: 'Bouton', PROX: 'Interrupteur de proximité', SOL: 'Panneau solaire', LV: 'Lampe', PORTE: 'Porte' },
    etats: { MUR: ['éteint', 'allumé'], BTN: ['relâché', 'appuyé'], PROX: ['personne', 'quelqu’un'], PRES: ['personne', 'quelqu’un'], PAUTO: ['personne', 'quelqu’un'], TEMP: ['temps calme', 'tempête'], MINUT: ['coupé', 'en cours'], SOL: ['nuit', 'jour'], JOUR: ['nuit', 'jour'], BAT: ['en panne', 'en marche'], LV: ['éteinte', 'allumée'], PORTE: ['ouverte', 'fermée'] } };
  const impulsion = g => g === 'BTN' || g === 'MINUT'; // se relâche tout seul
  const passant = (id, n, e) => !!e[n] !== (genre(id, n) === 'PAUTO'); // un interrupteur laisse-t-il passer le courant ?
  const genre = (id, n) => { const p = PORTES[id]; return p.inter[n] ? p.inter[n][4] || 'MUR' : n === 'P' ? 'BAT' : p.sources[n][2]; };

  // État du montage pour les entrées e ({ A: true, S: false… }). Les fils et les composants conduisent dans les deux sens, comme dans les données du jeu.
  // depart : état des composants juste avant, utile seulement aux montages à mémoire et au clignotant.
  function calculer(id, e, depart) {
    const p = PORTES[id], inter = Object.keys(p.inter).filter(n => passant(id, n, e)).map(n => [p.inter[n][2] || 'P', p.inter[n][3] || n]); let passe = depart || p.comp.map(() => false);
    const sources = Object.keys(p.sources || {}).concat('P').filter(n => !p.entrees.includes(n) || e[n]);
    for (let i = 0; i < 20; i++) {
      const s = new Set(sources);
      for (let bouge = true; bouge;) { bouge = false; for (const [x, y] of [...inter, ...p.comp.filter((c, k) => passe[k]).map(c => [c[3], c[4]])]) if (s.has(x) !== s.has(y)) { s.add(x); s.add(y); bouge = true; } }
      const suite = p.comp.map((c, k) => c[0] === 'CLIGN' ? !passe[k] : [].concat(c[5]).every((q, i) => s.has(q) === (/^(CA|ET|ET3|ET4)$/.test(c[0]) || (c[0] === 'AB' && i === 0)))), sorties = p.sorties.map(q => s.has(q[0]));
      if (p.clignote || suite.every((v, k) => v === passe[k])) return { signaux: s, passe, suite, sorties, sortie: sorties[0] };
      passe = suite;
    }
    throw new Error('Montage instable : ' + id);
  }

  function creerPortes(zone, donnees, options = {}) {
    const T = THREE, txt = Object.assign({}, TEXTES, options.textes), etatDe = (g, v) => txt.etats[g][v ? 1 : 0], calme = matchMedia('(prefers-reduced-motion: reduce)'), ton = k => new T.Color(k).convertSRGBToLinear();
    const rendu = new T.WebGLRenderer({ antialias: true }); rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); rendu.outputEncoding = T.sRGBEncoding; rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
    zone.append(rendu.domElement); const calque = document.createElement('div'); calque.className = 'calque'; zone.append(calque);
    const scene = new T.Scene(); scene.background = ton(0x2a1c32); scene.fog = new T.Fog(scene.background, 9, 17);
    const ciel = new T.HemisphereLight(0xe4f2ff, 0x4a5a66, .85); scene.add(ciel); const soleil = new T.DirectionalLight(0xfff0da, 1.05); soleil.position.set(-2.5, 5, 3); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); Object.assign(soleil.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); soleil.shadow.normalBias = .01; scene.add(soleil);
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#30233a'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#3a2b45'; x.fillRect(3, 3, 250, 250); x.strokeStyle = '#493855'; x.lineWidth = 2; x.strokeRect(14, 14, 228, 228);
    const carreaux = new T.CanvasTexture(c); carreaux.wrapS = carreaux.wrapT = T.RepeatWrapping; carreaux.repeat.set(24, 24); carreaux.encoding = T.sRGBEncoding; carreaux.anisotropy = 8;
    const sol = new T.Mesh(new T.PlaneGeometry(24, 24), new T.MeshLambertMaterial({ map: carreaux })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
    const cam = new T.PerspectiveCamera(27, 1, .1, 60), VUE = { tour: 0, haut: .86, zoom: 1 }; let vue = { ...VUE };
    const tex = {}, geo = {}, mats = {};
    const lire = (s, C) => new C(Uint8Array.from(atob(s), k => k.charCodeAt(0)).buffer);
    const lumiere = k => new T.MeshBasicMaterial({ color: ton(k) });
    function matiere(o) {
      const cle = o.m + '|' + o.t + '|' + (o.teinte || ''); if (mats[cle]) return mats[cle];
      const fixe = { green1: 0x3dff45, green2: 0x3dff45, green3: 0x3dff45, lights_test2: 0xff3158, glowgradient_skinnedmat11: 0x3fd6ff, lights1_mat: 0xffffff, plaque: 0x14181a, powerindicator_mat: 0x3dff45, phong37: 0x5a1420, lightglowmat: 0x3fd6ff, unlit_mat1: 0x9fe8ff, redlight_mat: 0x3dffa0 }[o.m];
      if (o.m === 'glassrefractionmat') return mats[cle] = new T.MeshStandardMaterial({ color: ton(0x7fc4d8), roughness: .15, transparent: true, opacity: .45 });
      return mats[cle] = fixe ? lumiere(fixe) : o.m === 'metal' ? new T.MeshStandardMaterial({ color: ton(0xc81a1a), roughness: .4, metalness: .2 }) : o.m === 'lightoff_matt1' ? new T.MeshStandardMaterial({ color: ton(0x3a4c44), roughness: .3 })
        : new T.MeshStandardMaterial({ map: o.t ? tex[o.t] : null, color: ton(o.teinte || (o.t ? 0xffffff : 0x8890a0)), roughness: .6, metalness: .1, side: T.DoubleSide });
    }
    // Chaque pièce existe en deux états : les morceaux du modèle prévus par le jeu pour « allumé » et « éteint ».
    const cas = n => /^(SUB1)?ConOn1_$|^SwitchON$|^Light$|^Green$|^LEDArray_On$|^DoorClose$/.test(n) ? 1 : /^(SUB1)?NotConOn1_$|^SwitchOFF$|^Light_Off$|^Red$|^LEDArray_Off$|^DoorOpen$/.test(n) ? 0 : /^ConON1_$/.test(n) ? 2 : null;
    function piece(genre) {
      const g = new T.Group(), levier = new T.Group(), gauche = new T.Group(), droite = new T.Group(); g.add(levier, gauche, droite); g.userData.genre = genre;
      donnees.MOD[genre].forEach((o, i) => {
        const cle = genre + i;
        if (!geo[cle]) { const e = geo[cle] = new T.BufferGeometry(); e.setAttribute('position', new T.BufferAttribute(lire(o.p, Float32Array), 3)); e.setAttribute('uv', new T.BufferAttribute(lire(o.u, Float32Array), 2)); e.setIndex(new T.BufferAttribute(lire(o.i, Uint32Array), 1)); e.computeVertexNormals(); }
        const m = new T.Mesh(geo[cle], matiere(o)); m.castShadow = m.receiveShadow = true; m.userData.cas = cas(o.n); if (o.demiTour) m.rotation.y = Math.PI; if (o.decale) { m.scale.set(.72, .72, 1); m.position.set(o.decale, .138 * .28, 0); } (/SwitchHandle|^Button$/.test(o.n) ? levier : genre !== 'PORTE' ? g : /^(LeftDoor1|DoorOpen|DoorClose)$/.test(o.n) ? gauche : /^(RightDoor1|Lock|Glass)$/.test(o.n) ? droite : g).add(m);
      });
      g.userData.regler = (on, courant) => { g.traverse(m => { const k = m.userData.cas; if (k === 0 || k === 1) m.visible = !!k === on; else if (k === 2) m.visible = courant; }); if (genre === 'MUR') levier.rotation.y = on ? Math.PI : 0; else if (impulsion(genre)) levier.position.y = on ? -.03 : 0; g.userData.ferme = on; };
      // Porte : les battants glissent. Fermée quand elle reçoit du courant.
      let place = null; if (genre === 'PORTE') g.userData.bouger = dt => { const but = g.userData.ferme ? 0 : .8; place = place === null || !dt || calme.matches ? but : place + (but - place) * Math.min(1, dt * 5); gauche.position.x = -place; droite.position.x = place; };
      return g;
    }

    let id = null, etat = {}, res = null, memo = null, tic = 0, relache = 0, jour = 1, monde = null, pieces = {}, fils = [], boules = [], etiq = [], lecon = null;
    const H = .145; let derniere = null;
    // Les noms n'ont pas la même longueur dans toutes les langues : s'ils se touchent, on les écrit plus petit, puis on retire les « commande » encore gênés.
    let aRanger = true;
    function ranger() {
      const boites = e => { const r = []; for (const w = document.createTreeWalker(e.b, NodeFilter.SHOW_TEXT); w.nextNode();) if (w.currentNode.data.trim()) { const g = document.createRange(); g.selectNodeContents(w.currentNode); r.push(...g.getClientRects()); } return r; };
      const touche = (a, b) => a.some(x => b.some(y => Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 3));
      const caches = etiq.map(e => e.b.hidden); calque.classList.remove('petit'); for (const e of etiq) { e.b.hidden = false; e.b.style.visibility = ''; }
      let r = etiq.map(boites); const cmd = i => etiq[i].b.className === 'cmd';
      if (r.some((a, i) => !cmd(i) && r.some((b, k) => k > i && !cmd(k) && touche(a, b)))) { calque.classList.add('petit'); r = etiq.map(boites); }
      r.forEach((a, i) => { if (cmd(i) && r.some((b, k) => k !== i && !cmd(k) && touche(a, b))) etiq[i].b.style.visibility = 'hidden'; });
      etiq.forEach((e, i) => { e.b.hidden = caches[i]; });
    }
    function etiquette(cls, x, y, z, haut) { const b = document.createElement('div'); b.className = cls; calque.append(b); etiq.push({ b, p: new T.Vector3(x, y, z), haut, de: derniere }); return b; }
    function monter(nid, depart) {
      id = nid; lecon = null; clearTimeout(relache); memo = null; const p = PORTES[id]; if (monde) { scene.remove(monde); monde.traverse(m => { if (m.userData.jetable) { m.geometry.dispose(); m.material.dispose(); } }); }
      monde = new T.Group(); scene.add(monde); pieces = {}; fils = []; boules = []; etiq = []; calque.textContent = ''; aRanger = true;
      const pose = (n, g, x, y, z) => { g.position.set(x, y, z); monde.add(g); pieces[n] = g; g.userData.y = y; g.userData.rang = Object.keys(pieces).length - 1; derniere = g; };
      etat = {}; for (const n of p.entrees) etat[n] = !!(depart && depart[n]);
      // Étiquette d'une pièce qu'on actionne : son nom, sa lettre s'il y en a une, son état.
      const actionnable = (n, g, nom, x, z) => { g.userData.entree = n; const b = etiquette('nom inter', x, 0, z); b.innerHTML = '<span></span> <em></em><i></i>'; b.children[0].textContent = nom; b.style.pointerEvents = 'none'; if (/^[A-D]$/.test(n) && /^(MUR|BTN)$/.test(genre(id, n))) { b.children[1].textContent = n; b.children[1].className = n; } else b.children[0].className = 'garde'; g.userData.etat = b.children[2]; };
      for (const [n, x, z, k] of [['P', p.batx || -1.8, p.bat, p.source || 'BAT'], ...Object.entries(p.sources || {}).map(([n, q]) => [n, ...q])]) {
        const g = piece(k), nom = txt.noms[k] ? txt.noms[k] : n === 'P' ? txt.secteur : txt.reserve; g.scale.setScalar(k === 'JOUR' ? 1 : k === 'SOL' ? .42 : p.sources && p.sources.R ? .42 : .5); pose(n, g, x, 0, z); if (p.entrees.includes(n)) actionnable(n, g, nom, x, z + .38); else etiquette('nom', x, 0, z + .38).textContent = nom; }
      for (const n of Object.keys(p.inter)) { const [x, z] = p.inter[n], k = genre(id, n), g = piece(k); pose(n, g, x, 0, z); actionnable(n, g, n === 'R' ? txt.remise : txt.noms[k], x, z + .24); }
      p.comp.forEach((k, i) => { pose(i + 1, piece(k[0]), k[1], 0, k[2]); const b = etiquette('nom', k[1], .5, k[2] - .1, true); b.textContent = txt.noms[k[0]]; if (p.roles) { b.style.whiteSpace = 'pre-line'; b.textContent = txt.roles && txt.roles[id] ? txt.roles[id][i] : p.roles[i]; } if (PRISES[k[0]]) { for (const c of ['a', 'b']) { const dx = PRISES[k[0]][c][0]; etiquette('cmd', k[1] + dx + (dx < 0 ? -.13 : .05), .02, k[2] + .32).textContent = c.toUpperCase(); } } else if (Array.isArray(k[5])) { etiquette('cmd', k[1] + .1, .02, k[2] + .36).textContent = txt.commande + ' A'; etiquette('cmd', k[1] + .36, .02, k[2] - .5).textContent = txt.commande + ' B'; } else if (!p.roles && k[5]) etiquette('cmd', k[1] + .1, .02, k[2] + .36).textContent = txt.commande; });
      p.sorties.forEach(([, x, z, k], i) => { const g = piece(k), porte = k === 'PORTE'; if (porte) g.scale.setScalar(.27); else g.rotation.y = Math.PI / 2; pose('L' + (i || ''), g, x + (porte ? .3 : .32), porte ? 0 : .1, z);
        const b = etiquette('nom', x + (porte ? .3 : .32), 0, z + (porte ? .22 : .2)); b.innerHTML = '<span></span><i></i>'; b.children[0].textContent = txt.noms[k] + (p.sorties.length > 1 ? ' ' + (i + 1) : ''); g.userData.etat = b.children[1]; });
      const port = r => { if (r === 'P') return [(p.batx || -1.8) + .34, .12, p.bat]; if (r[0] === 'L') { const q = p.sorties[(r[1] || 1) - 1]; return q[3] === 'PORTE' ? [q[1] + .01, .22, q[2] + .15] : [q[1], H, q[2]]; } if (r[1] === '>' && p.sources && p.sources[r[0]]) { const q = p.sources[r[0]]; return q[2] === 'JOUR' ? [q[0] + .27, H, q[1]] : q[2] === 'SOL' ? [q[0] + .29, .06, q[1]] : [q[0] + .34, .12, q[1]]; } if (p.noeuds[r]) return [p.noeuds[r][0], H, p.noeuds[r][1]]; const o = r[0], q = p.inter[o] || p.comp[o - 1].slice(1, 3), c = !p.inter[o] && (PRISES[p.comp[o - 1][0]] || {})[r[1]]; if (c) return [q[0] + c[0], H, q[1] + c[1] * .27]; return r[1] === '<' ? [q[0] - .27, H, q[1]] : r[1] === '>' ? [q[0] + .27, H, q[1]] : [q[0], H, q[1] + (r[1] === 'v' ? -.27 : .27)]; };
      for (const f of p.fils) {
        const pts = []; let bas = false; const via = /^.>$/.test(f[1]) ? f[1][0] : '';
        f.slice(1).forEach(r => { if (r === 'bas') { bas = true; const q = pts[pts.length - 1]; pts.push([q[0], .025, q[2] + .05]); } else pts.push(typeof r === 'string' ? port(r) : [r[0], bas ? .025 : H, r[1]]); });
        const v = pts.map(q => new T.Vector3(...q)), mat = new T.MeshBasicMaterial(), lisse = [], coudes = []; let long = 0;
        for (let i = 0; i < v.length - 1; i++) {
          const e = v[i + 1].clone().sub(v[i]), L = e.length(), m = new T.Mesh(new T.CylinderGeometry(.013, .013, L, 12), mat); m.position.copy(v[i]).add(v[i + 1]).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), e.normalize()); m.castShadow = true; m.userData.jetable = true; monde.add(m); lisse.push([long, L, v[i], v[i + 1], m]); long += L;
          if (i) { const j = new T.Mesh(new T.SphereGeometry(.013, 12, 8), mat); j.position.copy(v[i]); j.userData.jetable = true; monde.add(j); coudes.push([long - L, j]); }
        }
        const grains = []; for (let d = 0; d < Math.max(1, Math.round(long / .3)); d++) { const g = new T.Mesh(new T.SphereGeometry(.024, 12, 8), new T.MeshBasicMaterial({ color: 0xffffff })); g.userData.jetable = true; monde.add(g); grains.push(g); }
        fils.push({ s: f[0], via, mat, lisse, coudes, long, grains, pose: 1 });
      }
      for (const n in p.noeuds) { const [x, z, s] = p.noeuds[n], m = new T.Mesh(new T.SphereGeometry(.034, 20, 14), new T.MeshBasicMaterial()); m.position.set(x, H, z); m.castShadow = true; m.userData.jetable = true; monde.add(m); boules.push({ s, m, mat: m.material }); }
      regler({});
    }
    // Pas à pas. etape 0 : les pièces arrivent. 1 à n : les fils se posent. null : montage complet, sous tension.
    function poser(k) {
      lecon = k === null ? null : { k, t: 0 }; const e = ETAPES[id]; let debut = 0;
      for (const f of fils) { f.etape = e[f.s]; f.duree = Math.max(.35, f.long / 1.7); if (f.etape === k) { f.debut = debut; debut += f.duree * (f.s === 'P' ? .55 : .9); } }
      if (lecon) lecon.fin = k ? debut + .6 : .5 + Object.keys(pieces).length * .22; if (calme.matches && lecon) lecon.t = 99;
      clearTimeout(relache); if (k !== null) { memo = null; regler(repos()); } else regler({}); return lecon ? lecon.fin : 0;
    }
    // Pendant la pose, tout est au repos ; seul le secteur marche.
    const repos = () => Object.fromEntries(PORTES[id].entrees.map(n => [n, n === 'P']));
    function avancer(dt) {
      if (lecon) { lecon.t += dt; if (!lecon.fait && lecon.t >= lecon.fin - .6) { lecon.fait = true; regler({}); } } const doux = u => 1 - Math.pow(1 - u, 3), borne = u => Math.max(0, Math.min(1, u)), k = lecon ? lecon.k : null;
      for (const n in pieces) { const g = pieces[n], u = k === 0 ? borne((lecon.t - g.userData.rang * .22) / .45) : 1; g.visible = u > 0; g.position.y = g.userData.y + (1 - doux(u)) * .7; }
      for (const f of fils) {
        const u = k === null || f.etape < k ? 1 : f.etape > k ? 0 : borne((lecon.t - f.debut) / f.duree); f.pose = u; const d = u * f.long;
        for (const [a, L, p, q, m] of f.lisse) { const r = borne((d - a) / L); m.visible = r > 0; if (r > 0) { m.scale.y = r; m.position.lerpVectors(p, q, r / 2); } } f.coudes.forEach(([a, m]) => { m.visible = d > a; });
      }
      for (const b of boules) b.m.visible = fils.some(f => f.s === b.s && f.pose > .98);
    }
    function regler(e) {
      etat = { ...etat, ...e }; const p = PORTES[id]; res = calculer(id, etat, p.memoire || p.clignote ? memo : null); memo = p.clignote ? memo || res.passe : res.passe; // Pendant la pose, seuls les fils déjà posés portent du courant.
      if (lecon) { const pose = [...res.signaux].filter(q => ETAPES[id][q] < lecon.k || (ETAPES[id][q] === lecon.k && lecon.fait)), sorties = p.sorties.map(q => pose.includes(q[0])); res = { signaux: new Set(pose), passe: res.passe.map((v, i) => v && pose.includes(p.comp[i][3])), sorties, sortie: sorties[0] }; } const s = res.signaux;
      for (const n of ['P', ...Object.keys(p.sources || {})]) pieces[n].userData.regler(s.has(n), s.has(n)); for (const n of p.entrees) { const g = pieces[n].userData; if (p.inter[n]) g.regler(passant(id, n, etat), passant(id, n, etat)); g.etat.textContent = etatDe(genre(id, n), etat[n]); }
      p.comp.forEach((k, i) => pieces[i + 1].userData.regler(res.passe[i], res.passe[i] && s.has(k[3])));
      p.sorties.forEach((q, i) => { const g = pieces['L' + (i || '')].userData; g.regler(res.sorties[i], res.sorties[i]); g.etat.textContent = etatDe(q[3], res.sorties[i]); });
      const teinte = (m, q) => m.color.copy(ton(s.has(q) ? ALIMENTE : COUPE));
      fils.forEach(f => { teinte(f.mat, f.s); f.coule = s.has(f.s) && (!f.via || (/\d/.test(f.via) ? res.passe[f.via - 1] : PORTES[id].inter[f.via] ? passant(id, f.via, etat) : !!etat[f.via])); }); boules.forEach(b => teinte(b.mat, b.s));
      options.surChangement && options.surChangement({ id, lecon: lecon ? lecon.k : null, entrees: { ...etat }, sorties: res.sorties, sortie: res.sortie }); sale = true;
    }
    // Un Bouton donne une impulsion : il se relâche tout seul.
    function actionner(n) { if (lecon) lecon = null; clearTimeout(relache); if (!impulsion(genre(id, n))) return regler({ [n]: !etat[n] }); regler({ [n]: true }); relache = setTimeout(() => regler({ [n]: false }), genre(id, n) === 'MINUT' ? 4000 : 700); }
    // Rejoue des appuis d'un coup, sans animation, pour partir d'un état voulu.
    const preparer = l => { clearTimeout(relache); for (const n of l) { regler({ [n]: true }); regler({ [n]: false }); } };
    let sale = true, avant = 0, t = 0, vivant = true;
    function cadrer() { const l = zone.clientWidth, h = zone.clientHeight; if (!l || !h) return; rendu.setSize(l, h); cam.aspect = l / h; sale = aRanger = true; }
    function placer() {
      const c = PORTES[id].cadre || [-.12, .05, 2.35, 1.62], demi = Math.tan(cam.fov * Math.PI / 360), d = Math.max(c[2] / (demi * cam.aspect), c[3] / demi) / vue.zoom + .3, but = new T.Vector3(c[0], .05, c[1]); scene.fog.near = d + 2; scene.fog.far = d + 10;
      cam.position.set(but.x + d * Math.sin(vue.tour) * Math.cos(vue.haut), but.y + d * Math.sin(vue.haut), but.z + d * Math.cos(vue.tour) * Math.cos(vue.haut)); cam.lookAt(but); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    }
    function dessiner(dt = 0) {
      if (PORTES[id].clignote && (tic += dt) > (PORTES[id].rythme || .9)) { tic = 0; memo = calculer(id, etat, memo).suite; regler({}); }
      const but = 'S' in etat && !etat.S ? 0 : etat.T ? .4 : 1; jour += (but - jour) * (dt ? Math.min(1, dt * 4) : 1); soleil.intensity = .12 + .93 * jour; ciel.intensity = .4 + .45 * jour;
      placer(); avancer(dt); for (const n in pieces) if (pieces[n].userData.bouger) pieces[n].userData.bouger(dt); const anime = !calme.matches;
      for (const f of fils) f.grains.forEach((g, i) => { g.visible = f.coule && f.pose === 1 && anime; if (!g.visible) return; const q = (i / f.grains.length * f.long + t * .55) % f.long, b = f.lisse.find(b => q <= b[0] + b[1]) || f.lisse[f.lisse.length - 1]; g.position.lerpVectors(b[2], b[3], (q - b[0]) / b[1]); });
      rendu.render(scene, cam); const l = zone.clientWidth, h = zone.clientHeight;
      for (const e of etiq) { e.b.hidden = !e.de.visible; const q = e.p.clone().project(cam); e.b.style.transform = `translate(${((q.x + 1) / 2 * l).toFixed(1)}px,${((1 - q.y) / 2 * h).toFixed(1)}px) translate(${e.b.className === 'cmd' ? '0' : '-50%'},${e.haut ? '-100%' : '0'})`; }
      if (aRanger && l && etiq.length) { aRanger = false; ranger(); }
    }
    function boucle(m) { if (!vivant) return; requestAnimationFrame(boucle); const dt = Math.min(.25, (m - avant) / 1000); avant = m; const anime = !calme.matches && !options.fige; if (anime) t += dt; if (id && (anime || sale)) { sale = false; dessiner(dt); } }

    // Souris et doigt : tourner, zoomer, cliquer sur un interrupteur.
    const doigts = new Map(); let parcouru = 0, ecart = 0; const el = rendu.domElement, rayon = new T.Raycaster(); el.style.touchAction = 'pan-y';
    const vise = ev => { const r = el.getBoundingClientRect(); rayon.setFromCamera({ x: (ev.clientX - r.left) / r.width * 2 - 1, y: 1 - (ev.clientY - r.top) / r.height * 2 }, cam); for (const n of PORTES[id].entrees) if (rayon.intersectObject(pieces[n], true).length) return n; };
    el.addEventListener('pointerdown', ev => { doigts.set(ev.pointerId, [ev.clientX, ev.clientY]); if (doigts.size === 1) parcouru = 0; el.setPointerCapture(ev.pointerId); });
    el.addEventListener('pointermove', ev => {
      const d = doigts.get(ev.pointerId); if (!d) { if (id) el.style.cursor = vise(ev) ? 'pointer' : 'grab'; return; }
      const dx = ev.clientX - d[0], dy = ev.clientY - d[1]; doigts.set(ev.pointerId, [ev.clientX, ev.clientY]); parcouru += Math.abs(dx) + Math.abs(dy);
      if (doigts.size === 2) { const [a, b] = [...doigts.values()], e = Math.hypot(a[0] - b[0], a[1] - b[1]); if (ecart) zoomer(e / ecart); ecart = e; }
      else if (parcouru > 5) { vue.tour = Math.max(-1.3, Math.min(1.3, vue.tour - dx * .006)); if (ev.pointerType === 'mouse') vue.haut = Math.max(.25, Math.min(1.45, vue.haut + dy * .005)); sale = true; }
    });
    const lache = ev => { const etait = doigts.delete(ev.pointerId); ecart = 0; sale = aRanger = true; if (etait && ev.type === 'pointerup' && parcouru <= 5 && !doigts.size) { const n = vise(ev); if (n) actionner(n); } };
    el.addEventListener('pointerup', lache); el.addEventListener('pointercancel', lache);
    const zoomer = k => { vue.zoom = Math.max(.7, Math.min(2.6, vue.zoom * k)); sale = aRanger = true; };
    el.addEventListener('wheel', ev => { if (!ev.ctrlKey && !options.molette) return; ev.preventDefault(); zoomer(Math.exp(-ev.deltaY * .002)); }, { passive: false });

    const obs = new ResizeObserver(cadrer); obs.observe(zone); cadrer();
    const pret = Promise.all(Object.entries(donnees.TEX).map(([k, u]) => new Promise((ok, ko) => new T.TextureLoader().load(u, q => { q.flipY = false; q.wrapS = q.wrapT = T.RepeatWrapping; q.encoding = T.sRGBEncoding; q.anisotropy = 8; tex[k] = q; ok(); }, null, ko))));
    return {
      pret: pret.then(() => { requestAnimationFrame(boucle); }), montrer: monter, poser, regler, actionner, preparer, zoomer, dessiner,
      recentrer() { vue = { ...VUE }; sale = true; }, viser: n => { const q = pieces[n].getWorldPosition(new T.Vector3()); q.y = .25; q.project(cam); return [(q.x + 1) / 2 * zone.clientWidth, (1 - q.y) / 2 * zone.clientHeight]; },
      etat: () => ({ id, ...etat, sortie: res.sortie, sorties: res.sorties }), fermer() { vivant = false; clearTimeout(relache); obs.disconnect(); rendu.dispose(); zone.textContent = ''; },
    };
  }
  creerPortes.PORTES = PORTES; creerPortes.ETAPES = ETAPES; creerPortes.calculer = calculer; creerPortes.genre = genre; creerPortes.impulsion = impulsion; creerPortes.TEXTES = TEXTES; window.creerPortes = creerPortes;
})();
