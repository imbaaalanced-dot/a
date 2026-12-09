# Beiträge und Feedback zu Denkmal TD2

**Denkmal TD2 ist ein allein von [imbaaalanced-dot](https://github.com/imbaaalanced-dot) entwickeltes Projekt.** Der Quellcode ist öffentlich einsehbar und steht unter der im Repository angegebenen MIT-Lizenz. **Externe Pull Requests, Codebeiträge und Grafik-Assets werden nicht zur Übernahme angenommen.** Bitte eröffne deshalb keine PRs mit neuen Funktionen oder Änderungen.

## Fehler melden und Ideen einreichen (für alle)

- **Fehler:** Nutze das [Bug-Report-Formular](https://github.com/imbaaalanced-dot/a/issues/new/choose) mit reproduzierbaren Schritten, Spielversion, Level, Welle, Modus, Gerät, Betriebssystem und Browser bzw. WebView.
- **Tester-Berichte** aus dem laufenden Build: Formular „TD2 Tester-Report“ im selben Issue-Dialog.
- **Ideen:** Feature-Request-Formular. **Fragen:** [GitHub Discussions](https://github.com/imbaaalanced-dot/a/discussions).
- Screenshots oder **gemessene** FPS-/RAM-Werte sind willkommen; geschätzte Werte helfen niemandem.
- Sicherheitslücken **nicht öffentlich** melden; dafür die [Security Policy](SECURITY.md) nutzen.
- Für den Umgang gilt der [Verhaltenskodex](CODE_OF_CONDUCT.md). Die [MIT-Lizenz](LICENSE) erlaubt Forks, begründet aber keinen Anspruch auf Übernahme externer Änderungen.

## Am Repository arbeiten (Projektinhaber und KI-Agenten)

Maßgeblich sind das [Agent-Rollenprofil](AGENTS.md) und das [Agent-Handbuch](docs/AGENT-HANDBUCH.md). Der Arbeitszyklus in Kurzform:

1. Stand auf GitHub prüfen: `main`, offene PRs, Versionsziel in [ROADMAP.md](ROADMAP.md).
2. Thematischen Branch erstellen (`feature/…`, `fix/…`, `assets/…`); nie direkt auf `main` arbeiten.
3. Umsetzen und Pflicht-Tests lokal grün bringen:

```bash
node tests/game.test.cjs
TEST_MOBILE=1 node tests/game.test.cjs
python3 tests/assets.test.py
```

4. Pull Request nach Vorlage öffnen; Merge erst nach grüner Pflicht-CI (`test.yml`, `codeql.yml`).
5. Nach dem Merge die veröffentlichte HTTPS-Version verifizieren; ein Merge beweist keine Veröffentlichung.

CI-Kern-Set: `test.yml` (Pflicht-PR-CI), `codeql.yml` (Security), `pages.yml` (Live-Publish nach gh-pages), `td2-release.yml` (Release aus Notes). Änderungen werden in [CHANGELOG.md](CHANGELOG.md) festgehalten; der tatsächliche Prüfstand steht in [RELEASE-STATUS.md](RELEASE-STATUS.md).

## Spiel lokal ansehen (optional)

```bash
git clone https://github.com/imbaaalanced-dot/a.git
cd a
python3 -m http.server 8777 --directory dist
```

Danach `http://localhost:8777/` aufrufen. Ein bestandener lokaler oder CI-Test ist **keine** bestätigte Abnahme auf einem realen Android-Gerät.
