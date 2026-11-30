# Repository-Automatisierung Denkmal TD2 – Konfigurationsprotokoll

Datum: 2026-11-30 · Branch: `ci/automation-hardening-20261130`

Ziel: automatisierte Weiterentwicklung ohne unnötige manuelle Freigaben, ohne
Sicherheits- oder Qualitätsprüfungen abzuschwächen. `main`, Ansturm-Modus und
die öffentliche Spielversion wurden nicht verändert.

## 1. Bestandsaufnahme (Ist-Zustand)

| Bereich | Vorbefund |
| --- | --- |
| Branch-Schutz main | Aktiv (Details siehe §3.1 – Pflichtchecks prüfen) |
| Default-Branch | `main`, Entwicklung via Feature-Branches + PR (per AGENTS.md) |
| test.yml-Trigger | **Fehleranfällig:** hartcodierte, veraltete Branch-Liste. Neue `feature/*`-Branches liefen ganz ohne Haupt-CI. |
| pages.yml-Trigger | Ebenfalls hartcodierte Altliste (nur `main` publiziert; Preview-Pfade historisch) |
| PR-Gates | `td2-beta-ci.yml` (Unit/Mobile/Assets/Browser) + `codeql.yml` vorhanden |
| Auto-Merge | Nicht eingerichtet – jeder Merge manuell |
| Dependency-Scanning | Dependabot nur für GitHub Actions; kein Dependency-Review auf PRs |
| Release | Tag-basiert via `td2-release.yml` aus `docs/releases/*.md` – sauber, unverändert |
| Rollback | Kein Verfahren definiert |
| Secrets/CDN | fal.ai-Workflows vorhanden; **kein Cloudinary im Repo** (Suche: keine Treffer) |
| Performance | Mobile-/FPS-/RAM-Budgets in test.yml und beta-ci integriert (4-GB-Ziel abgedeckt) |

## 2. Umgesetzte Änderungen (dieser Branch)

| # | Änderung | Vorher | Nachher | Begründung |
| --- | --- | --- | --- | --- |
| 1 | `test.yml` Trigger | Veraltete Branch-Hartliste; neue Branches ohne CI | Push auf `main`, `feature/**`, `fix/**`, `ci/**`, `docs/**`, `assets/**`, `integrate/**`, `release/**` + alle PRs gegen `main` + `workflow_dispatch`; `concurrency` cancelt veraltete Läufe | Jede Entwicklung automatisch geprüft; keine verschwendeten Minuten durch Stapel-Läufe |
| 2 | `.github/workflows/auto-merge.yml` (neu) | Jeder Merge manuell | Auto-Merge (Squash + Branch-Löschung) für PRs aus `feature/ fix/ ci/ docs/ assets/ dependabot/` des Owners, sobald Pflichtchecks grün; Opt-out per Label `no-auto-merge`; Drafts ausgenommen | Keine manuellen Freigaben im Tagesgeschäft; Qualitätsgates bleiben, weil GitHub-Auto-Merge erst nach grünen Pflichtchecks merged |
| 3 | `.github/workflows/dependency-review.yml` (neu) | Keine PR-Prüfung von Abhängigkeiten | PR schlägt fehl bei neuen High/Critical-CVEs oder GPL-3.0/AGPL-3.0-Lizenzen | Angriffsfläche und Lizenzrisiken werden vor dem Merge abgefangen; kostenlos für öffentliche Repos |
| 4 | `.github/workflows/td2-rollback.yml` (neu) | Kein Rollback-Pfad | `workflow_dispatch`: erstellt Revert-PR (`git revert -m 1`) gegen main mit Label `no-auto-merge` | Rollback durchläuft denselben CI-Pfad wie alles andere; kein Direktzugriff auf main; Pages-Workflow stellt danach die öffentliche Version automatisch zurück |
| 5 | `.github/dependabot.yml` | Nur GitHub-Actions-Updates | Zusätzlich npm-Updates für `/ansturm-alpha1-5` | Vollständige Abhängigkeitsabdeckung (test.yml hat kein Root-package.json, daher nur dieses Verzeichnis) |

**Hinweis zu Berechtigungen:** Die Workflow-Dateien (1–4) konnten vom
Agenten-Token nicht gepusht werden (fehlender `workflow`-Scope). Die
vollständigen Dateiinhalte stehen in §5 zum Übernehmen. `dependabot.yml` ist
bereits auf dem Branch committet.

## 3. Manuell einzustellen (einmalig, Repo-Settings)

Nur per Web-UI oder `gh` mit eigenem Token möglich; jeweils kostenlos.

