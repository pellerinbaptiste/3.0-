(globalThis.QPLUS ||= {})['excel-vba'] = String.raw`
# c1
Un classeur Excel est : | un fichier composé de feuilles | une feuille de calcul unique et vide | une macro | une cellule nommée
Un tableur sert à : | manipuler des feuilles de calcul | écrire des courriels | retoucher des photos | créer et publier des pages web
En style L1C1, que désigne L5C2 ? | La cellule B5 | La cellule E2 | La cellule B2 | La cellule E5 | Ligne 5, colonne 2.
En style L1C1, comment s'écrit la cellule D7 ? | L7C4 | L4C7 | C7L4 | D7C1
La cellule L2C5 correspond à : | E2 | B5 | E5 | B2
Où lit-on la formule contenue dans une cellule ? | Dans la barre de formule | Dans la barre d'état | Dans l'onglet | Dans la fenêtre Exécution
Quelle formule additionne les cellules A1 à A10 ? | =SOMME(A1:A10) | =SOMME(A1;A10) | =ADDITION(A1:A10) | =A1:A10 | Avec le point-virgule, on n'additionne que A1 et A10.
Quelle formule calcule la moyenne de B2 à B8 ? | =MOYENNE(B2:B8) | =SOMME(B2:B8) | =MOYENNE(B2;B8) | =MEDIANE(B2:B8)
C1 contient 10. Que renvoie =SI(C1>10;"OK";"Pas OK") ? | Pas OK | OK | 10 | FAUX | 10 n'est pas strictement supérieur à 10.
C1 contient 12. Que renvoie =SI(C1>10;"OK";"Pas OK") ? | OK | Pas OK | 12 | VRAI
Les cellules A1 à A4 contiennent 5, 8, 5 et 2. Que renvoie =NB.SI(A1:A4;5) ? | 2 | 10 | 5 | 4 | On compte, on n'additionne pas.
E1:E3 contient 50, 150, 200 et F1:F3 contient 1, 2, 3. Que renvoie =SOMME.SI(E1:E3;">100";F1:F3) ? | 5 | 350 | 6 | 2 | On additionne 2 et 3.
Que fait =RECHERCHE(50;A1:A10;B1:B10) ? | Trouve 50 dans A et renvoie la valeur en face dans B | Compte combien de fois 50 est présent dans A et B | Remplace chaque 50 de A par la valeur située en face dans B | Additionne A et B
Dans =SI(test ; x ; y), quand la valeur y est-elle renvoyée ? | Quand le test est faux | Quand le test est vrai | Toujours | Quand x est vide
Un article coûte 300 et le taux de remise est de 10 %. La remise est de : | 30 | 270 | 3 | 10
Quel onglet faut-il afficher pour gérer les macros ? | Développeur | Révision | Données | Affichage
Où active-t-on le style de référence L1C1 ? | Fichier, Options, Formules | Accueil, Police, Alignement | Insertion, Tableau | Données, Trier
Que provoque l'option « Déclaration des variables obligatoire » ? | VBE écrit Option Explicit en haut du module | Les variables se déclarent seules | Le code s'exécute plus vite car VBE le compile à l'avance | Les macros sont interdites
Quelle touche exécute une macro depuis l'éditeur VBE ? | F5 | F1 | Échap | Ctrl + S
Un classeur avec macros est enregistré en .xlsx. Que se passe-t-il ? | Les macros sont perdues | Rien, tout est gardé | Le fichier devient illisible | Les macros s'exécutent à l'ouverture
Comment relier un bouton à une macro ? | Insérer un bouton, puis Affecter une macro | Écrire le nom de la macro dans une cellule | Renommer la feuille | Appuyer sur F5, puis cliquer sur le bouton
Dans l'éditeur VBE, la fenêtre Projet montre : | les classeurs ouverts, leurs feuilles et leurs modules | le résultat des calculs | la liste des erreurs du code, module par module | les formules de la feuille active avec leurs résultats calculés

# c2
Quelle instruction déclare un entier n ? | Dim n As Integer | n = Integer | Integer n | Declare n = Integer
Quelle instruction affecte la valeur 3 à n ? | n = 3 | Dim n = 3 | 3 = n | n As 3
Après n = 10 puis x = n + 10, que vaut x ? | 20 | 10 | n + 10 | 0
Après n = 4 puis n = n + 1, que vaut n ? | 5 | 4 | 1 | Une erreur | On calcule à droite, puis on affecte.
Quel type stocke un entier entre 0 et 255 ? | Byte | Integer | Boolean | Single
Quel est le plus grand nombre qu'un Integer peut contenir ? | 32 767 | 255 | 2 147 483 647 | 65 535
Quel type choisir pour l'entier 100 000 ? | Long | Integer | Byte | Boolean | Integer s'arrête à 32 767.
Dim c As Byte, puis c = 512. Que se passe-t-il ? | Une erreur de dépassement de capacité | c prend la valeur maximale, soit 255 | c vaut 512, car VBA change le type | c vaut 0
Dim a As Integer, puis a = "bonjour". Que se passe-t-il ? | Une erreur d'incompatibilité de type | a vaut 0, car VBA ignore le texte | a contient le texte « bonjour » | a vaut 7
Quel est le type par défaut d'une variable non déclarée ? | Variant | Integer | String | Object
Quel type contient True ou False ? | Boolean | Byte | String | Date
Quel est le type de "hello" ? | String | Variant | Boolean | Object
Que vaut 7 / 2 en VBA ? | 3,5 | 3 | 1 | 4
Que vaut 7 \ 2 en VBA ? | 3 | 3,5 | 1 | 4
Que vaut 23 Mod 7 ? | 2 | 3 | 1 | 16 | 23 = 3 × 7 + 2.
Que vaut 20 Mod 4 ? | 0 | 5 | 4 | 1
Que vaut 2 ^ 5 ? | 32 | 10 | 25 | 7
Que vaut (2 + 3) * 4 ? | 20 | 14 | 24 | 9
Que vaut 10 - 2 * 3 ? | 4 | 24 | 16 | 6
Que vaut 12 / 4 * 3 ? | 9 | 1 | 36 | 3 | Même priorité : de gauche à droite.
Comment savoir si l'entier n est pair ? | n Mod 2 = 0 | n \ 2 = 0 | n / 2 = 1 | n ^ 2 = 0
Quel calcul donne le chiffre des unités de l'entier n ? | n Mod 10 | n \ 10 | n / 10 | n - 10
Quel calcul donne le chiffre des centaines de 347 ? | 347 \ 100 | 347 Mod 100 | 347 / 100 | 347 - 100
Que renvoie l'expression 5 <> 5 ? | False | True | 0 | 5
Que renvoie l'expression 4 >= 4 ? | True | False | 4 | Une erreur
Quelle ligne déclare correctement deux entiers ? | Dim a As Integer, b As Integer | Dim a, b = Integer | Dim a As Integer b As Integer | Integer a, b
Avec Dim a, b As Integer, quel est le type de a ? | Variant | Integer | String | Byte | En VBA, As ne s'applique qu'à la variable juste avant.
Quelle ligne contient une erreur ? | MsgBox "a = " a | MsgBox "a = " & a | MsgBox a | MsgBox "a" | Il manque l'opérateur &.
Que fait MsBox b, avec cette orthographe ? | Une erreur : MsBox n'existe pas | Affiche la valeur de b | Affiche une boîte de dialogue vide | Rien
Que montre MsgBox "2 + 3" ? | 2 + 3 | 5 | 23 | Une erreur | Entre guillemets, c'est du texte.
Que montre MsgBox 2 + 3 ? | 5 | 2 + 3 | 23 | Une erreur

# c3
Que fait l'opérateur & entre deux textes ? | Il les met bout à bout | Il compare leur longueur | Il les additionne | Il les efface
Que montre MsgBox "Total : " & 2 + 3 ? | Total : 5 | Total : 2 + 3 | Total : 23 | Une erreur | L'addition passe avant la concaténation.
Que montre MsgBox "a" & "b" & "c" ? | abc | a b c | a & b & c | cba
Où stocke-t-on la réponse donnée dans une InputBox ? | Dans une variable, avec = | Dans la feuille, automatiquement | Dans le nom de la macro | Nulle part
Dans Application.InputBox, Type:=2 attend : | une chaîne de caractères | un nombre entier ou décimal | un booléen, vrai ou faux | une date
Dans Application.InputBox, Type:=4 attend : | un booléen | un nombre | une chaîne | quatre valeurs
Quel Type accepte un nombre ou un booléen ? | 5 | 3 | 4 | 6 | 1 + 4.
Quel mot-clé ferme un bloc If ? | End If | Next | Loop | End Sub
Quel mot-clé suit la condition d'un If ? | Then | Do | Case | As
Dans If x > 5 Then … Else … End If, quand exécute-t-on Else ? | Quand x est inférieur ou égal à 5 | Quand x est strictement supérieur à 5 | Toujours, après le bloc Then | Jamais
Avec le code de la mention, que montre une note de 13 ? | Assez bien | Bien | Passable | Ajourné
Avec le code de la mention, que montre une note de 9,5 ? | Ajourné | Passable | Assez bien | Rien
Dans une suite If / ElseIf, combien de blocs s'exécutent au plus ? | Un seul | Tous ceux dont la condition est vraie | Deux | Aucun
Pourquoi teste-t-on note >= 16 avant note >= 14 ? | Sinon un 18 s'arrêterait à « Bien » | Pour aller plus vite | VBA exige toujours un ordre décroissant | Cela ne change rien au résultat
x vaut 4. Que vaut la condition x > 3 And x < 4 ? | False | True | 4 | Une erreur
x vaut 4. Que vaut la condition x > 3 Or x < 4 ? | True | False | 4 | Une erreur
Que vaut Not (5 > 2) ? | False | True | 5 | -1
Comment écrire « x est en dehors de l'intervalle 1 à 10 » ? | x < 1 Or x > 10 | x < 1 And x > 10 | 1 > x > 10 | x <> 1 And x <> 10
Que vaut la condition "abeille" < "zèbre" ? | True | False | Une erreur | 0 | Les textes se comparent dans l'ordre alphabétique.
Par quel mot commence un choix selon la valeur d'une variable ? | Select Case | If Case | Switch | Choose When
Dans la calculatrice du TP2, quelle est la variable de contrôle ? | op | x | y | res
Dans la calculatrice du TP2, aucun Case ne correspond à l'opérateur saisi. Alors res : | garde la valeur 0 | contient l'opérateur | provoque une erreur | vaut x | Un Double vaut 0 tant qu'on ne lui affecte rien.
n = 353. Que vaut (n \ 10) Mod 10 ? | 5 | 3 | 35 | 53 | 353 \ 10 = 35, reste 5.
Dans plusProche50, pourquoi écrit-on If x50 < 0 Then x50 = -x50 ? | Pour obtenir une distance positive | Pour arrondir à l'entier supérieur | Pour échanger x et y | Pour remettre à zéro
Que montre predire() pour d = 3.5 dans un Excel français ? | 3,5 | 3.5 | 35 | 4 | Dans le code on écrit un point, à l'affichage c'est une virgule.
À quoi sert l'apostrophe dans une ligne de code VBA ? | À écrire un commentaire | À fermer un texte | À multiplier | À couper une ligne trop longue

# c4
Do While x < 10 répète le bloc : | tant que x est inférieur à 10 | jusqu'à ce que x soit inférieur à 10 | exactement 10 fois | une seule fois
Do Until x = 10 répète le bloc : | tant que x est différent de 10 | tant que x reste égal à 10 | 10 fois, quelle que soit x | une seule fois
Do While condition équivaut à : | Do Until Not condition | Do Until condition | Loop While Not condition | For condition
Combien de tours fait For i = 1 To 10 ? | 10 | 9 | 11 | 1
Combien de tours fait For i = 0 To 10 ? | 11 | 10 | 9 | 0
Combien de tours fait For i = 1 To 10 Step 3 ? | 4 | 3 | 10 | 5 | i vaut 1, 4, 7, 10.
Quelles valeurs prend i dans For i = 10 To 4 Step -2 ? | 10, 8, 6, 4 | 10, 8, 6 | 4, 6, 8, 10 | aucune
Combien de tours fait For i = 5 To 5 ? | 1 | 0 | 5 | Une infinité
s = 0, puis For i = 1 To 4 : s = s + i : Next i. Que vaut s ? | 10 | 4 | 24 | 6
p = 1, puis For i = 1 To 4 : p = p * i : Next i. Que vaut p ? | 24 | 10 | 4 | 0 | 1 × 2 × 3 × 4.
p = 0, puis For i = 1 To 4 : p = p * i : Next i. Que vaut p ? | 0 | 24 | 10 | 4 | Un produit s'initialise à 1.
x = 1, puis Do While x < 20 : x = x * 3 : Loop. Que vaut x ? | 27 | 9 | 18 | 20 | 1, 3, 9, 27.
x = 10, puis Do : x = x - 3 : Loop Until x < 0. Que vaut x ? | -2 | 1 | 0 | -3 | 10, 7, 4, 1, -2.
x = 5, puis Do : x = x + 1 : Loop While x < 3. Combien de tours ? | 1 | 0 | 3 | Une infinité | La condition est testée à la fin.
x = 1, puis Do While x > 0 : x = x + 1 : Loop. Que se passe-t-il ? | La condition reste vraie, la boucle ne s'arrête pas d'elle-même | La boucle fait un seul tour, puis s'arrête car x a changé de valeur | La condition est fausse dès le départ, donc aucun tour | x vaut 0
Combien de fois s'exécute le bloc intérieur de For i = 1 To 3 contenant For j = 1 To 4 ? | 12 | 7 | 4 | 3
Combien de fois s'exécute le bloc intérieur de For i = 1 To 4 contenant For j = 1 To i ? | 10 | 16 | 4 | 8 | 1 + 2 + 3 + 4.
Quelle instruction sort d'une boucle Do avant la fin ? | Exit Do | Exit For | End Do | Stop Loop
Quel mot-clé termine une boucle For ? | Next | Loop | End For | End If
On veut afficher la table de 7, de 1 à 10. Quelle boucle convient le mieux ? | For i = 1 To 10 | Do Until i = 7 | Do While True | Select Case i
On redemande un mot de passe tant qu'il est faux. Quelle boucle convient ? | Do … Loop While | For i = 1 To 10 | For Each | If … Then
Pourquoi x = y puis y = x n'échange-t-il pas deux variables ? | La valeur de départ de x est perdue | VBA interdit deux affectations de suite | Les deux deviennent nulles | Il manque un Dim | Il faut une troisième variable.
x = 2 et y = 5. Après z = x : x = y : y = z, on a : | x = 5 et y = 2 | x = 2 et y = 5 | x = 5 et y = 5 | x = 2 et y = 2
Dans la macro somme, à quoi sert la saisie de −1 ? | À signaler la fin de la saisie | À soustraire 1 | À remettre la somme à zéro | À corriger la dernière saisie
Dans sommeEntre, pourquoi échange-t-on a et b si a > b ? | Sinon la boucle For ne ferait aucun tour | Pour trier les valeurs de la feuille | Pour éviter d'afficher une somme négative | Pour gagner du temps
Dans la même macro sommeEntre, que renvoie la saisie de 3 puis 6 ? | 18 | 9 | 12 | 15 | 3 + 4 + 5 + 6.

# c5
Quel mot-clé déclare une procédure ? | Sub | Function | Dim | Call
Quel mot-clé déclare une fonction ? | Function | Sub | Return | Dim
Par quoi se termine une fonction ? | End Function | End Sub | Return | Next Function
Que manque-t-il si une fonction carre calcule n * n sans le renvoyer ? | carre = n * n | Return n * n | MsgBox n * n | End carre | On affecte le résultat au nom de la fonction.
Que vaut sommeEnt(4) ? | 10 | 4 | 24 | 20 | 4 × 5 / 2.
Que vaut sommeEnt(100) ? | 5 050 | 100 | 10 100 | 5 000
Comment utiliser le résultat d'une fonction carre ? | y = carre(5) | carre 5 = y | Sub carre(5) | Dim carre(5)
Pour calculer et réutiliser une TVA dans plusieurs macros, il vaut mieux écrire : | une fonction | une macro sans paramètre | une boucle | une variable
Pour colorier une ligne dont on donne le numéro, il vaut mieux écrire : | une procédure avec paramètre | une fonction sans paramètre | un Select Case par couleur | une constante
Les paramètres d'une fonction sont séparés par : | des virgules | des points | des & | des deux-points
Dans Function aire(l As Double, h As Double) As Double, combien y a-t-il de paramètres ? | 2 | 1 | 3 | 0
Dans Function estPair(n As Long) As Boolean, que renvoie la fonction ? | True ou False | Un nombre entier | Un texte | Rien
Que montre MsgBox avec le paramètre 0 ? | Le seul bouton OK | Les boutons Oui et Non | OK et Annuler | Aucun bouton
Quel nombre affiche les boutons Oui, Non et Annuler ? | 3 | 4 | 1 | 5
Quel nombre affiche les boutons OK et Annuler ? | 1 | 0 | 4 | 5
Quelle valeur MsgBox renvoie-t-elle pour Annuler ? | 2 | 0 | 7 | 6
Quelle valeur MsgBox renvoie-t-elle pour OK ? | 1 | 0 | 6 | 4
Quand faut-il des parenthèses autour des arguments de MsgBox ? | Quand on récupère sa réponse dans une variable | Toujours, sinon VBA affiche une erreur | Jamais | Quand le texte affiché dépasse une ligne entière
Quelle ligne récupère la réponse de l'utilisateur ? | rep = MsgBox("Continuer ?", 4) | MsgBox "Continuer ?", 4 = rep | MsgBox rep, "Continuer ?" | rep = "Continuer ?"
Quel test vérifie qu'on a cliqué sur Non après rep = MsgBox("Continuer ?", 4) ? | If rep = 7 Then | If rep = 6 Then | If rep = False Then | If rep = 4 Then
Dans Sub age(), pourquoi enlève-t-on 1 à l'âge ? | L'anniversaire n'est pas encore passé | L'année est bissextile | La première année de vie ne compte pas | Pour corriger un arrondi
Combien de résultats une fonction renvoie-t-elle ? | Un seul | Autant que de paramètres | Aucun | Deux au maximum
Une procédure avec paramètre apparaît-elle dans la liste des macros à exécuter ? | Non, il faut l'appeler depuis une macro | Oui, comme toutes les autres procédures | Oui, mais grisée et impossible à lancer | Seulement en mode L1C1 | Une macro est une procédure sans paramètre.

# c6
Une propriété d'un objet est : | une caractéristique | une action possible | une boucle | un type de variable
Une méthode d'un objet est : | une action | une couleur | une caractéristique | une valeur
Dans Cells(1, 1).Select, Select est : | une méthode | une propriété | un objet | une variable
Dans Cells(1, 1).Value = 15, Value est : | une propriété | une méthode | une classe | une procédure
L'objet Workbooks représente : | les classeurs | les feuilles | les cellules | les graphiques
Quelle ligne active la feuille Feuil1 ? | Sheets("Feuil1").Activate | Feuil1.Open | Cells("Feuil1").Select | Workbooks("Feuil1").Value
Cells(3, 1) désigne la cellule : | A3 | C1 | A1 | C3 | Ligne d'abord, colonne ensuite.
Comment écrire 15 dans la cellule C2 ? | Cells(2, 3).Value = 15 | Cells(3, 2).Value = 15 | Cells(C, 2) = 15 | Value.Cells(2, 3) = 15
Range(Cells(2, 1), Cells(4, 3)) désigne la plage : | A2:C4 | B1:D3 | A2:D3 | B1:C4
Combien de cellules contient Range(Cells(1, 1), Cells(3, 4)) ? | 12 | 7 | 4 | 3
Quelle ligne colorie en rouge le fond de A1 ? | Cells(1, 1).Interior.Color = RGB(255, 0, 0) | Cells(1, 1).Font.Color = RGB(255, 0, 0) | Cells(1, 1).Color = "rouge" | Cells(1, 1).Interior = 255, 0, 0
Quelle ligne met le texte de A1 en rouge ? | Cells(1, 1).Font.Color = RGB(255, 0, 0) | Cells(1, 1).Interior.Color = RGB(255, 0, 0) | Cells(1, 1).Value = RGB(255, 0, 0) | Cells(1, 1).Font.Bold = 255
Que représente RGB(0, 0, 0) ? | Le noir | Le blanc | Le rouge | Le transparent
Que représente RGB(0, 0, 255) ? | Le bleu | Le rouge | Le vert | Le jaune
La classe Interior gère : | le fond des cellules | la police du texte écrit | les formules | les feuilles
La classe Font gère : | le style des caractères | le fond des cellules | la taille des colonnes | les bordures
Quelle propriété change la taille du texte ? | Font.Size | Font.Height | Interior.Size | Range.Big
Que renvoie Cells(5, 2).Row ? | 5 | 2 | 10 | B5
Que renvoie Cells(5, 2).Column ? | 2 | 5 | B | 7
On veut vider A1 sans perdre sa couleur. Quelle méthode ? | ClearContents | Clear | Select | DeleteContents
Dans l'échiquier du TP5, une case est noire quand : | i + j est pair | i est pair | j est impair | i = j
Dans la macro mdp, la boucle continue tant que la saisie : | diffère des deux mots de passe | diffère d'un des deux seulement | est vide | est égale au bon mot de passe
Pourquoi faut-il And, et pas Or, dans la macro mdp ? | Une saisie diffère toujours d'au moins un des deux mots | And est plus rapide que Or quand il y a deux textes | Or n'existe pas dans la condition d'une boucle Do While | And accepte les textes | Avec Or, la boucle ne finirait jamais.
La propriété .Formula attend une formule : | en style A1 et en anglais | en style L1C1 et en français | en toutes langues | sans signe égal
Avec .FormulaR1C1, R signifie : | Row, la ligne | Range, la plage | Relative | Red
Dans "=L1-C2", que désigne L1 seul ? | Toute la ligne 1 | La cellule A1 | La colonne 1 | La cellule L1 du style A1

# c7
Si plage = A1:D3, que vaut plage.Rows.Count ? | 3 | 4 | 12 | 1
Si plage = A1:D3, que vaut plage.Columns.Count ? | 4 | 3 | 12 | 7
Si plage = A1:D3, que vaut plage.Count ? | 12 | 7 | 4 | 3
Si plage = C4:E8, quelle cellule est plage.Cells(2, 1) ? | C5 | D4 | A2 | C2 | Deuxième ligne, première colonne de la plage.
Si plage = B2:C3, quelle cellule est plage.Cells(2, 2) ? | C3 | B2 | C2 | B3
Dans quel ordre For Each parcourt-il une plage ? | Ligne par ligne, de gauche à droite | Colonne par colonne, de haut en bas | Au hasard | De la dernière case à la première
Quel avantage For Each a-t-il sur deux boucles For ? | Pas besoin de compteur ni de la taille de la plage | Il va deux fois plus vite sur les grandes plages | Il corrige tout seul les erreurs de type dans la plage | Il trie les cellules
Quelle boucle double convient pour afficher l'adresse (i, j) de chaque case d'une plage ? | Deux For imbriqués, sur les lignes et les colonnes | Un seul For, qui parcourt uniquement les lignes de la plage | Un Do While sans condition, avec un compteur | Un Select Case
Comment se termine For Each cellule In plage ? | Next cellule | Loop | End Each | End For Each
A1:A4 contient 3, 5, 2, 10. Un For Each additionne les valeurs supérieures à 4. Il donne : | 15 | 20 | 2 | 10 | 5 + 10.
A1:A4 contient 3, 5, 2, 10. Un For Each compte les valeurs supérieures à 4. Il donne : | 2 | 15 | 4 | 3
Que se passe-t-il si on oublie Set devant c = Range("A1:E5") ? | Une erreur | c contient quand même la plage | c est vide, sans erreur | La plage est effacée
Pour quel type de variable faut-il Set ? | Un objet, comme Range | Un nombre, comme Integer | Un texte, comme String | Un Boolean
Pour trouver le maximum d'une plage, on initialise max avec : | la première cellule de la plage | 0 dans tous les cas | le nombre de cellules remplies | un texte vide | Avec 0, on se trompe si toutes les valeurs sont négatives.
Quelle ligne écrit en D1 la somme de A1 à A4 ? | Range("D1").Formula = "=SUM(A1:A4)" | Range("D1").Formula = "=SOMME(A1:A4)" | Range("D1").Value = SUM(A1:A4) | Range("A1:A4").Formula = "D1" | .Formula attend le nom anglais.
Comment s'appelle ECARTYPE dans la propriété .Formula ? | STDEV | AVERAGE | ECARTYPE | SUM
Dans la cellule C5, que désigne RC1 ? | A5 | C1 | A1 | B5 | Ligne courante, colonne 1.
Dans la cellule D4, que désigne R[-1]C ? | D3 | C4 | D5 | A4 | Une ligne au-dessus, même colonne.
Dans la cellule C3, que désigne R[1]C[-2] ? | A4 | D1 | B4 | A2
Dans FormulaR1C1, R1C1 sans crochets est une référence : | absolue à A1 | relative à la cellule | à la première plage | impossible
Dans FormulaR1C1Local en français, une référence relative s'écrit avec : | des parenthèses | des crochets | des accolades | des guillemets
Que donne "=LC1-LC2" posé avec FormulaR1C1 ? | #NOM? | Le bon résultat | 0 | #DIV/0! | FormulaR1C1 ne comprend pas L.
Que fait la fonction LCase(texte) ? | Elle met tout le texte en minuscules | Elle met tout le texte en majuscules | Elle compte les lettres | Elle garde la première lettre
Que renvoie Round(2.5, 0) en VBA ? | 2 | 3 | 2,5 | 25 | Arrondi bancaire : vers le chiffre pair.
Que renvoie Round(3.5, 0) en VBA ? | 4 | 3 | 3,5 | 5 | 4 est pair.
Que renvoie Round(3.14159, 2) ? | 3,14 | 3,15 | 3,1 | 314
Que donne la fonction ARRONDI d'Excel pour 0,12345 à 4 décimales ? | 0,1235 | 0,1234 | 0,12 | 0,123
Pourquoi comparer UCase(a) et UCase(b) ? | Pour ignorer les majuscules et minuscules | Pour enlever les espaces | Pour compter les lettres de chaque mot | Pour trier les textes par ordre alphabétique
`;
