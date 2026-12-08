# Release v0.93 — Türme und Gameplay-Balance

Freigegeben am 08.12.2026 (formale Freigabe durch den Projektinhaber, delegiert an den autonomen Arbeitszyklus gemäß AGENTS.md Abschnitt 4a). Voraussetzung v0.92: erfüllt ([docs/RELEASE_v0.92.md](RELEASE_v0.92.md)).

## Umfang

- Fünf aktive Türme (Bogen, Kanone, Magie/Frost, Riftlanze, Kaserne) mit je fünf Ausbaustufen (25 Stufen) über den echten Bau- und Aufwertungspfad messbar: `tools/audit-tower-progression.cjs` erhebt Schaden, Reichweite, Intervall, DPS, Stufenkosten, Statpfade, Milizstufen, Frost-Kombo und Audistufen; `tests/tower-progression.test.cjs` sichert die Verträge in der PR-CI.
- Turm-Sounds mit je fünf Wiedergabestufen (Bogen/Magie/Riftlanze steigend, Kanone/Kaserne fallend).
- Balance-Anhebung Magieturm: `lateDamage.mage` 1,58/1,72 → 1,70/1,92. Stufe IV liefert +20,2 % DPS für 55 Essenz (vorher +11,7 %), Stufe V +18,9 % für 80 (vorher +14,6 %); Magie bleibt als Ausgleich für die stärkste Verlangsamung (0,58 → 0,38) unterhalb des Bogens.
- Klarstellung Reichweitenpfad: Der Kaufbestätigungs-Toast benennt „REICHWEITE · NUR ZIELFLÄCHE · STUFE n“ – der Pfad vergrößert nur die Zielfläche und erhöht keinen Schaden.
- Cache-Schlüssel `v093-mage-tiers-20261208` für `game.js`.

## Technischer Rahmen

- Vollständig in `main` integriert: Messung/Verträge (PR #554, `b9b8c98`), Balance und Toast (PR #562, `fff0ef7`).
- Frost-Kombo exakt ×1,25, nur auf bereits verlangsamte Ziele, an den Magieturm gebunden.
- Messung und Entscheidungen: [docs/qa/tower-progression-v093-20261208.md](qa/tower-progression-v093-20261208.md).

## Prüfung

Stand 08.12.2026, `main` = `fff0ef7`:

- `node tools/audit-tower-progression.cjs`: alle 25 Stufen monoton; Magie IV 28,9 Schaden / 49,57 DPS, V 32,64 / 58,93 DPS, 25,0 DPS je 100 Essenz.
- `node tools/verify-campaign-balance.cjs`: 48 Szenarien, 40 Abschlüsse, alle acht Kapitel erreichen Welle 20, 0 Fehler – identisch zum Vorher-Stand.
- `node tests/heven-active-balance.test.cjs`: 16/16 `levelcomplete`.
- `node tests/game.test.cjs` (+ `TEST_MOBILE=1`), `tests/touch-build.test.cjs`, `tests/cache-busting.test.cjs`, `tests/static-404-gate.test.py`: bestanden.
- PR-CI auf #562: 19/19 Checks bestanden (inkl. Five-tower build shop, barracks-browser, Browser startup, Mobile baseline; nur die manuelle Vollsuite übersprungen).
- Veröffentlichter Build verifiziert: `gh-pages` = `dd9a2cd` (Publish von `fff0ef7`), Cache-Schlüssel `v093-mage-tiers-20261208`, `lateDamage.mage = [1.70, 1.92]`, Reichweiten-Toast vorhanden; Live-Seite lädt und rendert (Prüfung 08.12.2026).
- Aussagegrenze: Simulationen ersetzen keine menschliche Balance-Absichtserklärung; die Werte liegen bewusst im dokumentierten Wettbewerbsband.

## Ergebnis

**GO (08.12.2026).** Alle v0.93-Abnahmekriterien sind erfüllt; keine offenen P0/P1-Releaseblocker. Versionskennung des Builds: `v0.93` (`meta[name="application-version"]`); die Live-Darstellung der Kennung wird nach dem Publish dieses Releases separat verifiziert und in RELEASE-STATUS.md nachgewiesen.
