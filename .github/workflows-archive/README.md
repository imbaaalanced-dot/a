# Archivierte Workflows

Dateien hier werden von GitHub **nicht ausgeführt** (nur `.github/workflows/*.yml` gilt als aktiv).

Archiviert am 09.12.2026: 35 Einmal-Preview-/Handoff-Workflows, deren einziger Trigger `push` auf
nicht mehr existierende Feature-Branches war (Stand der Remote-Branches siehe `git ls-remote --heads origin`).
Aktiv bleiben alle Workflows mit `pull_request`-Trigger (PR-CI inkl. `test.yml`), `push` auf `main`
(`pages.yml`, `td2-release.yml`), `schedule` (`codeql.yml`) sowie manuelle `workflow_dispatch`-Workflows
(`td2-beta-ci.yml`, `td2-v5-preflight.yml`, `ansturm-integration.yml`, `fal-style2-test.yml`, `fal-assets.yml`).

Wieder aktivieren: Datei zurück nach `.github/workflows/` verschieben (`git mv`).
