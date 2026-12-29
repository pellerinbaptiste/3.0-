// Liste des matières. Le contenu de chacune est dans cours/<id>.js, sous la forme :
// ajoute('<id>', [{ id, titre, fiche (HTML), cartes: [{ id, q, r }], qcm: [{ q, choix: [], bonne: 0, expl }] }]);
// Ne jamais changer l'id d'une carte existante : la progression y est attachée.
const A = 'https://claude.ai/artifact/';
const MATIERES = [
  { id: 'culture-economique', nom: 'Culture économique', c: '#b9450a', chapitres: [], pages: [] },
  { id: 'droit', nom: 'Droit', c: '#c22a1c', chapitres: [], pages: [] },
  { id: 'gestion', nom: 'Gestion', c: '#b01b45', chapitres: [], pages: [] },
  { id: 'comptabilite', nom: 'Comptabilité', c: '#971c69', chapitres: [], pages: [
    ['Compta Fi de zéro', A + 'VHQkeY1EfdJAjMZ6b3UEYz'],
    ['Module 3 : corrigé des exercices', A + 'Wt8T9LwhZFTRDsrYx3EvZD']] },
  { id: 'enjeux-ethiques', nom: 'Enjeux éthiques et politiques', court: 'Enjeux éthiques', c: '#76258c', chapitres: [], pages: [
    ['Cours de culture générale – L1 EEPMC (S1)', A + 'CkwsdSjqCaXivyZ9BocdnU'],
    ['Révisions EEPMC', A + 'CCmMm8YV2N2txPeWTv1B7i'],
    ['Les thèses de Lefort, Derrida, Kant et Popper', A + 'HR3NVgHQS6fvbEuXjeZuuT'],
    ['Kant', A + 'DcimpjMFRhkfAReP4AEzis']] },
  { id: 'excel-vba', nom: 'Excel VBA', c: '#5530ad', chapitres: [], pages: [] },
  { id: 'macroeconomie', nom: 'Macroéconomie', c: '#3a40bd', chapitres: [], pages: [
    ['Macroéconomie', A + 'MT1fHKbiV7CRwQhCfhKgDi'],
    ['Dossier 2 : opérations sur les produits', A + 'PyrZMeE7eV6y2mQnNP17UZ'],
    ['Cas Dauphinois : corrigé des 5 exercices', A + 'Ad7jbgv1aWseVf6PZ8ftLf'],
    ['Corrigé du TD 3 : le TES', A + 'JC6Zq1LAANMhPTKb2CLpT6'],
    ['Dossier 4 : la séquence des comptes', A + 'DKLbJ3fngjrC9iwHNQxJbW']] },
  { id: 'maths', nom: 'Maths', c: '#1f57bd', chapitres: [], pages: [] },
  { id: 'microeconomie', nom: 'Microéconomie', c: '#0b6499', chapitres: [], pages: [] },
  { id: 'sociologie', nom: 'Sociologie', c: '#0a6c70', chapitres: [], pages: [
    ['Tocqueville : cours complet', A + '3nbJz9ADyz9ghnZ6KNjRg8'],
    ['QCM Tocqueville, Marx et Weber', A + 'ETB6vXQwxZAQVqjVv9f23v'],
    ['QCM Tocqueville et Marx', A + 'XepWC4n88Vj3wzE5c2vxxW'],
    ['QCM Tocqueville', A + 'WfevmJjoc2HaoQ4QChNv4P']] },
  { id: 'anglais', nom: 'Anglais', c: '#4c6d14', chapitres: [], pages: [
    ["Vocabulaire d'anglais", A + '4PEZEGYac33zJ6XG3ayZdS']] }
];
// Matières du second semestre, retirées du site : ce que l'élève y avait noté reste enregistré mais n'est plus affiché.
const PLUS_TARD = ['enjeux-ecologiques'];
const ajoute = (id, chapitres) => MATIERES.find(m => m.id === id).chapitres.push(...chapitres);
// Post-it collés d'avance. Une fois modifiés ou retirés sur le site, c'est la version de l'élève qui compte.
const POSTITS = [
  { id: 'post_macro1', m: 'macroeconomie', txt: 'Envoyer le dossier 1 à Claude.' },
  { id: 'post_micro1', m: 'microeconomie', txt: 'Il manque la fin du cours de micro (chapitre 4, l\'épargne).' }
];
// Partiels : la semaine qui suit celle du 4 janvier, selon l'élève.
const EXAMENS = { debut: '2027-01-11', fin: '2027-01-16' };

// Chapitres qui sont des exercices corrigés : affichés dans Exercices et non dans Cours.
const EXERCICES = { comptabilite: ['cas'], 'excel-vba': ['tp'], macroeconomie: ['td3', 'dauphinois'] };
// Pages Claude qui sont des exercices, reconnues à leur titre.
const PAGE_EXO = /corrigé|QCM/i;
