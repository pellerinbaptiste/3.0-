// Contenu des matières. C'est le seul fichier à compléter quand de nouveaux cours arrivent.
// chapitres : { id, titre, fiche (HTML), cartes: [{ id, q, r }], qcm: [{ q, choix: [], bonne: 0, expl }] }
// Ne jamais changer l'id d'une carte existante : la progression y est attachée.
const A = 'https://claude.ai/artifact/';
const MATIERES = [
  { id: 'culture-economique', nom: 'Culture économique', c: '#d9361e', chapitres: [], pages: [] },
  { id: 'droit', nom: 'Droit', c: '#7a1f3d', chapitres: [], pages: [] },
  { id: 'gestion', nom: 'Gestion', c: '#0f6f78', chapitres: [], pages: [] },
  { id: 'comptabilite', nom: 'Comptabilité', c: '#2447c9', chapitres: [], pages: [
    ['Compta Fi de zéro', A + 'VHQkeY1EfdJAjMZ6b3UEYz'],
    ['Module 3 : corrigé des exercices', A + 'Wt8T9LwhZFTRDsrYx3EvZD']] },
  { id: 'enjeux-ethiques', nom: 'Enjeux éthiques et politiques', c: '#8a2f9e', chapitres: [], pages: [
    ['Cours de culture générale – L1 EEPMC (S1)', A + 'CkwsdSjqCaXivyZ9BocdnU'],
    ['Révisions EEPMC', A + 'CCmMm8YV2N2txPeWTv1B7i'],
    ['Les thèses de Lefort, Derrida, Kant et Popper', A + 'HR3NVgHQS6fvbEuXjeZuuT'],
    ['Kant', A + 'DcimpjMFRhkfAReP4AEzis']] },
  { id: 'excel-vba', nom: 'Excel VBA', c: '#1f7a3d', chapitres: [], pages: [
    ['VBA de zéro', A + '4VRFfkJ9KTkC6H6Raw7Ktj']] },
  { id: 'macroeconomie', nom: 'Macroéconomie', c: '#b8440a', chapitres: [], pages: [
    ['Macroéconomie', A + 'MT1fHKbiV7CRwQhCfhKgDi'],
    ['Dossier 2 : opérations sur les produits', A + 'PyrZMeE7eV6y2mQnNP17UZ'],
    ['Corrigé du TD 3 : le TES', A + 'JC6Zq1LAANMhPTKb2CLpT6'],
    ['Dossier 4 : la séquence des comptes', A + 'DKLbJ3fngjrC9iwHNQxJbW']] },
  { id: 'maths', nom: 'Maths', c: '#26215f', chapitres: [], pages: [] },
  { id: 'microeconomie', nom: 'Microéconomie', c: '#c21d63', chapitres: [], pages: [] },
  { id: 'sociologie', nom: 'Sociologie', c: '#0a63a8', chapitres: [], pages: [
    ['Tocqueville : cours complet', A + '3nbJz9ADyz9ghnZ6KNjRg8'],
    ['QCM Tocqueville, Marx et Weber', A + 'ETB6vXQwxZAQVqjVv9f23v'],
    ['QCM Tocqueville et Marx', A + 'XepWC4n88Vj3wzE5c2vxxW'],
    ['QCM Tocqueville', A + 'WfevmJjoc2HaoQ4QChNv4P']] },
  { id: 'enjeux-ecologiques', nom: 'Enjeux écologiques', c: '#4d6b12', chapitres: [], pages: [] },
  { id: 'anglais', nom: 'Anglais', c: '#5b4636', chapitres: [], pages: [
    ["Vocabulaire d'anglais", A + '4PEZEGYac33zJ6XG3ayZdS']] }
];
