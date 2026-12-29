<img src="icone/icone.svg" width="96" alt="">

# Stardex

**An interactive companion for No Man's Sky**

**English** | [Français](README.fr.md)

Learn by trying: flip the switches, watch the power flow, and see how each circuit goes together.

![A logic circuit in 3D](docs/portes.webp)

**[Download the latest version](https://github.com/asterhall-nms/stardex/releases/latest)** (Windows, free, no installer)

## What it does

- **Shows logic circuits in 3D.** Every logic gate and eight handy circuits (day sensor, keypad door, airlock, memory button…) with the game's own parts. Use the switches yourself, or watch the build step by step.
- **Explains our mods and tools** with pages you can play with: Asterhall Circuits, Express Works, No Man's Bill, Starwright and Startuner.
- **Finds everything from one search box.** Press Ctrl K anywhere.
- **Works alone, and better with the others.** It opens [Starwright](https://github.com/asterhall-nms/starwright) and [Startuner](https://github.com/asterhall-nms/startuner), shows both in its *Asterhall* panel (the name of the suite), and puts the mods you have installed first.
- **Speaks your language**: English, French, Spanish, Portuguese or German. It follows Windows, and you can change it in the settings.

Stardex never writes to your save, your mods or the game.

## Getting started

1. Download `Stardex.zip` and extract it wherever you like.
2. Open `Stardex.exe`. If Windows shows a warning, choose *More info*, then *Run anyway*: the app is not signed.

Stardex tells you when a new version is out, and installs it in one click.

## Check your download

Versions published after 1.3.0 carry a **GitHub attestation**. It is a proof of origin: it shows that GitHub built the file from the code on this page, and that nobody has changed it since. It doesn't say the program is free of flaws or danger: to judge that, the code is here for anyone to read.

This is optional. To check, install [GitHub CLI](https://cli.github.com), a free tool from GitHub, and sign in with `gh auth login`. Then open a terminal in your download folder and type:

```
gh attestation verify Stardex.zip --repo asterhall-nms/stardex
```

If the file is the original one, the command shows `Verification succeeded!`. The same command works with `Stardex.exe`, the program inside the archive. All attestations are also [listed on GitHub](https://github.com/asterhall-nms/stardex/attestations).

## Good to know

Circuits are checked by simulation. The ones we have tried in the game say so on their page.

## License

Free to use, study, change and share for any noncommercial purpose, under the [PolyForm Noncommercial 1.0.0](LICENSE) license. Selling Stardex, or a program made from it, is not allowed. Versions up to 1.2.0 keep their own license, the AGPL 3.

This license does not cover what belongs to others: the libraries, icons and fonts listed in [LISEZMOI.md](LISEZMOI.md), under their own licenses, and the content of No Man's Sky. No Man's Sky, its images and its 3D models belong to Hello Games, which is not affiliated with this project.
