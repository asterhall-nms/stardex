<img src="icone/icone.svg" width="96" alt="">

# Stardex

**Le compagnon interactif de No Man's Sky**

[English](README.md) | **Français**

Comprends en essayant : actionne les interrupteurs, regarde passer le courant, et vois comment chaque montage s'assemble.

![Un montage électrique en 3D](docs/portes.webp)

**[Télécharger la dernière version](https://github.com/asterhall-nms/stardex/releases/latest)** (Windows, gratuit, sans installation)

## Ce qu'il fait

- **Il montre les circuits en 3D.** Toutes les portes logiques et huit montages astucieux (capteur de jour, porte à code, sas, bouton à mémoire…), avec les vraies pièces du jeu. Actionne-les toi-même, ou regarde le montage se faire étape par étape.
- **Il explique nos mods et nos outils** avec des pages à manipuler : Asterhall Circuits, Chantiers Express, No Man's Bill, Starwright et Startuner.
- **Il retrouve tout depuis une seule recherche.** Ctrl K, n'importe où.
- **Il marche seul, et mieux avec les autres.** Il ouvre [Starwright](https://github.com/asterhall-nms/starwright) et [Startuner](https://github.com/asterhall-nms/startuner), les réunit dans son panneau *Asterhall* (le nom de la suite), et met en premier les mods que tu as installés.
- **Il parle ta langue** : français, anglais, espagnol, portugais ou allemand. Il suit Windows, et tu peux en changer dans les réglages.

Stardex n'écrit jamais dans ta partie, dans tes mods ni dans le jeu.

## Pour commencer

1. Télécharge `Stardex.zip` et décompresse-le où tu veux.
2. Ouvre `Stardex.exe`. Si Windows affiche un avertissement, choisis « Informations complémentaires », puis « Exécuter quand même » : le programme n'est pas signé.

Stardex te prévient quand une nouvelle version sort, et l'installe en un clic.

## Vérifier ton téléchargement

Les versions publiées après la 1.3.0 portent une **attestation GitHub**. C'est une preuve d'origine : elle montre que GitHub a fabriqué le fichier à partir du code de cette page, et que personne ne l'a modifié depuis. Elle ne dit pas que le programme est sans défaut ni sans danger : pour en juger, le code est ici, ouvert à la lecture.

C'est facultatif. Pour vérifier, installe [GitHub CLI](https://cli.github.com), un outil gratuit de GitHub, et connecte-toi avec `gh auth login`. Puis ouvre un terminal dans le dossier du téléchargement et tape :

```
gh attestation verify Stardex.zip --repo asterhall-nms/stardex
```

Si le fichier est bien celui d'origine, la commande affiche `Verification succeeded!`. La même commande marche avec `Stardex.exe`, le programme contenu dans l'archive. Toutes les attestations sont aussi [listées sur GitHub](https://github.com/asterhall-nms/stardex/attestations).

## Bon à savoir

Les montages sont vérifiés par simulation. Ceux que nous avons essayés en jeu le disent sur leur page.

## Licence

Tu peux utiliser, étudier, modifier et partager Stardex pour tout usage non commercial, sous la licence [PolyForm Noncommercial 1.0.0](LICENSE). Vendre Stardex, ou un programme qui en est tiré, n'est pas permis. Les versions jusqu'à la 1.2.0 gardent leur licence, l'AGPL 3.

Cette licence ne couvre pas ce qui appartient à d'autres : les bibliothèques, icônes et polices citées dans [LISEZMOI.md](LISEZMOI.md), sous leurs propres licences, et le contenu de No Man's Sky. No Man's Sky, ses images et ses modèles 3D appartiennent à Hello Games, qui n'est pas lié à ce projet.
