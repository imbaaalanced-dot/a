# Denkmal TD2

[![Tests](https://github.com/imbaaalanced-dot/a/actions/workflows/test.yml/badge.svg)](https://github.com/imbaaalanced-dot/a/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Denkmal TD2** ist ein Open-Source-Tower-Defense-Spiel im historischen Denkmal-Setting – kostenlos im Browser spielbar, mit Fokus auf mobile Hochformat-Displays und Style-2-Grafik.

### ▶ [Jetzt im Browser spielen](https://imbaaalanced-dot.github.io/a/)

![Titelgrafik von Denkmal TD2 mit Kim und Marcel](dist/assets/loading/kim-marcel-loading-v5.webp)

![Gameplay-Screenshot: Kapitel 1 mit Kaserne, Held und Baupause-HUD](docs/screenshot.png)

> Das zweite Bild ist ein echter Gameplay-Screenshot (Kapitel 1, Bauphase),
> unverändert aus der automatisierten Chromium-QA des Repos übernommen und
> auf 1280 px Breite skaliert – kein Werbemotiv.

## Features

- Tower Defense mit Türmen, Helden, Gegnerwellen und Kampagnenlevels
- Denkmal-Schauplätze wie Kirchende, Hohensyburg und Westhofen (je nach Build/Spielstand)
- Persistente Beute-/Ausrüstungssysteme
- Ansturm ist ein eigenständiges Idle-Upgrade-Spiel: https://gitlab.com/imbaaalanced/ansturm . Alte Spielstände können über [Spielstand sichern](https://imbaaalanced-dot.github.io/a/ansturm-save-export.html) exportiert werden. Kein Ansturm-Gameplay im TD-Build.
- JavaScript, HTML und CSS – ohne Installation im Browser spielbar
- Android-/Touch-Optimierung in Arbeit (4-GB-Gerät als wichtiges Prüfziel)

**Aktueller Stand · v1.09 (Alpha-Test)**. v1.09 macht die Kampagne schaffbarer und transparenter: Spawn-Telegraphie mit Gegnerzahl, Boden/Luft und Zuläufen, Turmrollen mit Spezialwirkung, Upgrade-Vergleich vorher → nachher, geglätteter Kipppunkt Welle 4–6 in Kapitel I, Freischaltbedingung an gesperrten Kapiteln, Portrait-UI-Reste und persistentes Spieltempo. v1.08 brachte u. a. die Dorfkirche-Grafik, v1.06 die Upgrade-UX in der Pause. Die öffentliche Beta ist laut [Roadmap](ROADMAP.md) noch offen.

## Schnellstart

```bash
git clone https://github.com/imbaaalanced-dot/a.git
cd a
python3 -m http.server 8777 --directory dist
```

Danach `http://localhost:8777/` aufrufen. Die App ist statisch; am Repository-Root gibt es derzeit kein `npm run dev`.

Kurze Testauswahl (Node.js 22 und Python 3):

```bash
node tests/game.test.cjs
TEST_MOBILE=1 node tests/game.test.cjs
python3 tests/assets.test.py
```

Das CI-Kern-Set: [test.yml](.github/workflows/test.yml) (Pflicht-PR-CI), [codeql.yml](.github/workflows/codeql.yml) (Security), [pages.yml](.github/workflows/pages.yml) (Live-Publish nach GitHub Pages) und [td2-release.yml](.github/workflows/td2-release.yml) (Release aus Notes). Der reguläre Browser-Build wird aus `dist/` veröffentlicht.

## Entwicklung und Feedback

**Denkmal TD2 wird von imbaaalanced-dot allein entwickelt.** Externe Pull Requests, Code- oder Grafikbeiträge werden derzeit nicht angenommen. Der Quellcode ist öffentlich zugänglich; Fehlermeldungen, sachliches Feedback und Ideen bleiben willkommen.

- [Fehler melden oder eine Idee vorschlagen](https://github.com/imbaaalanced-dot/a/issues/new/choose)
- [Fragen und Diskussionen](https://github.com/imbaaalanced-dot/a/discussions)
- [Hinweise für gute Fehlermeldungen](CONTRIBUTING.md)
- [Agent-Rollenprofil](AGENTS.md) und [Agent-Handbuch](docs/AGENT-HANDBUCH.md) – wie KI-Agenten am Repository arbeiten
- [Grafik-Regelwerk](docs/GRAFIK-REGELWERK.md) – verbindliche Regeln für alle Spielgrafiken
- [Roadmap](ROADMAP.md)
- [Verhaltenskodex](CODE_OF_CONDUCT.md) und [Sicherheitsmeldungen](SECURITY.md)

## Lizenz und Bildrechte

Der selbst erstellte Projektcode wird unter der [MIT-Lizenz](LICENSE) bereitgestellt. Bei Fotos, Referenzmaterial und Assets mit fremden Rechten müssen Herkunft und jeweilige Nutzungsrechte vor einer Weiterverwendung gesondert geprüft werden.

## Entwicklungshistorie

Die frühere ausführliche README ist als [Entwicklungsarchiv](docs/README_HISTORY_2026.md) erhalten. Versionen und Testbelege in älteren Dokumenten können historisch sein.
