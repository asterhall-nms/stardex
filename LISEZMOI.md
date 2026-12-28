# Stardex, le compagnon de No Man's Sky

**English:** double-click `Stardex.exe`. This version is in French only. More: https://github.com/clement669/stardex

Double-clique sur `Stardex.exe` : il n'y a rien à installer. Stardex lit la liste de tes mods, et n'écrit jamais dans ta partie, dans tes mods ni dans le jeu.

Starwright et Startuner sont facultatifs. Ouvre-les une fois : Stardex les trouve ensuite tout seul.

Stardex est un logiciel libre, sous licence AGPL v3 : voir `LICENSE`. No Man's Sky, ses images et ses modèles 3D appartiennent à Hello Games, qui n'est pas lié à ce projet. Icônes : Tabler Icons (licence MIT). Affichage 3D : three.js (licence MIT). Polices : Red Hat Display et Red Hat Text (licence OFL).

Fabriquer l'application : `dotnet publish -c Release -r win-x64`.

La fenêtre utilise WebView2 (Microsoft), redistribué sous sa licence :

```
Copyright (C) Microsoft Corporation. All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are
met:

   * Redistributions of source code must retain the above copyright
notice, this list of conditions and the following disclaimer.
   * Redistributions in binary form must reproduce the above
copyright notice, this list of conditions and the following disclaimer
in the documentation and/or other materials provided with the
distribution.
   * The name of Microsoft Corporation, or the names of its contributors 
may not be used to endorse or promote products derived from this
software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
"AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```