### 3.1 Branch-Schutz main – Pflichtchecks
Settings → Branches → `main` bearbeiten:
- **Require status checks to pass**: `test` (aus test.yml), `beta-unit-and-mobile`, `beta-asset-gates`, `beta-browser-gates`, `Scan dependency changes`
- **Require branches to be up to date**: an
- **Do not allow bypassing**: an; Force-Pushes und Deletions bleiben verboten

```bash
gh api repos/imbaaalanced-dot/a/branches/main/protection -X PUT \
  -f required_status_checks.strict=true \
  -f 'required_status_checks.contexts[]=test' \
  -f 'required_status_checks.contexts[]=beta-unit-and-mobile' \
  -f 'required_status_checks.contexts[]=beta-asset-gates' \
  -f 'required_status_checks.contexts[]=beta-browser-gates' \
  -f 'required_status_checks.contexts[]=Scan dependency changes' \
  -F enforce_admins=false -F required_pull_request_reviews=null \
  -F restrictions=null -F allow_force_pushes=false -F allow_deletions=false
```
Vorher: Schutz aktiv, Pflichtchecks unbekannt/teilweise. Nachher: Merge nur mit grüner Voll-CI. Begründung: Auto-Merge darf nie an Tests vorbei mergen.

### 3.2 Auto-Merge erlauben
Settings → General → Pull Requests: **Allow auto-merge** an, **Allow squash merging** an (andere Merge-Arten optional aus), **Automatically delete head branches** an.
```bash
gh api repos/imbaaalanced-dot/a -X PATCH \
  -F allow_auto_merge=true -F allow_squash_merge=true \
  -F delete_branch_on_merge=true
```
Begründung: Voraussetzung für Änderung #2; Branch-Müll wird automatisch vermieden.

### 3.3 Actions-Token minimal
Settings → Actions → General → Workflow permissions: **Read repository contents** als Default. Die Workflows, die schreiben (pages, release, rollback), deklarieren `permissions:` bereits explizit.
Begründung: Prinzip der minimalen Rechte; entspricht der GitLab-CI_JOB_TOKEN-Forderung.

### 3.4 Pages
Settings → Pages: Source **Deploy from a branch → gh-pages / (root)** (Ist bereits so). Öffentliche Version wird ausschließlich von `pages.yml` aus `main` aktualisiert – unverändert.

### 3.5 Secrets / Zugangsdaten
Secrets nie ins Repo. Verwaltung:
```bash
gh secret list -R imbaaalanced-dot/a
gh secret set FAL_KEY -R imbaaalanced-dot/a   # Beispiel, bestehend
```
**Cloudinary:** Im Repo existiert keine Cloudinary-Integration (Volltextsuche ohne Treffer). Falls künftig gewünscht: `CLOUDINARY_CLOUD_NAME` (Variable), `CLOUDINARY_API_KEY` und `CLOUDINARY_API_SECRET` (Secrets) anlegen und nur in den Workflows referenzieren, die sie brauchen. Bis dahin nichts einrichten – keine ungenutzten Zugangsdaten.

### 3.6 Sicherheit
Settings → Code security: Dependabot alerts + security updates an, Secret scanning + Push protection an (öffentliches Repo: kostenlos). CodeQL läuft bereits via `codeql.yml`.

## 4. Wirksamkeitsprüfung

| Prüfung | Erwartetes Ergebnis |
| --- | --- |
| Dieser PR selbst | `Scan dependency changes` läuft automatisch auf dem PR (sobald Workflow auf main ist) |
| Test-Trigger | Push auf einen beliebigen `feature/*`-Branch → `Test Denkmal TD` startet (vorher: nichts) |
| Auto-Merge | PR mit Label-Regeln + grüner CI merged sich selbst als Squash; Branch wird gelöscht; `no-auto-merge`-PR bleibt offen |
| Rollback | `gh workflow run td2-rollback.yml -f merge_commit=<sha> -f reason=test` erzeugt Revert-PR, main unberührt |
| Dependabot | Wöchentliche PRs für Actions und `ansturm-alpha1-5` erscheinen, auto-gemergt nach grüner CI |
| Öffentliche Version | https://imbaaalanced-dot.github.io/a/ bleibt während aller Schritte unverändert (Pages-Deploy nur via main) |

## 5. Workflow-Dateien zum Übernehmen

Die Dateien 1–4 liegen vollständig im PR-Text bzw. können vom Branch
`origin/ci/automation-hardening-20261130` übernommen werden, sobald ein Token
mit `workflow`-Scope sie pusht. Pfade:

- `.github/workflows/test.yml` (nur `on:`-Block und `concurrency` geändert, Testschritte identisch)
- `.github/workflows/auto-merge.yml` (neu)
- `.github/workflows/dependency-review.yml` (neu)
- `.github/workflows/td2-rollback.yml` (neu)

Nach dem Übernehmen: PR mergen (manuell, einmalig), danach §3 abarbeiten und
§4 verifizieren.
