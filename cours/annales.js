// Corrigés d'annales rédigés par Claude à partir des sujets. Non officiels. corrige: true = affiché dans Annales.
{
const box = (t, h) => `<div class="box"><h5>${t}</h5>${h}</div>`, p = h => `<p>${h}</p>`, ul = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`, ol = l => ul(l).replace(/ul>/g, 'ol>');
const n = v => typeof v === 'number' ? v.toLocaleString('fr-FR').replace('-', '−') : v ?? '';
const tab = (tete, l) => `<table><tr>${tete.map(x => `<th>${x}</th>`).join('')}</tr>${l.map(r => `<tr>${r.map((x, i) => /^Total|^Résultat net$|^Flux d|^Variation|^Trésorerie fin/.test(r[i < 2 ? 0 : 2] ?? '') ? `<td><b>${n(x)}</b></td>` : `<td>${n(x)}</td>`).join('')}</tr>`).join('')}</table>`;
const bilan = l => tab(['Actif', 'Montant', 'Capitaux propres et passif', 'Montant'], l);
const qcm = l => ul(l.map(([q, bon, non]) => `<b>${q}</b> À cocher : ${bon}${non ? `<br>${non}` : ''}`));

ajoute('comptabilite', [
{ id: 'x-blanc', corrige: true, titre: 'Corrigé du CC blanc', fiche: `
<h3>Questions de cours</h3><ol>
<li><b>Financement et rentabilité.</b> Les prêteurs touchent un intérêt fixé d'avance. Si les actifs rapportent plus que le coût effectif de la dette, le surplus va aux actionnaires et la rentabilité des fonds propres monte (effet de levier). S'ils rapportent moins, elle baisse. En plus, les intérêts réduisent l'impôt, pas les dividendes.</li>
<li><b>Dettes d'exploitation.</b> L'entreprise utilise déjà la marchandise ou le travail sans les avoir payés. Ce délai lui laisse de l'argent disponible : c'est un financement gratuit et temporaire, donc une ressource.</li>
<li><b>Capitaux propres.</b> Le <b>capital</b> (apports des actionnaires), les <b>réserves</b> (bénéfices passés non distribués) et le <b>résultat net</b> de l'année, pas encore affecté. Le premier vient de l'extérieur, les deux autres de l'activité.</li></ol>
<h3>Cas X</h3>${tab(['Demandé', 'Calcul', 'Réponse'], [['Immobilisations', '420 + 600 + 1 200 + 300', '<b>2 520</b>'], ['Actifs circulants', '600 + 200 + 30 + 20', '<b>850</b>'], ['Fonds propres', '1 000 + 400 + 150', '<b>1 550</b>'], ['Passifs', '1 500 + 300 + 20', '<b>1 820</b>'], ["Résultat d'exploitation", '800 − 300 − 150 − 40 − 95', '<b>215</b>'], ["Taux d'intérêt", '15 / 1 500', '<b>1 %</b>']])}
${p("<b>Titres ou valeurs de placement ?</b> Les titres de participation sont gardés longtemps pour influencer ou contrôler une autre société : ce sont des immobilisations. Les valeurs de placement servent à placer un surplus de trésorerie, on peut les revendre vite : ce sont des actifs circulants.")}
${ul(["<b>Bénéfice ?</b> Oui, 150.", "<b>Rentable ?</b> Résultat net / fonds propres = 150 / 1 550 = <b>9,7 %</b>.", "<b>Profitable ?</b> Résultat net / chiffre d'affaires = 150 / 800 = <b>18,75 %</b>."])}
${box('Piège', p("La rentabilité compare le bénéfice à l'argent investi. La profitabilité le compare aux ventes."))}
<h3>Cas Y : tableau des flux</h3>${tab(['', '20x3', '20x2'], [["Flux d'exploitation", '45 000 − 25 000 = 20 000', '18 500'], ["Flux d'investissement", '−6 000', '−12 230'], ['Flux de financement', '−15 000', '−6 070'], ['Variation de trésorerie', '−1 000', '200'], ['Trésorerie début', '3 000', '2 800'], ['Trésorerie fin', '2 000', '3 000']])}
${ul(["20x3 : la variation vaut 2 000 − 3 000 = −1 000. L'investissement s'en déduit : −1 000 − 20 000 + 15 000 = −6 000.", "20x2 : la fin d'année est le début de 20x3, soit 3 000. Le début vaut 3 000 − 200 = 2 800. Le financement vaut 200 − 18 500 + 12 230 = −6 070."])}
${p("<b>Évolution en 20x2.</b> L'exploitation rapporte 18 500. Cet argent paie les investissements et des remboursements ou des dividendes. La trésorerie reste presque stable (+200).")}
${p("<b>« Flux de financement négatif = plus d'endettement » : faux.</b> Négatif veut dire que l'argent sort : remboursement d'emprunts ou versement de dividendes.")}
${p("<b>« Trésorerie en hausse = enrichissement » : faux.</b> L'enrichissement se mesure par le résultat net. La trésorerie peut monter grâce à un emprunt, sans aucun bénéfice.")}
${box('Piège', p("Les produits (36 000) et les charges (30 000) ne servent pas ici : le tableau des flux n'utilise que les encaissements et les décaissements."))}
<h3>Cas Z</h3>${tab(['Compte de résultat', 'Milliers d\'euros'], [["Chiffre d'affaires", 500], ["Charges d'exploitation", -450], ["Résultat d'exploitation (10 %)", 50], ['Intérêts (1 500 × 2 %)', -30], ['Résultat avant impôt', 20], ['Impôt (25 %)', -5], ['Résultat net', 15]])}
${bilan([['Bâtiments', 420, 'Capital', 1000], ['Équipements', 1500, 'Réserves', 400], ['Créances', 800, 'Résultat net', 15], ['Trésorerie (par différence)', 515, 'Emprunt', 1500], ['', '', 'Fournisseurs', 300], ['', '', 'Impôts à payer', 20], ['Total', 3235, 'Total', 3235]])}
${ul(["<b>Sans emprunt</b> : plus d'intérêts, donc 50 × 0,75 = <b>37,5</b>.", "<b>Coût effectif</b> : ce que l'emprunt coûte après économie d'impôt, 30 − 7,5 = <b>22,5</b>. On retrouve 37,5 − 15.", "<b>Taux effectif</b> : 22,5 / 1 500 = <b>1,5 %</b>, ou 2 % × (1 − 0,25).", "<b>Rentabilité, financement mixte</b> : 15 / 1 415 = <b>1,06 %</b>.", "<b>Rentabilité, fonds propres seuls</b> : 37,5 / (1 000 + 1 500 + 400 + 37,5) = <b>1,28 %</b>."])}
${p("<b>Commentaire.</b> D'habitude, l'emprunt augmente la rentabilité des actionnaires. Ici c'est l'inverse : les actifs rapportent 37,5 / 3 235 = 1,16 % après impôt, moins que les 1,5 % payés aux prêteurs. L'effet de levier devient un effet massue.")}`, cartes: [], qcm: [] },

{ id: 'x-23', corrige: true, titre: 'Corrigé du CC 2022-2023', fiche: `
${p("Sujet daté du 9 novembre 2022, 60 minutes. Les réponses au QCM viennent du cours, pas d'une grille officielle.")}
<h3>QCM de cours</h3>${qcm([
["1. Fonds propres et passifs.", "les fonds propres ne sont jamais à rembourser ; les intérêts diminuent l'impôt, pas les dividendes.", "Non : les passifs sont aussi des ressources, les fournisseurs ne reçoivent pas d'intérêts et l'effet de levier peut être négatif."],
["2. Variation de trésorerie et résultat net.", "comptabilité d'engagement ; il peut arriver qu'ils soient égaux ; tous les produits et charges ne passent pas par la banque."],
["3. Une entreprise est solvable si…", "ses fonds propres sont positifs ; elle peut globalement faire face à ses dettes, même avec un problème de liquidité.", "« Faire face aux échéances du jour » définit la <b>liquidité</b>."],
["4. La réglementation comptable sert à…", "éviter la divulgation sélective d'information ; réduire le coût de traitement de l'information."]])}
<h3>Problème 1 : résultat et bilan</h3>
${ol(["Chiffre d'affaires : 2 730 / 0,65 = <b>4 200</b>. On vérifie : 4 200 − 2 730 − 940 = 530.", "Résultat avant impôt : 530 − 66 = 464. Impôt : 464 × 25 % = <b>116</b>. Résultat net : <b>348</b>.", "Emprunt : 66 / 5,5 % = <b>1 200</b>. Bâtiments : 1 920 − 1 500 = <b>420</b>. Impôts à payer : <b>116</b>.", "Trésorerie : on calcule d'abord le total du passif, 3 364, puis 3 364 − 1 920 − 800 − 350 = <b>294</b>."])}
${bilan([['Bâtiments', 420, 'Capital', 1000], ['Équipements', 1500, 'Réserves', 400], ['Créances', 800, 'Résultat net', 348], ['Stocks', 350, 'Emprunt', 1200], ['Trésorerie', 294, 'Fournisseurs', 300], ['', '', 'Impôts à payer', 116], ['Total', 3364, 'Total', 3364]])}
<h3>Problème 1 : rentabilité et dividendes</h3>
${tab(['Demandé', 'Calcul', 'Réponse'], [['Fonds propres', '1 000 + 400 + 348', '<b>1 748</b>'], ['Actifs circulants', '800 + 350 + 294', '<b>1 444</b>'], ['Immobilisations', '420 + 1 500', '<b>1 920</b>'], ['Passifs', '1 200 + 300 + 116', '<b>1 616</b>'], ['Taux effectif', '5,5 % × 0,75', '<b>4,125 %</b>'], ['Coût effectif', '66 × 0,75', '<b>49,5</b>'], ['Rentabilité (ROE)', '348 / 1 748', '<b>19,9 %</b>']])}
${ul(["<b>Réserves.</b> Les bénéfices des années passées laissés dans l'entreprise. Ils ont servi à financer des actifs : c'est une ressource. Ce n'est pas de l'argent sur un compte.", "<b>Sans emprunt</b> : résultat net = 530 × 0,75 = <b>397,5</b>, car il n'y a plus d'intérêts.", "<b>Nouvelle rentabilité</b> : 397,5 / (1 000 + 1 200 + 400 + 397,5) = <b>13,3 %</b>. À déconseiller : elle était de 19,9 % avec l'emprunt. Les actifs rapportent bien plus que les 4,125 % payés à la banque."])}
${p('<b>Après distribution de la moitié du résultat (174)</b> : la trésorerie perd 174, les réserves gagnent les 174 restants.')}
${bilan([['Bâtiments', 420, 'Capital', 1000], ['Équipements', 1500, 'Réserves', 574], ['Créances', 800, 'Résultat net affecté', 0], ['Stocks', 350, 'Emprunt', 1200], ['Trésorerie', 120, 'Fournisseurs', 300], ['', '', 'Impôts à payer', 116], ['Total', 3190, 'Total', 3190]])}
<h3>Problème 2 : trésorerie de Belinda</h3>
${tab(['En milliers', 'N-1', 'N', 'Explication'], [["Flux d'exploitation", 270, 310, '510 − 200'], ["Flux d'investissement", -300, -110, 'Investissements payés'], ['Flux de financement', -50, -10, '+100 d\'emprunt − 110 de dividendes'], ['Variation de trésorerie', -80, 190, 'Somme des trois flux'], ['Trésorerie début', 170, 90, 'Fin de N-1'], ['Trésorerie fin', 90, 280, 'Début + variation']])}
${p("<b>Commentaire.</b> Points communs : une exploitation largement positive et 110 de dividendes. Différence : en N-1, l'investissement (300) dépasse ce que rapporte l'exploitation, donc la trésorerie baisse. En N, l'investissement est bien plus faible et la trésorerie remonte.")}
${p("<b>Chiffre d'affaires</b> = encaissements + créances de fin − créances de début = 510 + 60 − 90 = <b>480</b>. On suppose que tous les encaissements viennent des clients.")}`, cartes: [], qcm: [] },

{ id: 'x-22', corrige: true, titre: 'Corrigé du partiel de janvier 2022', fiche: `
<h3>Questions de cours</h3>
${p("<b>1. Répondre à l'actionnaire.</b> L'amortissement constate une vraie perte de valeur : la machine s'use et devra être remplacée. Il répartit son coût sur les années où elle sert, pour le rattacher aux produits qu'elle permet de gagner. C'est une charge sans sortie d'argent. Sans elle, le bénéfice serait surestimé et l'entreprise distribuerait de quoi remplacer ses équipements.")}
${qcm([["2. Principes non applicables au résultat.", "décaissements rattachés aux décaissements ; charges décaissées rattachées aux produits encaissés ; « réalisation des charges ».", "Le matching et la séparation des exercices s'appliquent."],
["3. Propositions fausses sur le goodwill.", "« appauvrissement pour les actionnaires » ; « apparaît dans toute acquisition ».", "Au moment de l'achat, on échange de la trésorerie contre un actif : personne ne s'appauvrit. Et sans prix supérieur à la valeur comptable, pas de goodwill."]])}
<h3>Véloélec : l'état des flux</h3>
${tab(['Flux au 31 décembre 20X1', 'Euros'], [['Encaissements clients (77 780 − 16 800)', 60980], ['Dépenses réglées', -85700], ["Flux d'exploitation", -24720], ["Flux d'investissement (moitié de 28 800)", -14400], ['Apports en liquidités (10 000 + 20 000)', 30000], ['Emprunt', 10000], ['Flux de financement', 40000], ['Variation de trésorerie', 880]])}
${box('Piège', p("Le local de 42 000 est un apport en nature. Aucun argent ne circule, donc il n'apparaît pas dans les flux. Il apparaît au bilan."))}
<h3>Véloélec : le compte de résultat</h3>
${tab(['Compte de résultat', 'Calcul', 'Euros'], [['Ventes', '', 77780], ['Coût des vélos vendus', '49 460 + 1 270 − 10 140', -40590], ['Salaires', '(16 500 − 540) + (9 240 + 780)', -25980], ['Assurance', '1 860 × 4/12', -620], ['Électricité', 'consommée, pas payée', -8400], ['Amortissement équipements', '28 800 / 5 × 4/12', -1920], ['Amortissement local', '42 000 / 20 × 4/12', -700], ["Résultat d'exploitation", '', -430], ['Intérêts', '10 000 × 3 % × 4/12', -100], ['Impôt', "perte, donc pas d'impôt", 0], ['Résultat net', '', -530]])}
<h3>Véloélec : le bilan et le passage au flux</h3>
${bilan([['Local (42 000 − 700)', 41300, 'Capital', 72000], ['Équipements (28 800 − 1 920)', 26880, 'Résultat net', -530], ['Stock de vélos', 10140, 'Emprunt', 10000], ['Créances clients', 16800, 'Intérêts à payer', 100], ["Charges payées d'avance", 2020, "Fournisseurs d'équipements", 14400], ['Trésorerie', 880, 'Fournisseurs de vélos', 1270], ['', '', 'Salaires à payer', 780], ['Total', 98020, 'Total', 98020]])}
${p("Les charges payées d'avance regroupent 1 240 d'assurance, 540 de salaire et 240 d'électricité.")}
${tab(['Du résultat au flux', 'Euros'], [['Résultat net', -530], ['+ Amortissements (sans sortie d\'argent)', 2620], ['+ Intérêts pas encore payés', 100], ['− Hausse du stock', -10140], ['− Hausse des créances', -16800], ["− Charges payées d'avance", -2020], ['+ Dettes fournisseurs de vélos', 1270], ['+ Salaires à payer', 780], ["Flux d'exploitation", -24720], ['− Investissements payés', -14400], ['+ Financements reçus', 40000], ['Variation de trésorerie', 880]])}
<h3>ClaraBelle : la consolidation</h3>
${ul(["Capitaux propres de Belle : 120 + 60 = 180. Part achetée : 80 % × 180 = 144.", "<b>Goodwill</b> = 186 − 144 = <b>42</b>.", "<b>Intérêts minoritaires</b> = 20 % × 180 = <b>36</b>."])}
${bilan([['Bâtiments (800 + 230)', 1030, 'Capital', 240], ['Goodwill', 42, 'Réserves', 210], ['Actifs circulants (114 + 180)', 294, 'Résultat net', 180], ['', '', 'Intérêts minoritaires', 36], ['', '', 'Dettes (470 + 230)', 700], ['Total', 1366, 'Total', 1366]])}
${p("<b>Avec 100 % achetés au même prix</b> : goodwill de 186 − 180 = <b>6</b>, plus d'intérêts minoritaires, et un total de <b>1 330</b>.")}
${box('À retenir', p("Au bilan consolidé, les titres de la filiale disparaissent. On prend 100 % de ses actifs et de ses dettes, et seulement les capitaux propres de la mère."))}`, cartes: [], qcm: [] },

{ id: 'x-21', corrige: true, titre: 'Corrigé du partiel de janvier 2021', fiche: `
<h3>QCM de cours</h3>${qcm([
["1. L'amortissement est…", "une charge non décaissable ; un appauvrissement correspondant au coût d'utilisation d'un actif."],
["2. Les états consolidés…", "ne sont pas une simple addition ; obligent à éliminer les opérations internes ; ne montrent aucune action des filiales à l'actif.", "On consolide les sociétés <b>contrôlées</b>, pas toutes celles dont on détient des actions."],
["3. Principes non applicables au résultat.", "rattachement des charges aux décaissements ; encaissement des produits."],
["4. Marchandises achetées pour être revendues.", "l'entreprise peut enregistrer un produit quand elle a rempli ses engagements contractuels.", "Ni l'acompte ni le paiement ne comptent. Seules les marchandises vendues passent en charges."]])}
<h3>Cas Géant-Vix</h3>${ol([
"<b>Intérêts minoritaires</b> : la part des capitaux propres de Vix qui appartient aux autres actionnaires (20 %). Ils sont au <b>bilan</b>. La <b>part des minoritaires</b> est leur part du résultat de l'année : elle est au <b>compte de résultat</b>.",
"20 % × (80 + 60 + 0) = <b>28</b>.",
"<b>Goodwill</b> : ce que Géant a payé en plus de la valeur comptable de sa part. Il paie des éléments absents du bilan de Vix : marque, clientèle, savoir-faire, perspectives.",
"135 − 80 % × 140 = 135 − 112 = <b>23</b>."])}
<h3>SBLF : l'état des flux</h3>
${tab(['Second semestre 2020', 'Calcul', 'Montant'], [['Encaissements clients', '6 250 + 120 de créances', 6370], ['Fournisseurs', '3 300 + 90', -3390], ['Salaires', '935 + 10', -945], ["Autres charges d'exploitation", '', -1750], ['Impôt', 'dette de juin', -15], ["Flux d'exploitation", '', 270], ["Flux d'investissement", 'matériel', -190], ['Flux de financement', '', 0], ['Variation de trésorerie', '', 80], ['Trésorerie fin de période', '40 + 80', 120]])}
${box('Piège', p("Les dividendes sont décidés en septembre mais versés en février. Les intérêts sont payés en juin. Rien ne sort donc avant le 31 décembre."))}
<h3>SBLF : le compte de résultat</h3>
${tab(['Compte de résultat', 'Calcul', 'Montant'], [['Ventes', '', 6610], ['Coût des marchandises vendues', '55 + 3 550 − 80', -3525], ['Salaires', '', -950], ['Autres charges', '', -1820], ['Amortissement bâtiments', '320 en 8 ans, soit 40 par an', -20], ['Amortissement matériels', '', -80], ["Résultat d'exploitation", '', 215], ['Intérêts', '200 × 5 % × 6/12', -5], ['Impôt', '210 × 30 %', -63], ['Résultat net', '', 147]])}
<h3>SBLF : le bilan et la formule de passage</h3>
${bilan([['Bâtiments (800 − 340)', 460, 'Capital', 230], ['Matériels (740 − 500)', 240, 'Réserves (260 + 15)', 275], ['Stocks', 80, 'Résultat net', 147], ['Créances (6 610 − 6 250)', 360, 'Emprunts', 200], ['Trésorerie', 120, 'Fournisseurs (3 550 − 3 300)', 250], ['', '', 'Salaires à payer', 15], ['', '', 'Autres charges à payer (1 820 − 1 750)', 70], ['', '', 'Intérêts à payer', 5], ['', '', 'Impôt à payer', 63], ['', '', 'Dividendes à payer (25 % × 20)', 5], ['Total', 1260, 'Total', 1260]])}
<p class="f">Résultat net = variation de trésorerie + variation des autres actifs − variation des passifs − apports + dividendes décidés</p>
${ul(["Autres actifs : 1 140 − 785 = +355.", "Passifs : 608 − 315 = +293.", "Résultat net = 80 + 355 − 293 − 0 + 5 = <b>147</b>. On retrouve le compte de résultat."])}`, cartes: [], qcm: [] }
]);

ajoute('macroeconomie', [
{ id: 'x-23', corrige: true, titre: 'Corrigé du partiel de janvier 2023', fiche: `
<h3>Partie I : questions de cours</h3>
${p("<b>1. Décomposer la croissance.</b> On écrit la variation du PIB, puis on divise par le PIB de t−1 :")}
<p class="f">(PIB<sub>t</sub> − PIB<sub>t−1</sub>) / PIB<sub>t−1</sub> = (ΔDC + ΔEX + ΔFBCF) / PIB<sub>t−1</sub></p>
${p("On multiplie et on divise chaque terme par sa valeur en t−1. Chaque contribution est un taux de croissance multiplié par un poids :")}
<p class="f">g<sub>PIB</sub> = g<sub>DC</sub> × DC<sub>t−1</sub>/PIB<sub>t−1</sub> + g<sub>EX</sub> × EX<sub>t−1</sub>/PIB<sub>t−1</sub> + g<sub>FBCF</sub> × FBCF<sub>t−1</sub>/PIB<sub>t−1</sub></p>
${p("<b>2. Contribution de la consommation.</b> 10 % × 0,8 = <b>8 points</b> de croissance.")}
${p("<b>Qui fait de la consommation finale ?</b> Les ménages, les administrations publiques et les ISBLSM. Jamais les sociétés : leurs achats sont des consommations intermédiaires ou de l'investissement.")}
${p("<b>RNB par habitant inférieur au PIB par habitant.</b> Le pays verse au reste du monde plus de revenus primaires (salaires, intérêts, dividendes) qu'il n'en reçoit. Une partie de la richesse produite sur place rémunère des non-résidents.")}
<h3>Partie II : équilibres emplois-ressources</h3>
${p("On lit « 20 um (qui payent 4 um de TVA) » comme 20 hors taxe, plus 4 de TVA.")}
${tab(['Produit', 'Ressources', 'Emplois'], [['Agriculture', 'P 100 + marge commerciale 10 + IP (4 + 12) = <b>126</b>', 'CI 30 + DC (24 + 72) = <b>126</b>'], ['Industrie', 'P (80 + 100) + IP 16 = <b>196</b>', 'DC 96 + FBCF 100 = <b>196</b>'], ['Commerce', 'P 10 − marge commerciale 10 = <b>0</b>', '<b>0</b>']])}
${box('Piège', p("Le commerce achète 50 et revend 60. Sa production n'est pas 60, c'est sa marge : <b>10</b>. Et l'industrie vend à l'agriculture des biens qui durent plusieurs années : c'est de la FBCF, pas de la CI."))}
<h3>Partie II : TES et PIB</h3>
${tab(['Compte de production', 'Agriculture', 'Industrie', 'Commerce', 'Total'], [['CI en produits agricoles', 0, 30, 0, 30], ['CI en produits industriels', 0, 0, 0, 0], ['Total des CI', 0, 30, 0, 30], ['VAB', 100, 150, 10, 260], ['Production', 100, 180, 10, 290]])}
${p("<b>Coefficient technique</b> de l'industrie en produits agricoles : 30 / 180 = <b>0,167</b>. Pour produire 1 um, l'industrie consomme environ 0,17 um de produits agricoles.")}
${p("<b>PIB</b> = VAB + impôts sur les produits = 260 + 32 = <b>292</b>. Vérification par la demande : DC 192 + FBCF 100 = 292.")}
<h3>Partie III : taux de marge et superprofits</h3>${ol([
"<b>EBE</b> : ce qui reste de la valeur ajoutée après avoir payé les salariés et les autres impôts sur la production, nets des subventions. C'est le solde du <b>compte d'exploitation</b>.",
"<b>Taux de marge</b> = EBE / VA. Pour les SNF : 33,4 % en 2019, 31,8 % en 2020, 34,2 % en 2021, puis 31,7 % en 2022. Il baisse depuis le début de 2021 (36,3 %) et se stabilise autour de 31,7 %.",
"<b>Écarts entre secteurs.</b> Forte hausse dans la cokéfaction-raffinage, plus modérée dans les transports, l'agroalimentaire et l'énergie. Baisse dans les services aux ménages, les matériels de transport et l'hôtellerie-restauration. Les premiers profitent de la hausse des prix de l'énergie ou la répercutent sur leurs clients. Les autres la subissent comme un coût.",
"<b>UE et proposition de loi.</b> L'UE vise seulement les énergies fossiles (pétrole, gaz, charbon, raffinage), au-delà de 20 % de hausse des bénéfices, et réserve l'argent aux ménages et entreprises touchés. La proposition de loi vise toutes les entreprises de plus de 750 millions d'euros de chiffre d'affaires, avec un barème de 20, 25 et 33 % au-delà de 1,25 fois le bénéfice moyen de 2017 à 2019.",
"<b>Pour</b> : ces bénéfices viennent d'un choc de prix, pas d'un effort de l'entreprise ; les taxer finance l'aide aux plus touchés. <b>Contre</b> : une taxe imprévue crée de l'incertitude et peut freiner l'investissement, alors qu'il en faut dans l'énergie."])}`, cartes: [], qcm: [] },

{ id: 'x-22', corrige: true, titre: 'Corrigé du partiel de janvier 2022', fiche: `
${p("Les questions 1, 5, 6 et 9 du QCM reprennent celles du sujet de 2021, dont le corrigé officiel existe : les réponses communes en viennent. Attention, la consigne change d'une question à l'autre : réponses <b>justes</b> ou réponses <b>fausses</b>.")}
<h3>QCM de cours</h3>${qcm([
["1. L'État baisse les salaires des fonctionnaires.", "le PIB baisse.", "La production non marchande est évaluée par ses coûts, dont les salaires."],
["2. IDH, critiques fausses.", "« ne tient pas compte de la santé et de l'éducation » ; « unidimensionnel » ; « données subjectives » ; « calcul non harmonisé ».", "« Pas utile pour la décision » se discute. Sa forte corrélation avec le PIB est une vraie critique."],
["3. Tout choix d'indicateur…", "est arbitraire ; a des conséquences sur les décisions prises."],
["4. Valorisation monétaire, réponse fausse.", "« empêche de mesurer un PIB en volume ».", "On neutralise justement les prix pour l'obtenir."],
["5. Production marchande des ménages, réponses fausses.", "employeurs de services à la personne ; propriétaires occupants ; salariés ; services domestiques pour eux-mêmes ; parcelles à des fins personnelles.", "Restent marchands : les entrepreneurs individuels et les propriétaires qui louent."],
["6. La branche commerce…", "crée de la valeur ; ajoute de la valeur à des produits existants ; ne crée pas de ressources en tant que telle ; a une production mesurée par la marge."],
["7. PIB par la valeur ajoutée.", "P − CI + IP − SP.", "DC + FBCF + VS + OV + EX − IM donne le même total, mais c'est l'approche par la demande."],
["8. Capacité de financement des ménages.", "ils n'ont pas dépensé tout leur revenu disponible ; pas toute leur épargne en actifs non financiers ; leur épargne financière va augmenter."],
["9. Rémunération du travail, réponses fausses.", "salaires nets seuls ; revenu primaire ; revenu disponible ; uniquement les ménages résidents."],
["10. Ligne « Rémunération des salariés » du TEE, réponses fausses.", "toutes sauf « nécessairement équilibrée ».", "Le TEE est un compte écran : il ne dit pas qui a versé à qui. La rémunération est en emplois du compte d'exploitation et en ressources de la répartition primaire."]])}
<h3>Exercice TES : les équilibres</h3>
${p("<b>Production non marchande</b> : elle est égale à la consommation finale de services non marchands des administrations, soit <b>20</b>.")}
${tab(['Produit', 'Ressources', 'Emplois'], [['Voitures', 'P 160 + IP 10 = <b>170</b>', 'DC 110 + FBCF 10 + EX 50 = <b>170</b>'], ['Composants', 'IM <b>10</b>', 'CI 8 + VS 2 = <b>10</b>'], ['Machines-outils', 'IM <b>15</b>', 'FBCF <b>15</b>'], ['Téléviseurs', 'IM 32 + marge 12 = <b>44</b>', 'DC 36 + VS 8 = <b>44</b>'], ['Commerce', 'P 12 − marge 12 = <b>0</b>', '<b>0</b>'], ['Non marchand', 'P <b>20</b>', 'DC <b>20</b>']])}
${ul(["<b>Impôt sur les voitures</b> : 110 comprend 10 % d'impôt. Prix de base : 110 / 1,1 = 100, impôt : 10.", "<b>Production de voitures</b>, par différence : 170 − 10 = 160.", "<b>Marge commerciale</b> : 36 − 24 = 12.", "<b>Stock de téléviseurs</b> : 32 − 24 = 8. Stock de composants : 10 − 8 = 2."])}
<h3>Exercice TES : le tableau et le PIB</h3>
${tab(['Compte par branche', 'Voitures', 'Commerce', 'Non marchand', 'Total'], [['CI en composants', 8, 0, 0, 8], ['VAB', 152, 12, 20, 184], ['Rémunération des salariés', 50, 10, 'non donnée', ''], ['Autres impôts sur la production', 3, 0, 'non donnés', ''], ['EBE', 99, 2, 'non donné', ''], ['Production', 160, 12, 20, 192]])}
${p("<b>PIB</b> = 184 + 10 = <b>194</b>. Par la demande : DC 166 + FBCF 25 + VS 10 + EX 50 − IM 57 = 194.")}
${box('Piège', p("Impôt sur les sociétés, dividendes, allocations chômage et intérêts ne vont pas dans le TES : ce sont des opérations de répartition."))}
<h3>Analyse de document : reprise sous contraintes</h3>${ol([
"<b>Contribution</b> = taux de croissance de la consommation × part de la consommation dans le PIB de l'année précédente. La consommation des ménages pèse environ la moitié du PIB : 4,5 % × 0,51 ≈ <b>2,3 points</b>.",
"<b>Enseignement.</b> C'est un service non marchand, évalué par ses coûts. Les enseignants ont été payés pendant les fermetures : le retour à la normale ne devrait donc pas augmenter cette consommation. Pour l'admettre, il faut que l'INSEE ait corrigé les volumes de 2020.",
"<b>Vaccins et tests.</b> Il y a de vraies dépenses en plus : personnel, doses, tests. Les coûts augmentent, donc la consommation publique aussi.",
"<b>Égalité</b> : P + IM + IP − SP = CI + DC + FBCF + VS + OV + EX. Tout produit disponible a forcément un usage. Si la demande augmente plus vite que la production et les importations, la différence est prise dans les stocks : VS devient négative. Le tableau 4 donne −1,0 point pour les stocks au troisième trimestre 2021.",
"<b>Solde commercial</b> = EX − IM. Sa contribution est la <b>variation</b> du solde divisée par le PIB de l'année précédente. Un déficit qui se réduit contribue donc positivement à la croissance, même s'il reste un déficit.",
"<b>Taux de croissance</b> = (PIB<sub>t</sub> − PIB<sub>t−1</sub>) / PIB<sub>t−1</sub>. Les deux chiffres sont cohérents, car ils ne comparent pas la même chose : −8 % compare toute l'année 2020 à toute l'année 2019, −4,3 % compare le dernier trimestre 2020 au dernier trimestre 2019. Pour retrouver −8 %, il faut le PIB en niveau de chaque trimestre de 2019 et 2020."])}`, cartes: [], qcm: [] }
]);

const sujet = (t, analyse, pb, plan, intro, piege) => `<h3>${t}</h3><h4>Comprendre le sujet</h4>${p(analyse)}${box('Problématique', p(pb))}${intro ? `<h4>Introduction rédigée</h4>${p(intro)}` : ''}<h4>Plan détaillé</h4>${plan.map(([a, l]) => `<h5>${a}</h5>${ul(l)}`).join('')}${piege ? box('Piège', p(piege)) : ''}`;
const avis = "Ce sont des propositions, pas des plans types officiels. Lis le sujet, fais ton propre plan en dix minutes, puis compare.";
ajoute('sociologie', [
{ id: 'x-22', corrige: true, titre: 'Corrigé du CC 2022-2023', fiche: `${p(avis)}
${sujet('Sujet 1 : Tocqueville, précurseur de la sociologie ?', "« Dans quelle mesure » demande un avis nuancé. « Précurseur » n'est pas « fondateur » : il annonce la discipline sans s'en réclamer.",
"Tocqueville annonce-t-il la méthode et les objets de la sociologie, alors qu'il veut fonder une science politique ?",
[["I. Une méthode et un regard déjà sociologiques", ["<b>Comparer pour trouver des causes</b> : France, Amérique et Angleterre. « On ne peut comparer que ce qui est comparable. »", "<b>Construire un modèle</b> : la société démocratique « pure » du second volume annonce l'idéal-type de Weber.", "<b>Expliquer par le social</b> : l'égalité des conditions est un « fait générateur » d'où découlent mœurs, sentiments et institutions."]],
["II. Un auteur qui reste avant la sociologie", ["<b>Un autre projet</b> : une « science politique nouvelle ». Il rejette les systèmes absolus de Comte et le déterminisme.", "<b>Un auteur engagé</b> : noble, élu, il défend la liberté. On est loin de la neutralité axiologique de Weber.", "<b>Pas encore de discipline</b> : la sociologie entre à l'université entre 1870 et 1930, selon Nisbet."]]],
"« Il faut une science politique nouvelle à un monde tout nouveau », écrit Tocqueville dans <i>De la démocratie en Amérique</i>. Il ne parle pas de sociologie, mot que Comte vient à peine de populariser. Pourtant, il cherche à comprendre comment un état social, l'égalité des conditions, transforme les idées, les sentiments et les mœurs. Un précurseur ouvre une voie sans forcément le savoir ; un fondateur, comme Weber ou Durkheim, définit la discipline et s'en réclame. Tocqueville annonce-t-il alors la méthode et les objets de la sociologie, alors qu'il veut fonder une science politique ? Nous verrons que sa manière de comparer et d'expliquer est déjà sociologique (I), mais que son projet et son engagement le placent avant la discipline (II).",
"Le présentisme : ne reproche pas à Tocqueville d'ignorer des règles fixées après lui.")}
${sujet('Sujet 2 : la lutte des classes', "« L'histoire de toute société jusqu'à nos jours est l'histoire de la lutte des classes. » La phrase ouvre le <i>Manifeste</i>. Il faut croiser Marx et Tocqueville, pas les résumer l'un après l'autre.",
"La lutte des classes est-elle le moteur de l'histoire, ou un effet parmi d'autres de la marche vers l'égalité ?",
[["I. Deux lectures de l'histoire par les classes", ["<b>Marx</b> : la classe se définit par la place dans les rapports de production. Maîtres et esclaves, seigneurs et serfs, bourgeois et prolétaires.", "<b>Tocqueville</b> : les classes comptent aussi. « On peut m'opposer sans doute les individus ; je parle des classes, elles seules doivent occuper l'histoire. »", "<b>Un exemple commun</b>, 1789 : une bourgeoisie riche mais privée de droits s'oppose à une noblesse devenue caste."]],
["II. Deux moteurs et deux avenirs opposés", ["<b>Le moteur</b> : la contradiction entre forces productives et rapports de production chez Marx, l'égalisation des conditions chez Tocqueville.", "<b>L'avenir des classes</b> : polarisation en deux camps, contre moyennisation et mobilité.", "<b>L'issue</b> : la révolution et la fin des classes, contre une société apaisée mais menacée par le despotisme doux."]]],
"En 1848, alors que l'Europe s'embrase, Marx et Engels ouvrent le <i>Manifeste du parti communiste</i> par une phrase restée célèbre : « L'histoire de toute société jusqu'à nos jours est l'histoire de la lutte des classes. » Pour eux, une classe se définit par sa place dans la production, et le conflit entre exploiteurs et exploités fait passer d'une société à l'autre. Tocqueville, témoin des mêmes événements, donne lui aussi un rôle aux classes, mais il voit dans l'histoire une marche irrésistible vers l'égalité des conditions. La lutte des classes est-elle donc le moteur de l'histoire, ou un effet parmi d'autres de cette marche ? Les deux auteurs lisent l'histoire à travers les classes (I), mais ils ne s'accordent ni sur ce qui la fait avancer, ni sur ce qui les attend (II).",
"Vérifie la citation de Tocqueville dans ton recueil de textes avant de la recopier.")}`, cartes: [], qcm: [] },

{ id: 'x-24', corrige: true, titre: 'Corrigé du CC 2023-2024', fiche: `${p(avis)}
${sujet("Sujet 1 : l'égalité « tourmente et fatigue les âmes »", "Tocqueville décrit un paradoxe. L'égalité supprime les privilèges, donc chacun espère tout. Mais chacun a aussi tous les autres pour concurrents. Le désir grandit plus vite que les moyens.",
"Pourquoi l'égalité des conditions, qui devrait satisfaire les individus, les rend-elle inquiets ?",
[["I. L'égalité ouvre tous les désirs", ["<b>Fin des privilèges</b> : la naissance ne fixe plus la place, les professions sont ouvertes à tous.", "<b>La passion du bien-être matériel</b>, « passion-mère » des démocraties.", "<b>La comparaison</b> : je me compare à tous, donc j'envie tous ceux qui ont un peu plus."]],
["II. Mais elle limite les moyens de les satisfaire", ["<b>La concurrence de tous</b> remplace la barrière de quelques-uns : l'obstacle change de forme.", "<b>La loi de Tocqueville</b> : plus l'égalité avance, plus les petites inégalités restantes blessent.", "<b>Les conséquences</b> : inquiétude au milieu du bien-être, repli individualiste, et risque de tout confier à un pouvoir tutélaire."]]],
"Dans la société aristocratique, la naissance fixait la place de chacun : on espérait peu, donc on se décevait peu. En Amérique, Tocqueville observe l'inverse : des hommes libres et prospères, mais « inquiets au milieu de leur bien-être ». La citation explique ce paradoxe. En détruisant « les privilèges gênants de quelques-uns », les hommes démocratiques ont ouvert toutes les places à tous, et rencontrent désormais « la concurrence de tous ». L'égalité des conditions, c'est-à-dire la fin des barrières de naissance, fait naître des désirs sans limite sans donner à chacun les moyens de les réaliser. Pourquoi l'égalité, qui devrait satisfaire les individus, les rend-elle inquiets ? Nous montrerons qu'elle libère les désirs (I), puis qu'elle multiplie les obstacles et les frustrations (II).",
"Égalité des conditions ne veut pas dire égalité des richesses.")}
${sujet('Sujet 2 : la visée scientifique de Marx et de Tocqueville', "« En quoi » demande de montrer les éléments de science, puis d'en voir les limites. « Visée » veut dire une intention : ce n'est pas la preuve qu'ils y arrivent.",
"Peut-on faire œuvre de science sur la société tout en voulant agir sur elle ?",
[["I. Deux démarches qui cherchent des causes", ["<b>Une méthode</b> : la comparaison chez Tocqueville, le matérialisme historique chez Marx.", "<b>Des matériaux</b> : enquêtes, archives et cahiers de doléances pour l'un, statistiques et rapports d'usine pour l'autre.", "<b>Des concepts généraux</b> : égalité des conditions, mode de production, classe."]],
["II. Une science mêlée à l'engagement", ["<b>Marx</b> veut transformer le monde : le savant et le militant sont liés.", "<b>Tocqueville</b> veut éduquer la démocratie et défendre la liberté.", "<b>Au regard de Weber</b> : pas encore de neutralité axiologique. Mais avoir des valeurs n'empêche pas de bien décrire."]]],
"Marx parle de « science de l'Homme », Tocqueville d'une « science politique nouvelle » : aucun des deux ne se dit sociologue, mais tous deux veulent faire plus que donner une opinion. Avoir une visée scientifique, c'est chercher des causes, avec une méthode et des faits que d'autres peuvent discuter. Or l'un appelle à la révolution et l'autre siège à la Chambre : leurs œuvres décrivent la société et cherchent en même temps à agir sur elle. Peut-on alors faire œuvre de science sur la société tout en voulant la changer ? Nous verrons que les deux auteurs partagent une vraie démarche d'explication (I), qui reste mêlée à leurs engagements (II).",
"Ne juge pas les deux auteurs avec Weber dès l'introduction : garde cet argument pour la fin.")}`, cartes: [], qcm: [] },

{ id: 'x-p24', corrige: true, titre: 'Corrigé du partiel 2024', fiche: `${p(avis + " Pour ces quatre sujets, tu trouves l'analyse, la problématique et le plan. À toi d'écrire l'introduction, sur le modèle des corrigés de CC.")}
${sujet('Sujet 1 : pourquoi la Révolution a éclaté en France', "Le paradoxe : la révolution était préparée partout en Europe, et elle éclate là où le peuple était le moins opprimé. Tocqueville raisonne par comparaison.",
"Pourquoi la Révolution éclate-t-elle là où l'Ancien Régime était déjà le plus affaibli ?",
[["I. Une France déjà transformée avant 1789", ["<b>La centralisation</b> a détruit les libertés locales et les pouvoirs intermédiaires.", "<b>La noblesse est devenue une caste</b> : elle garde ses privilèges sans plus gouverner. Curialisation et absentéisme de cœur.", "<b>Des groupes séparés</b> : l'individualisme collectif empêche toute action commune."]],
["II. Des inégalités devenues insupportables", ["<b>La loi de Tocqueville</b> : moins il reste d'inégalités, plus elles choquent. Les paysans sont souvent déjà propriétaires.", "<b>Une bourgeoisie bloquée</b> : riche et cultivée comme la noblesse, mais sans ses droits.", "<b>Continuité plus que rupture</b> : la Révolution achève un mouvement ancien. L'Angleterre, dont l'aristocratie est restée ouverte et active, y échappe."]]], '',
"N'écris pas que la Révolution a créé la centralisation. Pour Tocqueville, elle en hérite.")}
${sujet('Sujet 2 : la division du travail affaiblit l\'ouvrier', "La phrase est de Tocqueville, mais on pourrait la croire de Marx. Il faut montrer l'accord sur le constat, puis le désaccord sur les causes et la suite.",
"Tocqueville et Marx voient-ils le même mal dans la division du travail ?",
[["I. Un même constat : l'ouvrier est diminué", ["<b>Plus borné</b> : une tâche unique et répétée. Pour Marx, c'est l'aliénation.", "<b>Plus dépendant</b> : il ne sait plus rien faire d'autre, et ne possède pas ses outils.", "<b>Un fossé se creuse</b> : le maître voit de plus en plus grand, l'ouvrier de plus en plus petit."]],
["II. Des causes et des conséquences différentes", ["<b>La cause</b> : une dérive de la société démocratique pour Tocqueville, la propriété privée des moyens de production pour Marx.", "<b>Le risque</b> : une « aristocratie manufacturière » d'un côté, l'exploitation et la lutte des classes de l'autre.", "<b>La portée</b> : une exception dans un monde qui s'égalise, contre le cœur même du capitalisme."]]], '',
"Aliénation et exploitation sont deux choses. La première, c'est perdre la maîtrise de son travail. La seconde, c'est se faire prendre une partie de la valeur créée.")}
${sujet("Sujet 3 : l'ascétisme protestant et l'enrichissement", "Un double effet : l'ascétisme interdit de jouir de la richesse, mais autorise à en acquérir. Gagner sans dépenser, c'est accumuler.",
"Comment une morale religieuse qui condamne le luxe a-t-elle pu favoriser le capitalisme ?",
[["I. Une morale qui pousse à accumuler", ["<b>La prédestination</b> angoisse le croyant : il cherche des signes d'élection dans sa réussite.", "<b>Le Beruf</b> fait du travail une tâche voulue par Dieu.", "<b>L'ascétisme intramondain</b> freine la consommation : l'argent gagné est épargné, puis réinvesti."]],
["II. Un effet non voulu, et pas une cause unique", ["<b>Contre le traditionnalisme</b> : le désir d'acquérir n'est plus suspect. Il devient presque un devoir.", "<b>Des affinités électives</b>, pas une causalité simple : Weber complète Marx sans inverser sa thèse.", "<b>La cage d'acier</b> : le capitalisme installé n'a plus besoin de la religion."]]], '',
"N'écris jamais « le protestantisme a créé le capitalisme ». L'appât du gain, lui, existe partout et depuis toujours.")}
${sujet('Sujet 4 : la classe sociale et la richesse', "« Uniquement » appelle une réponse nuancée. Il faut comparer les critères des deux auteurs.",
"La richesse suffit-elle à faire une classe, ou faut-il aussi une position, un droit et une conscience ?",
[["I. La richesse compte, mais ne suffit pas", ["<b>Tocqueville</b> : noble pauvre et bourgeois riche ne sont pas du même monde. Sous l'Ancien Régime, c'est la naissance et le droit qui classent.", "<b>Marx</b> : le critère est la propriété des moyens de production, pas le niveau de revenu.", "<b>En démocratie</b>, la richesse et la profession prennent plus de place, mais les classes deviennent fluides."]],
["II. Une classe suppose aussi un lien entre ses membres", ["<b>Classe en soi, classe pour soi</b> : les paysans parcellaires partagent une position, pas une conscience.", "<b>La fonction</b> : une aristocratie qui ne gouverne plus devient une caste.", "<b>L'imaginaire</b> : pour Tocqueville, la possibilité de monter change la relation entre maître et serviteur, même sans égalité réelle."]]], '',
"Garde les deux auteurs dans chaque partie. Une partie Tocqueville puis une partie Marx, ce n'est pas une discussion.")}`, cartes: [], qcm: [] }
]);
}
