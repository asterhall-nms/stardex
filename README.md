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

Your antivirus blocks the file? [Here is why, and what to do](#if-your-antivirus-reacts).

## If your antivirus reacts

Microsoft Defender may block Stardex, sometimes right at the download. Here is why, and what to do.

**Why?** Microsoft doesn't give the exact reason. The most likely one: our tools are recent, not downloaded much yet, and not signed, because a signing certificate costs money every year. An antivirus is more wary of what it doesn't know well, and it can be wrong. To it, every new version is an unknown file.

**What has happened so far**

- **Startuner 1.16.0** was blocked under the name `Trojan:Win32/Bearfoos.A!ml`. Microsoft examined the file, answered that it is not malware, and removed the detection.
- **Asterhall 1.0.2** was blocked under the name `Trojan:Script/Wacatac.B!ml`. I found nothing abnormal in the file, and I sent it to Microsoft on December 29, 2026. Its answer isn't known yet: this page will be updated.

Each answer from Microsoft covers only the file it examined, not other versions or other tools.

**If it happens to you**

1. Keep your antivirus on, and don't open the blocked file.
2. Make sure it came from [the official download page](https://github.com/asterhall-nms/stardex/releases/latest).
3. If you still have the file, you can [check your download](#check-your-download). This proves where it comes from, not that it is harmless.
4. [Tell me what you saw](https://github.com/asterhall-nms/stardex/issues), with the exact name of the alert and the version. If in doubt, wait for the answer before opening the file.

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
