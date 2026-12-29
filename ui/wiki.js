// Le wiki. Une page = {id, groupe, titre, icone ou image, resume, mod (nom du mod, pour savoir s'il est installé), bientot (mod pas encore en ligne), blocs}.
// Un bloc = [genre, contenu] : t texte, h titre, l liste, e étapes numérotées, a avertissement, montage, visite, chantiers, facture, pieces, outil.
const GROUPES=['Nos mods','Nos outils','Le jeu'];
const WIKI=[
{id:'blocs-logiques',groupe:'Nos mods',titre:'Blocs Logiques',icone:'puzzle',image:'bloc-et',mod:'Logic Blocks',bientot:true,resume:'Des portes logiques et des capteurs qui tiennent dans un seul bloc.',blocs:[
 ['t','Le mod ajoute ses blocs au menu de construction, avec les pièces électriques. Un bloc a deux prises de côté, où passe le courant. Les portes logiques ont aussi des prises de commande, devant et derrière, qui décident s’il passe. Les capteurs, le Clignotant et le Bouton à minuterie décident tout seuls.'],
 ['montage',BLOCS],
 ['h','Tous les blocs'],
 ['pieces',[['bloc-et','Bloc ET','Le courant passe si A et B sont alimentées.','ok'],['bloc-nonou','Bloc NON-OU','Le courant passe si ni A ni B n’est alimentée.','ok'],['bloc-asansb','Bloc A SANS B','Le courant passe si A est alimentée et pas B.'],['bloc-et3','Bloc ET à 3 entrées','Les trois commandes doivent être alimentées. C est derrière.'],['bloc-et4','Bloc ET à 4 entrées','Les quatre commandes doivent être alimentées. C et D sont derrière.'],['bloc-nonou4','Bloc NON-OU à 4 entrées','Sert aussi pour 3 entrées : une prise non branchée ne compte pas.'],['bloc-presence','Capteur de présence','Le courant passe quand un joueur à pied est à moins de 15 mètres.'],['bloc-jour','Capteur de jour','Donne un faible courant le jour, à brancher sur une commande. Pour la nuit, passe par un Onduleur.'],['bloc-tempete','Capteur de tempête','Le courant passe pendant les tempêtes.'],['bloc-cligno','Clignotant','Passe puis coupe, une seconde sur deux.'],['bloc-minut','Bouton à minuterie','Un appui laisse passer le courant 30 secondes.'],['bloc-ouex','Demi OU EXCLUSIF (essai)','Bloc d’essai. Pose-en deux l’un sur l’autre, le second tourné d’un demi-tour : le courant devrait passer si une seule des deux commandes est alimentée.'],['bloc-creat','Capteur de créatures (essai)','Bloc d’essai. Le courant devrait passer quand une créature est proche.']]],
 ['h','L’installer'],
 ['e',['Ferme le jeu.','Installe l’archive avec Vortex, ou copie son dossier dans GAMEDATA\\MODS. Une seule des deux méthodes.','Lance le jeu une fois, puis ferme-le : il ajoute le mod à sa liste.','Dans Startuner, ouvre le mod et choisis « Charger en premier ». Sans Startuner, lance le fichier « Charger en premier » fourni avec le mod.']],
 ['a','Garde le mod tant que tes bases utilisent ses blocs : sans lui, ils peuvent disparaître.'],
 ['h','Bon à savoir'],
 ['l',['Un bloc sans prises en jeu ? Le mod n’est pas lu en premier. Le jeu semble limiter le nombre de pièces qui peuvent s’accrocher, et un gros mod de construction comme Eucli-ea peut prendre toute la place.','Seuls la logique du Bloc ET et celle du Bloc NON-OU ont été confirmées en jeu. Les autres blocs, les symboles et les couleurs restent à essayer.','Les deux blocs d’essai pourront disparaître d’une prochaine version : évite de bâtir dessus.']]]},
{id:'chantiers-express',groupe:'Nos mods',titre:'Chantiers Express',icone:'building-community',mod:'Express Works',bientot:true,resume:'Les bâtiments de tes colonies se construisent et s’améliorent plus vite.',blocs:[
 ['t','Le mod raccourcit seulement les durées. Les coûts, la production et la dette restent ceux du jeu.'],
 ['h','Choisis ta vitesse'],['chantiers'],
 ['t','Pour une construction, la durée semble compter pour chaque étape du chantier. Chaque bâtiment se règle aussi séparément dans Startuner.'],
 ['outil','mod-settings','Régler la vitesse dans Startuner'],
 ['h','Bon à savoir'],
 ['l',['Un chantier déjà commencé devrait raccourcir lui aussi : la sauvegarde semble garder son heure de début, pas sa durée.','L’effet en jeu n’a pas encore été confirmé.','Le mod Accelerated Settlements change aussi la production, la dette et la population. Choisis l’un ou l’autre.']]]},
{id:'no-mans-bill',groupe:'Nos mods',titre:'No Man’s Bill',icone:'bolt',mod:"No Man's Bill",resume:'Choisis ce que chaque objet de ta base consomme.',blocs:[
 ['t','Ce petit mod est offert avec Startuner. Compose une base et compare les quatre tarifs.'],
 ['facture'],
 ['outil','mod-settings','Changer le tarif dans Startuner'],
 ['a','Évite 0 : l’objet pourrait ne plus réagir aux interrupteurs.']]},
{id:'starwright',groupe:'Nos outils',titre:'Starwright',logo:'starwright',resume:'Modifier sa partie sans risque : objets, vaisseaux, équipements.',blocs:[
 ['t','Starwright ouvre ta dernière sauvegarde et la montre avec les images du jeu. Rien n’est écrit tant que tu n’enregistres pas.'],
 ['visite',[['v-construire',[13.9,1,18.3,4.2],'Vérifie ta partie','La plus récente s’ouvre toute seule. Ce menu permet d’en choisir une autre.'],['v-construire',[44.9,8.8,29.5,5.2],'Choisis un type de vaisseau','Ici, on part d’un chasseur.'],['v-construire',[68.6,16,29.6,84],'Assemble ses pièces','Fuselage, ailes, propulseur : chaque clic change l’aperçu.'],['v-construire',[18.9,69.4,48.3,11.9],'Dis où l’envoyer','Les pièces arrivent dans l’inventaire choisi. Tu assembles ensuite le vaisseau à une station spatiale.'],['v-equipement',[38.7,32.8,11.7,5.3],'Équipe-le en un clic','« Équiper au mieux » choisit les technologies, leurs modules et leur place.'],['v-equipement',[18.9,23,79.3,8.2],'Regarde avant d’accepter','L’aperçu dit ce qui change. « Appliquer » le garde, « Revenir » l’annule.']]],
 ['t','Les captures viennent d’une version un peu plus ancienne : la tienne propose davantage.'],
 ['h','Enregistrer sans risque'],
 ['e',['Ferme le jeu.','Clique sur « Enregistrer », puis relis la liste des changements.','Relance le jeu et charge ta partie.']],
 ['l',['Une copie de sécurité est faite avant chaque enregistrement.','Pour revenir en arrière, clique sur le bouclier, en haut, puis restaure la copie voulue.']],
 ['outil','save-editor','Ouvrir Starwright']]},
{id:'startuner',groupe:'Nos outils',titre:'Startuner',logo:'startuner',resume:'Régler, activer et ordonner ses mods.',blocs:[
 ['t','Startuner trouve tes mods installés et transforme leurs fichiers en réglages lisibles.'],
 ['visite',[['v-startuner',[.7,23.5,23.2,67],'Choisis un mod','Ceux que tu peux régler sont en tête. Un losange vide signale un mod désactivé.'],['v-startuner',[27.9,38,46.2,9.6],'Prends un préréglage','Quand le mod en propose, un clic règle tout d’un coup.'],['v-startuner',[27.9,59.4,38.7,22.4],'Ou règle chaque valeur','Avec le curseur ou les boutons. Le petit trait marque la valeur sans mod.'],['v-startuner',[71.1,49.4,25.6,48.6],'Lis l’explication','Elle dit à quoi sert le réglage, et ce qu’il vaut sans le mod.'],['v-startuner',[87.4,9.2,9.6,4.4],'Coupe un mod sans le supprimer','L’interrupteur l’active ou le désactive.'],['v-startuner',[1.2,94.2,11,4.6],'Reviens en arrière','Chaque changement est précédé d’une copie.']]],
 ['t','La capture vient d’une version un peu plus ancienne, qui portait un autre nom.'],
 ['h','Quand deux mods se gênent'],
 ['l',['Startuner compare tes mods valeur par valeur et montre lequel l’emporte. Tu peux donner la priorité à l’autre.','« Charger en premier » aide un mod dont les pièces de construction ne s’accrochent pas.','Après un plantage, la page Aide cherche avec toi le mod en cause.']],
 ['a','Il n’enregistre rien pendant que le jeu tourne. Ferme d’abord No Man’s Sky.'],
 ['outil','mod-settings','Ouvrir Startuner']]},
{id:'stardex',groupe:'Nos outils',titre:'Stardex',logo:'stardex',resume:'Ce que fait ce compagnon, et ce qu’il ne touche pas.',blocs:[
 ['t','Stardex explique et montre. Pour modifier ta partie ou tes mods, il ouvre l’outil dont c’est le métier.'],
 ['l',['<b>Il lit</b> la liste de tes mods installés, pour mettre leurs pages en premier.','<b>Il n’écrit</b> ni dans ta sauvegarde, ni dans tes mods, ni dans le jeu.','<b>Il garde</b> ton thème, ta langue et ta dernière page dans <code>%LOCALAPPDATA%\\Stardex</code>.','<b>Il fonctionne sans internet.</b> Il interroge seulement GitHub pour savoir s’il existe une nouvelle version.']],
 ['h','Aller plus vite'],
 ['l',['<kbd>Ctrl</kbd> <kbd>K</kbd> ouvre la recherche.','Dans une vue 3D : fais glisser pour tourner, <kbd>Ctrl</kbd> et la molette pour zoomer, clique sur un interrupteur pour l’actionner.']]]},
{id:'courant',groupe:'Le jeu',titre:'Le courant, les câbles et les commandes',icone:'plug',resume:'Les trois règles qui expliquent tous les montages.',blocs:[
 ['t','<b>Bleu, il y a du courant. Rouge, il n’y en a pas.</b> Un câble bleu n’est pas forcément utile : il est seulement relié à une source.'],
 ['t','<b>Le courant va dans les deux sens.</b> Il peut donc remonter par la sortie d’un interrupteur éteint et alimenter ce qui y est branché.'],
 ['t','<b>Une commande décide, elle n’alimente pas.</b> L’Onduleur et le Changement automatique ont deux prises de côté, où le courant passe, et une prise au milieu, la commande.'],
 ['montage',['non','ou','et-isole']],
 ['l',['<b>Onduleur</b> : il coupe le courant quand sa commande est alimentée.','<b>Changement automatique</b> : il le laisse passer quand sa commande est alimentée.']],
 ['lien','portes','Voir toutes les portes logiques']]},
];
