/* Denkmal TD2 i18n: English is the default language (CrazyGames requirement).
   German remains selectable via the EN/DE toggle; the choice is stored locally.
   Translation happens at display time only (DOM text, attributes, canvas text).
   Gameplay, balancing, saves and assets are untouched. */
(function () {
  'use strict';
  var KEY = 'td2-language';
  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  var lang = stored === 'de' ? 'de' : 'en';
  var choice = document.getElementById('languageChoice');
  // Keep the two original flags available after dismissing the first-run dialog.
  if (choice) window.TD2_LANGUAGE_FLAGS = Object.fromEntries(
    Array.from(choice.querySelectorAll('button'), button => [button.lang, button.querySelector('svg')?.outerHTML])
  );
  var skipChoice = stored==='en'||stored==='de'|| (function(){ try { return new URLSearchParams(location.search).has('skipLanguageChoice'); } catch(e){ return false; } })();
  if (choice && !skipChoice) {
    choice.addEventListener('cancel', function (event) { event.preventDefault(); });
    function blockShortcuts(event) { event.stopPropagation(); }
    window.addEventListener('keydown', blockShortcuts, true);
    choice.querySelectorAll('button').forEach(function (button) {
      button.autofocus = button.lang === lang;
      button.addEventListener('click', function () {
        try { localStorage.setItem(KEY, button.lang); } catch (e) {}
        window.removeEventListener('keydown', blockShortcuts, true);
        choice.close();
        choice.remove();
        activate(button.lang);
      });
    });
    choice.showModal();
  } else {
    if (choice) choice.remove();
    activate(lang);
  }

  function activate(selected) {
    lang = selected;
    window.TD2_LANGUAGE = lang;
    document.documentElement.lang = lang;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', addToggle);
    } else { addToggle(); }
    if (lang === 'en') enableEnglish();
  }

  function addToggle() {
    if (!document.body || document.getElementById('td2LangToggle')) return;
    var b = document.createElement('button');
    b.id = 'td2LangToggle';
    b.type = 'button';
    b.textContent = lang === 'en' ? 'EN | DE' : 'DE | EN';
    b.title = lang === 'en' ? 'Sprache: Deutsch' : 'Language: English';
    b.setAttribute('aria-label', b.title);
    b.className = 'icon-btn';
    b.addEventListener('click', function () {
      try { localStorage.setItem(KEY, lang === 'en' ? 'de' : 'en'); } catch (e) {}
      location.reload();
    });
    document.getElementById('optionsMenu').appendChild(b);
  }
  function enableEnglish() {

  var EXACT = {
    "Je Welle das langsamste Messfenster ab 2 s. E und FX sind Spitzenwerte in diesem Fenster.": "The slowest measurement window of at least 2 seconds per wave. E and FX show peak values in that window.",
    "Marcels Seelenruf schießt einen blauen Fernzauber auf einen Gegner und trifft dessen Umgebung. Kim behält ihren Schutzruf in der Nähe. Aktiviere ihn mit F oder per Touch. Mit der Leertaste oder der Ausweich-Taste entgehst du Angriffen.": "Marcel’s Soul Call fires a blue spell that hits an enemy and the area around it. Kim’s protective call affects nearby targets. Press F or tap to activate. Press Space or tap Dodge to avoid attacks.",
    "Für besiegte Gegner erhält dein Held Erfahrung. Beim Stufenaufstieg wählst du nach der Welle ein Vermächtnis für diesen Lauf. Beute bleibt auch nach Niederlagen erhalten. Öffne deinen Rucksack mit I oder über MENÜ → BEUTE. Ausrüstung wechselst du im Hauptmenü.": "Your hero gains experience by defeating enemies. When you level up, choose a legacy after the wave for this run. You keep loot even in defeat. Open your backpack with I or via MENU → LOOT. Change gear in the main menu.",
    "NICHT GENUG ESSENZ": "NOT ENOUGH ESSENCE",
    "TURM AUF STUFE": "TOWER AT LEVEL",
    "DEIN HELD IST GEFALLEN": "YOUR HERO HAS FALLEN",
    "Bauplatz antippen": "Tap a build pad",
    "Tippe auf einen freien Bauplatz oder klicke ihn an. Dein Held läuft selbst dorthin. Mit WASD, dem Steuerstick oder einem neuen Klick brichst du den Weg ab.": "Tap or click a free build pad. Your hero walks there on his own. WASD, the joystick or a new click cancels the walk.",
    "Turm bauen": "Build a tower",
    "Wähle einen Turm in der Auswahl. Rolle, Zieltyp, Kosten, Schaden, Tempo und Reichweite stehen dabei; der Ring auf der Karte zeigt die Reichweite. Tippe auf einen fertigen Turm, um ihn aufzuwerten, sein Ziel zu ändern oder ihn zu verkaufen.": "Choose a tower from the selection. Role, target type, cost, damage, speed and range are listed; the ring on the map shows the range. Tap a finished tower to upgrade it, change its target or sell it.",
    "Wähle einen Turm in der Leiste. Rolle, Zieltyp, Kosten, Schaden, Tempo und Reichweite stehen dabei; der Ring auf der Karte zeigt die Reichweite. Baue mit E auf einem markierten Bauplatz oder klicke den Bauplatz an.": "Choose a tower in the bar. Role, target type, cost, damage, speed and range are listed; the ring on the map shows the range. Build with E on a marked pad or click the pad.",
    "Welle starten": "Start the wave",
    "In Kapitel 1 startet keine Welle von allein. Baue in Ruhe deine Verteidigung und starte die Welle erst mit WELLE STARTEN. Bewegen: WASD oder Steuerstick. Ausweichen: Leertaste. Seelenruf: F.": "In chapter 1 no wave starts on its own. Build your defence in peace and start the wave with START WAVE. Move: WASD or joystick. Dodge: Space. Soul Call: F.",
    "HELD LÄUFT ZUM BAUPLATZ": "HERO WALKS TO THE BUILD PAD",
    "HELD LÄUFT ZUM TURM": "HERO WALKS TO THE TOWER",
    "Präzise Einzelschüsse gegen einzelne Ziele.": "Precise single shots against single targets.",
    "Flächenschaden gegen Gruppen.": "Area damage against groups.",
    "Verlangsamt getroffene Gegner.": "Slows enemies it hits.",
    "Kettenblitz springt auf weitere Gegner über.": "Chain lightning jumps to more enemies.",
    "Rekrutiert Miliz, die den Weg verteidigt.": "Recruits militia that defend the path.",
    "Hält ein Bodenziel kurz an.": "Briefly stops a ground target.",
    "Blitz springt auf weitere Ziele über.": "Lightning jumps to more targets.",
    "Vergiftet Bodenziele im Umkreis.": "Poisons ground targets nearby.",
    "Verteidigt das Denkmal.": "Defends the monument.",
    "Miliz statt Direktangriff": "Militia instead of a direct attack",
    "BODEN + LUFT": "GROUND + AIR",
    "BODEN": "GROUND",
    "Ziel:": "Target:",
    "Kosten": "Cost",
    "Schaden": "Damage",
    "Reichweite": "Range",
    "Welle überstanden": "wave survived",
    "BAUPHASE": "BUILD PHASE",
    "BEREIT": "READY",
    "Aufstieg nach der Welle": "Level up after the wave",
    "DIE LETZTE WACHT": "THE LAST WATCH",
    "DIE LETZTE WACHT AM TURM": "THE LAST WATCH AT THE TOWER",
    "WACHT AM HARKORTTURM": "WATCH AT HARKORTTURM",
    "Vier Tore. Eine Wacht.": "Four gates. One watch.",
    "WELLE 4 · DIE TORE ERWACHEN": "WAVE 4 · THE GATES AWAKEN",
    "WELLE 8 · DER WEG ZUM LABYRINTH": "WAVE 8 · THE ROAD TO THE LABYRINTH",
    "WELLE 20 · DIE LETZTE WACHT": "WAVE 20 · THE LAST WATCH",
    ". Deine Beute und angelegte Ausrüstung verwaltest du ausschließlich im BEUTE-Menü des Hauptmenüs.": ". Manage loot and equipped gear in the main menu under LOOT.",
    "Setze deine Wacht fort, um diese Erinnerung zu finden.": "Continue your watch to find this memory.",
    "WACHT UEBER DEM SYBERG": "WATCH OVER SYBERG",
    "Vier Kapitel pro Seite · Mit Pfeilen oder seitlich wischen": "Four chapters per page · Use the arrows or swipe sideways",
    "Zum Verbessern oder Recyceln bei beiden Helden ablegen.": "Unequip from both heroes to upgrade or recycle.",
    "Export überschreitet die Importgrenze von 15 MB. Vor erneutem Import Sammlung verkleinern.": "Export exceeds the 15 MB import limit. Reduce your collection before importing again.",
    "Jede Änderung ist eine garantierte Verbesserung: kein Wert wird schlechter, keine Kraft geht verloren.": "Every change is a guaranteed upgrade. No stat decreases and no power is lost.",
    "Import abgelehnt: beschädigte Datei oder falsches Spielstandformat.": "Import rejected. Damaged file or invalid save format.",
    "Kapitelimport abgelehnt: beschädigte Datei oder falsches Kapitelformat.": "Chapter import rejected. Damaged file or invalid chapter format.",
    "Favorisiert oder bei einem Helden angelegt": "Marked as a favourite or equipped by a hero",
    "Nicht genug Schmiedessenz": "Not enough forge essence",
    "Karte wird vorbereitet …": "Preparing map …",
    "WACHT AN DER REICHSHOFSTRASSE": "WATCH ON REICHSHOFSTRASSE",
    "LUFTANGRIFF AUS DEM NORDEN": "AIR ATTACK FROM THE NORTH",
    "WACHT AM DENKMAL VON HEVEN": "WATCH AT THE HEVEN MEMORIAL",
    "BODENANGRIFF: WEST- UND OSTWEG · LUFT AB WELLE 30": "GROUND ATTACK: WEST AND EAST PATHS · AIR FROM WAVE 30",
    "DENKMAL-BOSS": "MONUMENT BOSS",
    "KIRCHENDER WACHT": "KIRCHENDE WATCH",
    "BOSSWELLE": "BOSS WAVE",
    "EINER WELLE": "ONE WAVE",
    "Wellen & Spieltempo": "Waves & game speed",
    "VIER WELLEN GESCHAFFT": "FOUR WAVES COMPLETE",
    "BOSSBEUTE GESICHERT": "BOSS LOOT SECURED",
    "BEUTE GESICHERT": "LOOT SECURED",
    "MAXIMALE AUSBAUSTUFE": "MAXIMUM UPGRADE LEVEL",
    "ENDLOS-REKORD": "ENDLESS RECORD",
    "WACHT PAUSIERT": "WATCH PAUSED",
    "DREI KAMPFPHASEN": "THREE COMBAT PHASES",
    "REKORD": "RECORD",
    "TESTBEUTE": "TEST LOOT",

    "DENKMAL TD2 · KAMPAGNE": "DENKMAL TD2 · CAMPAIGN",
    "Deine Reise": "Your journey",
    "∞ Endlos": "∞ Endless",
    "DAS RUHRGEBIET": "THE RUHR REGION",
    "Geplant": "Planned",
    "Auftakt": "Prologue",
    "Erneut spielen": "Replay",
    "Starten ›": "Start ›",
    "Spielen ›": "Play ›",
    "Nach": "After",
    "Testlauf": "Trial run",
    "✓ Erneut spielen": "✓ Replay",
    "Starten": "Start",
    "Gesperrt.": "Locked.",
    "EINFRIEREN": "FREEZE",
    "KETTENBLITZ": "CHAIN LIGHTNING",
    "GIFTWOLKE": "POISON CLOUD",
    "KONTROLLE": "CONTROL",
    "KETTE": "CHAIN",
    "RÜCKFLUG": "RETURN",
    "VERTEIDIGUNG": "DEFENCE",
    "BUMERANGTURM": "BOOMERANG TOWER",
    "BOGENTURM": "ARCHER TOWER",
    "KANONENTURM": "CANNON TOWER",
    "BALLISTATURM": "BALLISTA TOWER",
    "MAGIETURM": "MAGIC TOWER",
    "RIFTLANZE": "RIFT LANCE",
    "ERSTE GLUT": "FIRST EMBERS",
    "HETZJAGD": "THE HUNT",
    "BRECHERSTURM": "BRUTE RUSH",
    "PFEILREGEN": "RAIN OF ARROWS",
    "SCHILDWALL": "SHIELD WALL",
    "RISSSTURM": "RIFT STORM",
    "MINI-BOSS · PANZERWACHE": "MINI-BOSS · ARMOURED GUARD",
    "MINI-BOSS · BLUTSTURM": "MINI-BOSS · BLOODSTORM",
    "PORTALREISE · ABSCHNITT": "PORTAL JOURNEY · SECTION",
    "· ANGRIFF": "· ATTACK",
    "ZWEI FRONTEN": "TWO FRONTS",
    "SCHATTEN DES KIRCHHOFS": "CHURCHYARD SHADOWS",
    "NEBEL AM KIRCHWEG": "MIST ON THE CHURCH PATH",
    "DIE LETZTE GLOCKE": "THE LAST BELL",
    "DIE WURZELN ERWACHEN": "THE ROOTS AWAKEN",
    "DER ENTWURZELTE": "THE UPROOTED",
    "ERSTER": "FIRST",
    "STURMGEIST": "STORM SPIRIT",
    "STEINPANZER": "STONE GUARD",
    "NEBELRUFER": "MIST CALLER",
    "GEIST": "WRAITH",
    "BRECHER": "BRUTE",
    "SAPPEUR": "SAPPER",
    "WELLEN": "WAVES",
    "DAS TOR DER ASCHE": "THE ASH GATE",
    "DIE SCHLUCHT DER RISSEN": "THE RIFT GORGE",
    "DIE VERGLASTE KRONE": "THE GLASS CROWN",
    "Federtritt": "Feather Step",
    "DEV · FREI": "DEV · UNLOCKED",
    "ABGESCHLOSSEN": "COMPLETED",
    "TESTVORSCHAU": "TEST PREVIEW",
    "Ruhrgebiet ·": "Ruhr region ·",
    "· Rucksack:": "· Backpack:",
    "· Gift": "· Poison",
    "Bewegen & angreifen": "Move & attack",
    "Seelenruf & Ausweichen": "Soul Call & dodge",
    "LOS GEHT’S": "LET’S GO",
    "Kein fortsetzbarer Portalstand": "No portal run to resume",
    "Portalstand unlesbar · bestehende Daten bleiben erhalten": "Cannot read portal save · Existing data preserved",
    "Portal oben ist offen · gehe hindurch": "The portal at the top is open · Step through",
    "ABSCHNITT GESICHERT": "SECTION SECURED",
    "SPEICHERN ERNEUT VERSUCHEN": "RETRY SAVE",
    "PORTALREISE GESCHAFFT": "PORTAL JOURNEY COMPLETE",
    "3 Abschnitte · Boss besiegt · Beute gesichert": "3 sections · Boss defeated · Loot secured",
    "· PORTAL-REKORD: ABSCHNITT": "· PORTAL RECORD: SECTION",
    "PORTAL · NOCH VERSIEGELT": "PORTAL · STILL SEALED",
    "Laden fehlgeschlagen · bitte erneut versuchen": "Loading failed · Please try again",
    "Denkmalgrafik wird geladen …": "Loading monument …",
    "Die Demo speichert keinen Fortschritt. Dein Kampagnenspielstand bleibt erhalten.": "The demo does not save progress. Your campaign save is safe.",
    "Nachschub": "Supplies",
    "PIXELPUNK-DEMO GESCHAFFT": "PIXELPUNK DEMO COMPLETE",
    "DEMO NEU STARTEN": "RESTART DEMO",
    "BURG BLANKENSTEIN IST SICHER": "BLANKENSTEIN CASTLE IS SAFE",
    "Der Schatten im Tor ist besiegt · 20 Wellen überstanden.": "The Shadow in the Gate is defeated · 20 waves survived.",
    "ERNEUT SPIELEN": "PLAY AGAIN",
    "BURG BLANKENSTEIN": "BLANKENSTEIN CASTLE",
    "DER SCHATTEN IM TOR": "THE SHADOW IN THE GATE",
    "WESTWEG/FREIHEIT/OSTWEG · LUFT AUS DEM NORDEN": "WEST PATH / FREIHEIT / EAST PATH · AIR ATTACKS FROM THE NORTH",
    "TESTKAPITEL · DEV": "TEST CHAPTER · DEV",
    "DIE ERSTEN SCHATTEN": "THE FIRST SHADOWS",
    "ZUGANG FREIHEIT": "FREIHEIT APPROACH",
    "LÄUFER AUS DEM WESTEN": "RUNNERS FROM THE WEST",
    "OSTWEG GEHT AUF": "THE EAST PATH OPENS",
    "DER ERSTE BRECHER": "THE FIRST BRUTE",
    "GEISTERFLUT": "TIDE OF WRAITHS",
    "SAPPEURE IM WESTEN": "SAPPERS IN THE WEST",
    "WÄCHTER DER RUINE": "GUARDIANS OF THE RUINS",
    "GARGOYLES ÜBER DEM TAL": "GARGOYLES OVER THE VALLEY",
    "TORWÄCHTER": "GATEKEEPER",
    "NEBELRUFER AM TOR": "MISTCALLERS AT THE GATE",
    "LUFTANGRIFF MIT WÄCHTERN": "AIR RAID WITH GUARDIANS",
    "SAPPEURE IN SCHAREN": "SAPPER SWARMS",
    "BRECHER UND WÄCHTER": "BRUTES AND GUARDIANS",
    "NEBEL UND FLÜGEL": "MIST AND WINGS",
    "LÄUFERMASSEN": "RUNNER HORDES",
    "BRECHER MIT SAPPEUREN": "BRUTES WITH SAPPERS",
    "NEBELRUFER-STURM": "MISTCALLER STORM",
    "DER ANSTURM": "THE ONSLAUGHT",
    "HARKORTTURM IST SICHER": "HARKORTTURM IS SAFE",
    "HEVEN IST SICHER": "HEVEN IS SAFE",
    "WESTHOFEN IST SICHER": "WESTHOFEN IS SAFE",
    "DIE GOETHESTRASSE IST SICHER": "GOETHESTRASSE IS SAFE",
    "HOHENSYBURG IST SICHER": "HOHENSYBURG IS SAFE",
    "KIRCHENDE IST OFFEN": "KIRCHENDE UNLOCKED",
    "DIE DORFKIRCHE IST OFFEN": "VILLAGE CHURCH UNLOCKED",
    "STARTEN": "START",
    "BOSSWELLE STARTEN": "START BOSS WAVE",
    "ENDLOS WEITERSPIELEN": "CONTINUE IN ENDLESS",
    "ZUR REISE": "BACK TO JOURNEY",
    "HARKORTTURM ENDLOS": "HARKORTTURM ENDLESS",
    "WESTHOFEN ENDLOS": "WESTHOFEN ENDLESS",
    "GOETHESTRASSE ENDLOS": "GOETHESTRASSE ENDLESS",
    "HOHENSYBURG ENDLOS": "HOHENSYBURG ENDLESS",
    "BELAGERER · PHASE": "BESIEGER · PHASE",
    "Seelenernte": "Soul Harvest",
    "Lebensfunke": "Spark of Life",
    "NUR IN DIESER SITZUNG": "THIS SESSION ONLY",
    "FUND AUSSTEHEND · EXPORT ODER INVENTAR PRÜFEN": "LOOT PENDING · CHECK EXPORT OR INVENTORY",
    "TURM": "TOWER",
    "TOR FREIHALTEN": "KEEP THE GATE CLEAR",
    "ZU NAH AM WELTRAND": "TOO CLOSE TO THE MAP EDGE",
    "NEBEN DEM WEG BAUEN": "BUILD BESIDE THE PATH",
    "ZU NAH AM MONUMENT": "TOO CLOSE TO THE MONUMENT",
    "BAUPLATZ BELEGT": "SITE OCCUPIED",
    "NOCH": "REMAINING",
    "TURMLIMIT ERREICHT": "TOWER LIMIT REACHED",
    "ERRICHTET": "BUILT",
    "TURM NICHT MEHR VORHANDEN": "TOWER NO LONGER EXISTS",
    "PFAD AUSGEREIZT": "PATH MAXED OUT",
    "TEMPO": "SPEED",
    "TURM VERKAUFT · +": "TOWER SOLD · +",
    "BAUEN ·": "BUILD ·",
    "AUFBAU ·": "SETUP ·",
    "TEMPO ·": "SPEED ·",
    "ZIEL ·": "TARGET ·",
    "VERKAUFEN · +": "SELL · +",
    "KAMPAGNENPILOT GESCHAFFT": "CAMPAIGN PILOT COMPLETE",
    "Eiserner Eid": "Iron Oath",
    "Runenmeister": "Rune Master",
    "Kraft des Stabes": "Staff Power",
    "Steinmetzsegen": "Mason’s Blessing",
    "Stellt 140 Lebenspunkte des Denkmals wieder her.": "Restores 140 monument health.",
    "Festungsplan": "Fortress Plan",
    "Marschtritt": "Marching Step",
    "+15 % Bewegungstempo.": "+15% movement speed.",
    "Weitblick": "Foresight",
    "Mauerkrone": "Battlements",
    "DAS DENKMAL IST GEFALLEN": "THE MONUMENT HAS FALLEN",
    "(NEU)": "(NEW)",
    "DER ENTWURZELTE · PHASE": "THE UPROOTED · PHASE",
    "LADEANGRIFF UNTERBROCHEN": "CHARGE INTERRUPTED",
    "FEIND": "ENEMY",
    "↑ PORTAL OBEN · GEHE HINDURCH": "↑ STEP THROUGH THE PORTAL AT THE TOP",
    "TEMPO:": "SPEED:",
    "VORSCHAU ·": "PREVIEW ·",
    "BAUPAUSE ·": "BUILD BREAK ·",
    "GOETHESTRASSE · DREI WEGE · LUFTANGRIFFE": "GOETHESTRASSE · THREE PATHS · AIR ATTACKS",
    "BEREIT IN": "READY IN",
    "TURMLIMIT": "TOWER LIMIT",
    "AUFWERTEN ·": "UPGRADE ·",
    "ZIEL": "TARGET",
    "KAMPAGNENPILOT": "CAMPAIGN PILOT",
    "PORTALREISE": "PORTAL JOURNEY",
    "· REKORD": "· RECORD",
    "VERTEIDIGE DEN SCHUTZPUNKT": "DEFEND THE STRONGHOLD",
    "BAUPHASE · BEREIT?": "BUILD PHASE · READY?",
    "FUSSWEG": "FOOTPATH",
    "DORFWEG LINKS": "LEFT VILLAGE PATH",
    "DORFWEG RECHTS": "RIGHT VILLAGE PATH",
    "KIRCHWEG": "CHURCH PATH",
    "TOR": "GATE",
    "EINGANG": "ENTRANCE",
    "NORDTOR": "NORTH GATE",
    "OSTTOR": "EAST GATE",
    "WESTTOR": "WEST GATE",
    "MAZE-EINGANG": "MAZE ENTRANCE",
    "LUFTZULAUF": "AIR ROUTE",
    "Spieltempo auf": "Switch game speed to",
    "Vollbild beenden": "Exit full screen",
    "Vollbild aktivieren": "Enter full screen",
    "SPARMODUS": "POWER SAVING",
    "HOCH": "HIGH",
    "WEIT": "WIDE",
    "AUS": "OFF",
    "Kim · Die Treffsichere": "Kim · The Sharpshooter",
    "Die Treffsichere": "The Sharpshooter",
    "PixelPunk-Demo starten": "Start PixelPunk demo",
    "Abendrot": "Afterglow",
    "Nachhall": "Echo",
    "Splitterstab": "Shard Staff",
    "Seherkapuze": "Seer’s Hood",
    "Baumeisterkapuze": "Builder’s Hood",
    "Steinwacht": "Stone Watch",
    "Rindenmantel": "Bark Cloak",
    "Runenhandschuhe": "Rune Gloves",
    "Rissfunke": "Rift Spark",
    "Wurzelstiefel": "Root Boots",
    "Erinnerungslicht": "Light of Memory",
    "Letzte Glocke": "Last Bell",
    "Laternenamulett": "Lantern Amulet",
    "Lebenslicht": "Light of Life",
    "Bollwerk": "Bulwark",
    "Siegel des Scharfblicks": "Seal of Keen Sight",
    "Hainwald": "Grove",
    "Lichterwache": "Light Watch",
    "Seelenecho": "Soul Echo",
    "Seelen rufen einander nach.": "Souls call out to one another.",
    "Glutpfad": "Ember Trail",
    "Steinwerk": "Stonework",
    "Splitterkreis": "Shard Circle",
    "Scharf bleibt scharf.": "Once sharp, always sharp.",
    "Keine weitere Werteverbesserung": "No further stat increases",
    "Runenstab": "Rune Staff",
    "Verdichtete Seelengeschosse. +25 % Angriffsschaden.": "Condensed soul bolts. +25% attack damage.",
    "Schutzrune": "Protection Rune",
    "Bewegungsrune": "Movement Rune",
    "Seelenlicht": "Soul Light",
    "Der Seelenruf heilt dich um 25 LP.": "Soul Call heals you for 25 HP.",
    "Die letzte Glocke": "The Last Bell",
    "Namenreliquie": "Reliquary of Names",
    "Kein Name geht verloren!": "No name will be lost!",
    "Ich halte noch durch.": "I can hold on.",
    "Das Labyrinth. Jeder unserer Schritte bleibt hier erhalten.": "The labyrinth. Every step we take is remembered here.",
    "Er kommt. Stell dich ihm.": "He’s coming. Face him.",
    "Jetzt entscheidet sich alles.": "It all comes down to this.",
    "DIE NAMEN SIND FREI": "THE NAMES ARE FREE",
    "Unbelegt": "Empty",
    "STIMME:": "VOICE:",
    "Schaden ·": "Damage ·",
    "Lebenspunkte:": "Health:",
    "· Schaden:": "· Damage:",
    "· Tempo:": "· Speed:",
    "Noch unter Asche verborgen": "Still hidden beneath the ashes",
    "SEELENRUF ·": "SOUL CALL ·",
    "Einleitung": "Introduction",
    "Ender Dorfkirche": "Ende Village Church",
    "Kampagnenansicht": "Campaign view",
    "Kampagnenkarte": "Campaign map",
    "Levelgalerie": "Level gallery",
    "Endlos": "Endless",
    "Levelseiten": "Level pages",
    "Vorherige Levelseite": "Previous level page",
    "Levelvorschau": "Level preview",
    "Von": "Of",
    "Spielen": "Play",
    "Zur Levelgalerie": "Back to level gallery",
    "Abgeschlossen · Jederzeit erneut spielbar": "Completed · Replay anytime",
    "Levelvorschau wird geladen …": "Loading level preview …",
    ", gesperrt": ", locked",
    "WALDRAND": "FOREST EDGE",
    "STRASSE WEST": "WEST ROAD",
    "STRASSE OST": "EAST ROAD",
    "KIRCHENSEITE": "CHURCH SIDE",
    "HOHENSYBURG · KAISER-WILHELM-DENKMAL": "HOHENSYBURG · KAISER WILHELM MONUMENT",
    "WALDWEG WEST": "WEST FOREST PATH",
    "PARKZUGANG OST": "EAST PARK ENTRANCE",
    "TERRASSENWEG": "TERRACE PATH",
    "PARKWEG WEST": "WEST PARK PATH",
    "GOETHESTRASSE NORD": "GOETHESTRASSE NORTH",
    "GOETHESTRASSE OST": "GOETHESTRASSE EAST",
    "REICHSHOFSTRASSE OST": "REICHSHOFSTRASSE EAST",
    "KRIEGERDENKMAL HEVEN · WITTEN": "HEVEN WAR MEMORIAL · WITTEN",
    "WALDRAND WEST": "WEST FOREST EDGE",
    "WALDRAND OST": "EAST FOREST EDGE",
    "WALDWEG OST": "EAST FOREST PATH",
    "DORFWEG OST": "EAST VILLAGE PATH",
    "DORFWEG WEST": "WEST VILLAGE PATH",
    "KIRCHHOF WEST": "WEST CHURCHYARD",
    "Gespeichert.": "Saved.",
    ", Favorit": ", favourite",
    ", angelegt": ", equipped",
    "ST.": "LV.",
    "Angelegt bei": "Equipped by",
    "DIE TREFFSICHERE": "THE SHARPSHOOTER",
    "SAMMLUNG:": "COLLECTION:",
    "· RUCKSACK:": "· BACKPACK:",
    "Nachhall hat Vorrang vor Abendrot.": "Echo takes priority over Afterglow.",
    "Letzte Glocke hat Vorrang vor Erinnerungslicht.": "Last Bell takes priority over Light of Memory.",
    "Teile": "pieces",
    "GARDEROBE VOLL ·": "WARDROBE FULL ·",
    "Funde fehlen in der Sammlung": "items missing from collection",
    "ANLEGEN": "EQUIP",
    "ZERLEGEN PRÜFEN ·": "REVIEW DISMANTLING ·",
    "GEGENSTÄNDE · +": "ITEMS · +",
    "GEGENSTÄNDE": "ITEMS",
    "GEGENSTANDSDETAILS": "ITEM DETAILS",
    "BESTÄTIGEN": "CONFIRM",
    "Auswahl geändert. Bitte erneut prüfen.": "Selection changed. Please check again.",
    "ABBRECHEN": "CANCEL",
    "GEGENSTAND VERGLEICHEN": "COMPARE ITEM",
    "Angelegt": "Equipped",
    "Auswahl": "Selection",
    "Freier Platz": "Free slot",
    "Schmiedestufe": "Forge level",
    "ANGELEGT": "EQUIPPED",
    "Werte im Vergleich": "Stat comparison",
    "Wert": "Stat",
    "ABLEGEN": "UNEQUIP",
    "★ FAVORIT ENTFERNEN": "★ REMOVE FAVOURITE",
    "☆ FAVORISIEREN": "☆ MARK AS FAVOURITE",
    "RECYCELN · +": "RECYCLE · +",
    "VERBESSERN ·": "UPGRADE ·",
    "Gezielt verbessern": "Choose upgrade",
    "Keine garantierte Verbesserung im Rucksack gefunden.": "No guaranteed upgrade found in your backpack.",
    "Leer": "Empty",
    "Datei ist zu groß.": "File too large.",
    "Waffe": "Weapon",
    "Amulett": "Amulet",
    "Stabschaden": "Staff damage",
    "Lebenspunkte": "Health",
    "Angriffstempo": "Attack speed",
    "Lauftempo": "Movement speed",
    "Schadensreduktion": "Damage reduction",
    "Kritische Treffer": "Critical hits",
    "Lebensraub": "Life steal",
    "Turmschaden": "Tower damage",
    "+8 % Lauftempo.": "+8% movement speed.",
    "+25 % Stabschaden gegen Schilde.": "+25% staff damage against shields.",
    "Hainkern": "Grove Core",
    "+25 % Stabschaden.": "+25% staff damage.",
    "Seelenruf heilt 25 LP.": "Soul Call heals 25 HP.",
    "+3 % Lebensraub durch Stabgeschosse.": "+3% life steal from staff bolts.",
    "+15 % Turmschaden.": "+15% tower damage.",
    "Steinmantel": "Stone Cloak",
    "Aschenstiefel": "Ash Boots",
    "Seelenamulett": "Soul Amulet",
    "Siegelring": "Signet Ring",
    "Spielstand aus Sicherung wiederhergestellt.": "Save restored from backup.",
    "anderen Tab": "another tab",
    "Gegenstand fehlt": "Item missing",
    "Kraft": "Strength",
    "Grundangriffsschaden": "Basic attack damage",
    "Ausdauer": "Stamina",
    "Schneller Schritt": "Quick Step",
    "Bewegungstempo": "Movement speed",
    "Erholung": "Recovery",
    "Turmreichweite": "Tower range",
    "Taktung": "Timing",
    "Engpass": "Choke Point",
    "Zielmarkierung": "Mark Target",
    "Gemeinsam": "Together",
    "Deckung": "Cover",
    "Weniger Heldenschaden in Turmreichweite": "Less damage taken within tower range",
    "Geladener Heldenangriff, alle 2 Sekunden": "Charged hero attack every 2 seconds",
    "Turmtempo nahe dem Helden": "Tower speed near the hero",
    "Startgrafiken werden geladen …": "Loading artwork …",
    "Startgrafiken geladen": "Artwork loaded",
    "Weitere Grafiken laden im Hintergrund": "Loading additional artwork in the background",
    "DIE STEINERNEN ERWACHEN": "THE STONE FIGURES AWAKEN",
    "LUFTANGRIFF VON DER STRASSE · BOGEN, EIS ODER RIFTLANZE BEREITHALTEN": "AIR ATTACK FROM THE ROAD · READY YOUR BOW, ICE OR RIFT LANCE",
    "NEBEL UEBER DEM SYBERG": "MIST OVER SYBERG",
    "SCHATTEN AN DER BRUESTUNG": "SHADOWS ON THE PARAPET",
    "FLUEGEL UEBER DEM HENGSTEYSEE": "WINGS OVER LAKE HENGSTEY",
    "LUFTANGRIFF VOM STEILHANG: BOGEN, EIS ODER RIFTLANZE": "AIR ATTACK FROM THE CLIFF: BOW, ICE OR RIFT LANCE",
    "DIE VIER PFEILER": "THE FOUR PILLARS",
    "STURM AUS DEM WALD": "STORM FROM THE FOREST",
    "LUFTANGRIFF AUS DEM NORDEN · BOGEN, MAGIE ODER RIFTLANZE BEREITHALTEN": "AIR ATTACK FROM THE NORTH · READY YOUR BOW, MAGIC OR RIFT LANCE",
    "Schwertmiliz": "Sword Militia",
    "Schildwache": "Shield Guard",
    "Denkmalgarde": "Monument Guard",
    "FROSTTURM": "FROST TOWER",
    "BLITZTURM": "LIGHTNING TOWER",
    "GIFTTURM": "POISON TOWER",
    "DIE VIER WEGE": "THE FOUR PATHS",
    "STURM VOM BERG": "STORM FROM THE MOUNTAIN",
    "INTRO STARTEN": "START INTRO",
    "Abgeschlossen": "Completed",
    "Spielbar": "Playable",
    "Noch gesperrt": "Still locked",
    "NICHT BAUBAR": "CANNOT BUILD HERE",
    "TURM VERWALTEN": "MANAGE TOWER",
    "NEBEL AN DER REICHSHOFSTRASSE": "MIST ON REICHSHOFSTRASSE",
    "STURM AUF DAS EHRENMAL": "ASSAULT ON THE MEMORIAL",
    "Geist": "Wraith",
    "Der Belagerer": "The Besieger",
    "Schauplätze": "Locations",
    "← Zur Karte": "← Back to map",
    "spielbar": "playable",
    "gesperrt": "locked",
    "verteidigt": "defended",
    "umschalten": "",
    "Ton umschalten": "Toggle sound",
    "Lautstaerke wechseln": "Change volume",
    "Kamera-Zoom wechseln": "Change camera zoom",
    "FPS-Anzeige umschalten": "Toggle FPS display",
    "Kompakter Kampfstatus": "Compact combat status",
    "DENKMAL": "MONUMENT",
    "Aktive Turmklassen": "Active tower classes",
    "Spielaktionen": "Game actions",
    "Ausweichen": "Dodge",
    "Turmauswahl schließen": "Close tower selection",
    "Touch-Steuerung: zum Bewegen ziehen": "Touch controls: drag to move",
    "Die beiden Denkmalwächter Marcel und Kim": "Marcel and Kim, the monument guardians",
    "Hauptmenü": "Main menu",
    "Spielmodi": "Game modes",
    "Spielfigur wählen": "Choose character",
    "Held und Spielstand": "Hero and save data",
    "denk mal nach auf YouTube öffnen (neuer Tab)": "Open denk mal nach on YouTube (new tab)",
    "Beute bleibt auch nach Niederlagen erhalten. Ausrüstung kannst du nur im Hauptmenü wechseln. Sichere deinen Spielstand regelmäßig über die Exportfunktion in der Rüstkammer. Beim Löschen der Browserdaten kann der lokale Fortschritt verloren gehen.": "You keep your loot even in defeat. You can only change gear in the main menu. Back up your save regularly using the export option in the armoury. Clearing browser data may erase local progress.",
    "Menü-Schnellnavigation": "Quick navigation",
    "Ansturm: eigenständiges Projekt": "Ansturm: standalone project",
    "Rüstkammer schließen": "Close armoury",
    "Rüstkammeransicht": "Armoury view",
    "Gegenstandsvergleich schließen": "Close item comparison",
    "Wächter auswählen": "Choose guardian",
    "Aktive Familienverbünde": "Active family sets",
    "Set-Name, z. B. Bosswacht": "Set name, e.g. Boss Watch",
    "Ausrüstung suchen …": "Search gear …",
    "Gegenstand nach Namen suchen": "Find item by name",
    "Beute filtern": "Filter loot",
    "Ausrüstungsplatz filtern": "Filter by equipment slot",
    "Beute sortieren": "Sort loot",
    "Rucksack und Überlauf, scrollbar": "Backpack and overflow, scrollable",
    "Gegenstandsvergleich": "Item comparison",
    "Änderung am Spielstand bestätigen": "Confirm save change",
    "Intro überspringen": "Skip intro",
    "Heldendetails": "Hero details",

    'Bewahre die Erinnerung': 'Preserve the Memory',
    'Denkmal TD2 · Bewahre die Erinnerung': 'Denkmal TD2 · Preserve the Memory',
    'Spielgrafiken werden geladen …': 'Loading game graphics …',
    'Spielgrafiken werden geladen': 'Loading game graphics',
    'Ladefortschritt der Startgrafiken': 'Loading progress of start graphics',
    'MARCEL & KIM · DIE DENKMALWÄCHTER': 'MARCEL & KIM · THE MONUMENT GUARDIANS',
    'BAUE. VERTEIDIGE. BEWAHRE.': 'BUILD. DEFEND. PRESERVE.',
    'DIE ERINNERUNG BRAUCHT EINEN HÜTER': 'MEMORY NEEDS A GUARDIAN',
    'Deine Wacht.': 'Your watch.',
    'Dein Vermächtnis.': 'Your legacy.',
    'Denk mal drüber nach.': 'Think about it.',
    'denk mal': 'think',
    'nach.': 'about it.',
    'Entdecke die Region. Deine Aufgabe: Bewahre die Erinnerung.': 'Discover the region. Your task: preserve the memory.',
    'Kampagne': 'Campaign', 'KAMPAGNE': 'CAMPAIGN',
    'Endlosmodus': 'Endless Mode', 'ENDLOSMODUS': 'ENDLESS MODE',
    'Optionen': 'Options', 'OPTIONEN': 'OPTIONS',
    'Inventar': 'Inventory', 'INVENTAR': 'INVENTORY',
    'Karte': 'Map', 'KARTE': 'MAP',
    'Helden': 'Heroes', 'HELDEN': 'HEROES',
    'Chronik': 'Chronicle', 'CHRONIK': 'CHRONICLE',
    'Helden & Ausrüstung': 'Heroes & Equipment',
    'HELD & CHRONIK': 'HERO & CHRONICLE',
    'Ausrüstung': 'Equipment', 'AUS RÜSTUNG': 'EQUIPMENT',
    'BEUTE & AUSRÜSTUNG': 'LOOT & EQUIPMENT',
    'Beute & Ausrüstung': 'Loot & Equipment',
    'DIE RÜSTKAMMER': 'THE ARMOURY',
    'Rüstkammer': 'Armoury',
    'Schmiede': 'Forge', 'DEINE SCHMIEDE': 'YOUR FORGE',
    'Rucksack': 'Backpack', 'RUCKSACK': 'BACKPACK',
    'GARDEROBE · AUSRÜSTUNGSSETS': 'WARDROBE · EQUIPMENT SETS',
    'AKTUELLES SET SPEICHERN': 'SAVE CURRENT SET',
    'BESTE AUSRÜSTUNG ANLEGEN': 'EQUIP BEST GEAR',
    'ZERLEGEN PRÜFEN': 'CHECK SALVAGE',
    'Alle Gegenstände': 'All items', 'Alle Plätze': 'All slots',
    'Amulette': 'Amulets', 'Handschuhe': 'Gloves', 'Kopf': 'Head',
    'Ringe': 'Rings', 'Rüstungen': 'Armour', 'Stiefel': 'Boots',
    'Waffen': 'Weapons', 'Gewöhnlich': 'Common', 'Selten': 'Rare',
    'Episch': 'Epic', 'Legendär': 'Legendary', 'Magisch': 'Magic',
    '★ Favoriten': '★ Favourites',
    'Nach Seltenheit': 'By rarity', 'Nach Stufe': 'By level',
    'Nach Ausrüstungsplatz': 'By equipment slot',
    'Rucksack aufräumen': 'Tidy backpack',
    'Gegenstände ansehen, vergleichen und anlegen': 'View, compare and equip items',
    'Marcel oder Kim wählen und Beute verwalten': 'Choose Marcel or Kim and manage loot',
    'Kampfwerte und Geschichte ansehen': 'View combat stats and story',
    'Hier siehst du deine Kampfwerte. Um Ausrüstung zu wechseln, öffne im Hauptmenü die Rüstkammer.':
      'Here you can see your combat stats. To change equipment, open the armoury in the main menu.',
    'Wähle einen Gegenstand im Rucksack, um seine Werte und mögliche Verbesserungen zu vergleichen.':
      'Select an item in your backpack to compare its stats and possible upgrades.',
    'Der Wegweiser listet garantierte Verbesserungen: kein Wert wird schlechter, keine Kraft geht verloren.':
      'The guide lists guaranteed improvements: no stat gets worse, no power is lost.',
    'Verbessere deine Ausrüstung bis Schmiedestufe III. Die Kosten siehst du vor jeder Aufwertung.':
      'Upgrade your equipment up to forge level III. You see the cost before every upgrade.',
    'Du kannst ungenutzte Gegenstände zerlegen, wenn sie weder angelegt noch als Favorit markiert sind. Die erhaltene Essenz wird vor deiner Bestätigung angezeigt.':
      'You can salvage unused items if they are neither equipped nor marked as favourite. The essence you receive is shown before you confirm.',
    'SO SPIELST DU': 'HOW TO PLAY',
    'HAUPTMENÜ': 'MAIN MENU', 'MENÜ': 'MENU', 'PAUSE': 'PAUSE',
    'WEITER': 'CONTINUE', 'Weiter': 'Continue',
    'ZURÜCK': 'BACK', '‹ Zurück zum Hauptmenü': '‹ Back to main menu',
    '✕ SCHLIESSEN': '✕ CLOSE', 'SCHLIESSEN': 'CLOSE',
    'ÜBERSPRINGEN': 'SKIP',
    'WELLE STARTEN': 'START WAVE',
    'ERNEUT VERTEIDIGEN': 'DEFEND AGAIN',
    'WEITER VERTEIDIGEN': 'KEEP DEFENDING',
    'IN PAUSE BAUEN / AUFWERTEN': 'BUILD / UPGRADE WHILE PAUSED',
    'KANONEN': 'CANNON',
    'WEITER ZUR WACHT': 'ON TO THE WATCH',
    'LEVEL 2 STARTEN': 'START LEVEL 2',
    'Level starten': 'Start level',
    'DIESE KARTE ENDLOS SPIELEN': 'PLAY THIS MAP ENDLESSLY',
    'Freigeschaltete Karten endlos spielen': 'Play unlocked maps endlessly',
    'VERTEIDIGE BEREITS FREIGESCHALTETE KARTEN': 'DEFEND ALREADY UNLOCKED MAPS',
    'Überstehe so viele Wellen wie möglich': 'Survive as many waves as possible',
    'EINLEITUNG': 'INTRODUCTION', 'DAS LABYRINTH': 'THE LABYRINTH',
    'DAS LABYRINTH IST OFFEN': 'THE LABYRINTH IS OPEN',
    'VIER TORE': 'FOUR GATES',
    'Die Grundlagen · Vier Tore · 20 Wellen': 'The basics · Four gates · 20 waves',
    '20 Wellen · Verteidige die Wegkreuzung': '20 waves · Defend the crossroads',
    'Kampagnenpilot · 8 Wellen': 'Campaign pilot · 8 waves',
    'DEIN WEG DURCH DIE KAMPAGNE': 'YOUR PATH THROUGH THE CAMPAIGN',
    'KAPITEL ABGESCHLOSSEN': 'CHAPTER COMPLETED',
    'KAMPAGNE ABGESCHLOSSEN': 'CAMPAIGN COMPLETE',
    'Wellen geschafft': 'Waves survived',
    'Denkmäler verteidigt': 'Monuments defended',
    'Kampagne abgeschlossen': 'Campaign completed',
    'Das nächste Kapitel ist freigeschaltet. Baue deine Verteidigung auf den markierten Plätzen entlang des Weges aus.':
      'The next chapter is unlocked. Build your defence on the marked plots along the path.',
    'FREIGESCHALTET': 'UNLOCKED', 'GESPERRT': 'LOCKED',
    'Wird nach Goethestraße freigeschaltet': 'Unlocked after Goethestrasse',
    'Wird nach Heven freigeschaltet': 'Unlocked after Heven',
    'Wird nach Hohensyburg freigeschaltet': 'Unlocked after Hohensyburg',
    'Nach dem Sieg': 'After victory',
    'Nach dem Sieg · Bergterrasse und fliegende Gegner': 'After victory · Mountain terrace and flying enemies',
    'Nach dem Sieg · Boden- und Luftgegner': 'After victory · Ground and air enemies',
    'Nach dem Sieg · Wetter (Ruhr)': 'After victory · Wetter (Ruhr)',
    'Ehrenmal · Drei Wege und Luftangriffe · 20 Wellen': 'Memorial · Three paths and air attacks · 20 waves',
    'Geflügelter Helm · Zwei Straßen und Luftangriffe · 20 Wellen': 'Winged helmet · Two roads and air attacks · 20 waves',
    'Kaiser-Wilhelm-Denkmal · Terrasse und Luftangriffe · 20 Wellen': 'Kaiser Wilhelm Monument · Terrace and air attacks · 20 waves',
    'Schlafender Löwe · Kirchhof · 20 Wellen': 'Sleeping lion · Churchyard · 20 waves',
    'Aussichtsturm · Zwei Waldwege, Wiesenweg Süd und Luftangriffe · 4 Wellen':
      'Lookout tower · Two forest paths, south meadow path and air attacks · 4 waves',
    'Vier Pfeiler · Waldwege und Treppenzugang · 20 Wellen · Luft aus dem Norden':
      'Four pillars · Forest paths and stair access · 20 waves · Air from the north',
    'Ruhrgebiet · Städte und Denkmäler': 'Ruhr area · Towns and monuments',
    'Alle Schauplätze': 'All locations', 'Alle Level': 'All levels',
    'Hier ist noch kein Denkmal spielbar.': 'No monument is playable here yet.',
    'Städte im Ruhrgebiet, schematische Karte': 'Towns in the Ruhr area, schematic map',
    'Regionale Kampagnenübersicht': 'Regional campaign overview',
    'Ruhrtal und Ardey · Norden ↑ · schematisch, nicht maßstabsgetreu':
      'Ruhr valley and Ardey · North ↑ · schematic, not to scale',
    'Nächste Levelseite': 'Next level page',
    'Vorschau nicht verfügbar · Das Level bleibt spielbar.': 'Preview unavailable · The level remains playable.',
    'Intro nicht verfügbar · die Wacht beginnt': 'Intro unavailable · the watch begins',
    'ESSENZ': 'ESSENCE', 'Essenz': 'Essence',
    'LEBEN': 'LIVES', 'Leben': 'Lives',
    'TÜRME': 'TOWERS', 'Türme': 'Towers',
    'WELLE': 'WAVE', 'Welle': 'Wave',
    'FEINDE': 'ENEMIES', 'FEINDE VERBLEIBEN': 'ENEMIES REMAINING',
    'BEREIT': 'READY', 'AKTIVIERT': 'ACTIVATED',
    'BOGEN': 'BOW', 'KANONE': 'CANNON', 'MAGIE': 'MAGIC',
    'RISS': 'RIFT', 'KASERNE': 'BARRACKS',
    'BOGENTURM · 25': 'BOW TOWER · 25',
    'TURM BAUEN': 'BUILD TOWER',
    'AUFWERTEN': 'UPGRADE', 'VERKAUFEN': 'SELL',
    'SPEZIALISIEREN': 'SPECIALISE',
    'AUSWEICHEN': 'DODGE', 'BEWEGEN': 'MOVE',
    'SEELENRUF': 'SOUL CALL', 'Seelenruf': 'Soul Call',
    'HEILEN': 'HEAL', 'BOSS ERZEUGEN': 'SPAWN BOSS',
    'ZIEL · ERSTER': 'TARGET · FIRST',
    'HELDENAUFSTIEG': 'HERO LEVEL UP',
    'WÄHLE EIN VERMÄCHTNIS': 'CHOOSE A LEGACY',
    'Wähle eine Karte · Tastatur 1–3': 'Choose a card · Keys 1–3',
    'DAS MONUMENT IST GEFALLEN': 'THE MONUMENT HAS FALLEN',
    'DIE WACHT ENDET': 'THE WATCH ENDS',
    'DIE WACHT RUHT': 'THE WATCH RESTS',
    'EIN MOMENT DER RUHE': 'A MOMENT OF CALM',
    'DIE NAMEN SIND FREI · ENDLOSE WACHT': 'THE NAMES ARE FREE · ENDLESS WATCH',
    'DAS TOR ZUR ASCHE ÖFFNET SICH': 'THE GATE TO THE ASHES OPENS',
    'DER BELAGERER': 'THE BESIEGER',
    'DER BESCHÜTZER': 'THE GUARDIAN', 'Der Beschützer': 'The Guardian',
    'Marcel der Beschützer': 'Marcel the Guardian',
    'Marcel · Der Beschützer': 'Marcel · The Guardian',
    'MARCEL · DER BESCHÜTZER': 'MARCEL · THE GUARDIAN',
    'KIM · DIE TREFFSICHERE': 'KIM · THE MARKSMAN',
    'Kim die Treffsichere': 'Kim the Marksman',
    'Kim die Bewahrerin': 'Kim the Keeper',
    'MARCEL · DEINE AUSRÜSTUNG': 'MARCEL · YOUR EQUIPMENT',
    'DEINE WACHT': 'YOUR WATCH',
    'KAMPFPROFIL': 'COMBAT PROFILE',
    'Denkmal-Chronik': 'Monument Chronicle',
    'Abendrot · Erinnerungslicht': 'Afterglow · Light of Memory',
    'LEER': 'EMPTY',
    'Ton, Grafik und Spielstand': 'Sound, graphics and save game',
    'Steuerung & Spielstand': 'Controls & save game',
    'Spielstand & Sicherung': 'Save game & backup',
    'Deine Bewegung': 'Your movement',
    'WASD / Pfeiltasten': 'WASD / Arrow keys',
    'Leertaste': 'Spacebar',
    'Esc oder P zum Fortsetzen': 'Esc or P to continue',
    'oder R drücken': 'or press R',
    'Atmosphäre': 'Atmosphere', 'Effekte': 'Effects',
    'Musik': 'Music', 'Stimmen': 'Voices', 'ANHÖREN': 'LISTEN',
    'Untertitel sind immer sichtbar. Die Sprachausgabe ist optional.':
      'Subtitles are always visible. Voice output is optional.',
    'Dein Fortschritt wird lokal auf diesem Gerät gespeichert. In der Rüstkammer kannst du deinen Spielstand exportieren oder importieren.':
      'Your progress is saved locally on this device. In the armoury you can export or import your save game.',
    'Deine Beute bleibt gespeichert. Der laufende Kampf bleibt erhalten, solange diese Seite geöffnet ist.':
      'Your loot stays saved. The current battle is kept as long as this page stays open.',
    'SPIELSTAND EXPORTIEREN': 'EXPORT SAVE GAME',
    'SPIELSTAND IMPORTIEREN': 'IMPORT SAVE GAME',
    'ROHSICHERUNG EXPORTIEREN': 'EXPORT RAW BACKUP',
    'VORHERIGE VERSION EXPORTIEREN': 'EXPORT PREVIOUS VERSION',
    'KAPITEL EXPORTIEREN': 'EXPORT CHAPTER',
    'KAPITEL IMPORTIEREN': 'IMPORT CHAPTER',
    'ZURÜCKSETZEN': 'RESET',
    'HAUPTMENÜ · LAUF BEENDEN': 'MAIN MENU · END RUN',
    'DEVELOPER-MODUS: AUS': 'DEVELOPER MODE: OFF',
    'ITEMDROPS: AUS': 'ITEM DROPS: OFF',
    'FPS: AUS': 'FPS: OFF',
    'STIMME: AUS': 'VOICE: OFF',
    'TON: AN': 'SOUND: ON',
    'VOLLBILD: AUS': 'FULLSCREEN: OFF',
    'GRAFIK: AUTO': 'GRAPHICS: AUTO',
    'KAMERA: WEIT': 'CAMERA: WIDE',
    'TEMPO: 1×': 'SPEED: 1×', 'Tempo': 'Speed',
    '3× TEMPO · ALLE LEVELS': '3× SPEED · ALL LEVELS',
    'ALPHA · LOKAL': 'ALPHA · LOCAL',
    'ARCHIV · ENDLOS': 'ARCHIVE · ENDLESS',
    'DEV · TESTWERKZEUGE': 'DEV · TEST TOOLS',
    'VOM SPIEL ZUM GEDANKEN · YOUTUBE': 'FROM GAME TO THOUGHT · YOUTUBE',
    'Portalreise · Fortsetzen': 'Portal journey · Continue',
    'Portalreise · Neuer Durchlauf': 'Portal journey · New run',
    'Normaler Kampagnenmodus · Freischaltungen aktiv · maximal 2× Tempo.':
      'Normal campaign mode · Unlocks active · max. 2× speed.',
    'Itemdrops verwenden die reguläre Dropchance. Testbeute ist nur in diesem Menü sichtbar und wird nicht gespeichert.':
      'Item drops use the regular drop chance. Test loot is only visible in this menu and is not saved.',
    'Wellensprung entfernt aktuelle Gegner und Projektile. Nur Testlauf; keine regulären Rekorde.':
      'Wave skip removes current enemies and projectiles. Test run only; no regular records.',
    'FPS-Verlauf der letzten Wellen': 'FPS history of recent waves',
    'Endlosmodus öffnen': 'Open endless mode',
    'nächstes Ziel': 'next destination',
    'Held': 'Hero',
    'Bestätigen': 'Confirm',
    'LÖSCHEN': 'DELETE',
    'vollständig': 'complete',
    'Rüstung': 'Armour',
    'Präzision': 'Precision', 'PRÄZISION': 'PRECISION',
    'Reichweite': 'Range', 'Schaden': 'Damage',
    'Maximale Leben': 'Maximum lives',
    'Wächterkapuze': 'Guardian hood',
    'Leichte Wächterrüstung': 'Light guardian armour',
    'Hainhände': 'Grove hands',
    'Höchste Schmiedestufe': 'Highest forge level',
    'Aschenläufer': 'Ash runner', 'Speerträger': 'Spearman',
    'DER GRABWÄCHTER': 'THE GRAVE GUARDIAN',
    'DER PFEILERWÄCHTER': 'THE PILLAR GUARDIAN',
    'DENKMAL-BOSS · DER PFEILERWÄCHTER': 'MONUMENT BOSS · THE PILLAR GUARDIAN',
    'MINI-BOSS · RISSJÄGER': 'MINI-BOSS · RIFT HUNTER',
    'SCHATTENFLÜGLER': 'SHADOW WING', 'WURZELLÄUFER': 'ROOT RUNNER',
    'LÄUFER': 'RUNNER', 'SCHÜTZE': 'SHOOTER', 'WÄCHTER': 'GUARDIAN',
    'FLÄCHE': 'AREA', 'LAVAMÖRSER': 'LAVA MORTAR',
    'WÄCHTERSCHREIN': 'GUARDIAN SHRINE',
    'STÄRKSTER': 'STRONGEST', 'NÄCHSTER': 'NEXT',
    'SÜDTOR': 'SOUTH GATE',
    'DIE SÜDFLANKE': 'THE SOUTH FLANK',
    'NEBEL ÜBER KIRCHENDE': 'FOG OVER KIRCHENDE',
    'NEBEL ÜBER HEVEN': 'FOG OVER HEVEN',
    'NEBEL ÜBER DEM HARKORTSEE': 'FOG OVER LAKE HARKORT',
    'STURM ÜBER DEM EHRENMAL': 'STORM OVER THE MEMORIAL',
    'SCHWINGEN ÜBER DER GOETHESTRASSE': 'WINGS OVER GOETHESTRASSE',
    'WACHT ÜBER DER GOETHESTRASSE': 'WATCH OVER GOETHESTRASSE',
    'LUFTANGRIFF ÜBER DEM HANG': 'AIR ATTACK OVER THE SLOPE',
    'GRÜNZUG NORD': 'GREEN CORRIDOR NORTH',
    'ZUGANG SÜD': 'SOUTH ACCESS',
    'WIESENWEG SÜD': 'SOUTH MEADOW PATH',
    'DORFKIRCHE UND SCHLAFENDER LÖWE': 'VILLAGE CHURCH AND SLEEPING LION',
    'DORFKIRCHE & LÖWE': 'VILLAGE CHURCH & LION',
    'ENDER DORFKIRCHE': 'ENDE VILLAGE CHURCH',
    'KRIEGERDENKMAL KIRCHENDE': 'KIRCHENDE WAR MEMORIAL',
    'KRIEGERDENKMAL WESTHOFEN': 'WESTHOFEN WAR MEMORIAL',
    'KRIEGERDENKMAL WITTEN-HEVEN': 'WITTEN-HEVEN WAR MEMORIAL',
    'Wurzeln, Steinwacht und der Hainkern': 'Roots, stone watch and the grove core',
    'Die alte Mauer hält zusammen.': 'The old wall holds together.',
    'Was wächst, hält zusammen.': 'What grows, holds together.',
    'Jedes Licht kennt das andere.': 'Every light knows the other.',
    'Wo Glut hingeht, bleibt Asche nicht zurück.': 'Where embers go, no ash remains.',
    'Baumeister und Bollwerk, ein Fundament.': 'Master builder and bulwark, one foundation.',
    'Die Asche trägt noch die Namen der Gefallenen.': 'The ash still carries the names of the fallen.',
    'Unter dem Basalt schlägt ein fremdes Licht.': 'Beneath the basalt beats a foreign light.',
    'Der Aschenkönig hat deine Spur aufgenommen.': 'The Ash King has picked up your trail.',
    'Ich bin Marcel, der Denkmalschützer. Wir halten die Wacht.':
      'I am Marcel, guardian of the monuments. We keep the watch.',
    'Ich bin Kim, die Treffsichere. Wir halten die Wacht.':
      'I am Kim, the sharpshooter. We keep the watch.',
    'Verteidige das Denkmal mit deinem Bogen und Türmen entlang der Wege. Kim schießt von selbst. Zwischen zwei Wellen hast du Zeit, neue Türme zu bauen.':
      'Defend the monument with your bow and towers along the paths. Kim shoots automatically. Between waves you have time to build new towers.',
    'Die Gegner werden stärker. Unsere Türme auch.': 'The enemies grow stronger. So do our towers.',
    'Sie drängen durch das Labyrinth. Wir halten sie am Weg auf.':
      'They push through the labyrinth. We stop them on the path.',
    'Das Denkmal steht. Die Erinnerung bleibt.': 'The monument stands. The memory remains.',
    'Halte die Stellung.': 'Hold your ground.',
    'Das nächste Siegel.': 'The next seal.',
    'Ein neuer Rekord für das Denkmal.': 'A new record for the monument.',
    'Ein Abschnitt mehr, der Erinnerung bewahrt.': 'One more section that preserves memory.',
    'Der Wächter des Portals greift an!': 'The guardian of the portal attacks!',
    'Erster Abschnitt der Portalreise. Wir gehen hindurch, wo die Steine sprechen.':
      'First section of the portal journey. We pass through where the stones speak.',
    'Die Kirchende. Hier endet die Reise – oder beginnt sie von vorn.':
      'Kirchende. Here the journey ends – or begins again.',
    'Verteidige das Denkmal mit deinem Runenstab und Türmen entlang der Wege. Dein Held greift von selbst an. Zwischen zwei Wellen hast du Zeit, neue Türme zu bauen.':
      'Defend the monument with your rune staff and towers along the paths. Your hero attacks on his own. Between waves you have time to build new towers.',
    'Nach Welle 20 wird das Labyrinth freigeschaltet. Auf dem Handy steuerst du deinen Helden mit dem Joystick und baust Türme über die Aktionsleiste.':
      'After wave 20 the labyrinth is unlocked. On your phone you steer your hero with the joystick and build towers via the action bar.',
    'Sammle Beute für deinen nächsten Durchlauf. Bogentürme sind stark gegen einzelne Gegner, Kanonen gegen Gruppen. Verstärke deine Türme, bevor der Belagerer kommt.':
      'Collect loot for your next run. Bow towers are strong against single enemies, cannons against groups. Strengthen your towers before the besieger comes.',
    'Bereite dich auf den ersten Kapitelboss in Welle 10 vor.': 'Prepare for the first chapter boss in wave 10.',
    'Die Gegner folgen festen Wegen zum Denkmal. Deine Türme greifen zuerst Gegner an, die dem Denkmal schon nahe sind.':
      'Enemies follow fixed paths to the monument. Your towers first attack enemies already close to the monument.',
    'Nutze die markierten Bauplätze und kombiniere Bogentürme mit Kanonen.':
      'Use the marked building plots and combine bow towers with cannons.',
    'Der Boss greift zum letzten Mal an. Setze alle Türme ein, um dein Denkmal zu schützen.':
      'The boss attacks one last time. Use all towers to protect your monument.',
    'Besiege den Kapitelboss und überstehe die 20. Welle.': 'Defeat the chapter boss and survive wave 20.',
    'Beute bleibt erhalten · Ausrüstung im Hauptmenü wechseln · Rucksack mit I öffnen':
      'Loot is kept · Change equipment in the main menu · Open backpack with I',
    'Deine Beute und Ausrüstung werden auf diesem Gerät gespeichert.':
      'Your loot and equipment are saved on this device.',
    'Bewege deinen Helden am PC mit WASD oder den Pfeiltasten. Auf dem Handy nutzt du den linken Steuerstick. Dein Held greift Gegner automatisch an.':
      'Move your hero on PC with WASD or the arrow keys. On your phone use the left stick. Your hero attacks enemies automatically.',
    'Türme bauen & verbessern': 'Build & upgrade towers',
    'Tippe auf einen freien Bauplatz, wähle einen Turm und bestätige den Bau. Tippe auf einen fertigen Turm, um ihn aufzuwerten, sein Ziel zu ändern oder ihn zu verkaufen.':
      'Tap a free building plot, choose a tower and confirm. Tap a finished tower to upgrade it, change its target or sell it.',
    'Wähle einen Turm in der Leiste und errichte ihn mit E auf einem markierten Bauplatz. Dafür benötigst du Essenz. Bereits gebaute Türme kannst du aufwerten oder verkaufen.':
      'Choose a tower in the bar and build it with E on a marked plot. That costs essence. Built towers can be upgraded or sold.',
    'In der Baupause kannst du Türme errichten und die nächste Welle früh starten. Mit der Tempotaste wechselst du zwischen 1× und 2×, sobald sie aktiv ist.':
      'During the build pause you can build towers and start the next wave early. The speed button switches between 1× and 2× once active.',
    'Nutze die Baupause, um deine Verteidigung vorzubereiten. Starte die nächste Welle mit WELLE STARTEN. Mit der Tempotaste wechselst du zwischen 1× und 2×, sobald sie aktiv ist.':
      'Use the build pause to prepare your defence. Start the next wave with START WAVE. The speed button switches between 1× and 2× once active.',
    'Preiswerter Turm für einzelne Ziele': 'Cheap tower for single targets',
    'Flächenschaden gegen Gruppen': 'Area damage against groups',
    'Verlangsamt getroffene Gegner': 'Slows enemies it hits',
    'Kettenblitz trifft mehrere Gegner': 'Chain lightning hits several enemies',
    'Rekrutiert Miliz, die den Weg verteidigt': 'Recruits militia that defends the path',
    'Spiel pausieren': 'Pause game',
    'Rucksack öffnen (I)': 'Open backpack (I)',
    'Heldenprofil und Chronik öffnen (H)': 'Open hero profile and chronicle (H)',
    'Grafikqualität wechseln': 'Change graphics quality',
    'Marcel, der Beschützer, mit Zauberstab; Kim, die Treffsichere, mit Bogen':
      'Marcel, the Guardian, with magic staff; Kim, the Marksman, with bow',
    'Menü wird vorbereitet …': 'Preparing menu …',
    'Startgrafiken werden geladen · Ersatzdarstellung verfügbar': 'Loading start graphics · Fallback display available',
    'Menü öffnen · weitere Grafiken laden': 'Open menu · more graphics loading',
    'Menü öffnen · Ersatzgrafiken aktiv': 'Open menu · fallback graphics active',
    'Grafikvorbereitung unvollständig': 'Graphics preparation incomplete',
    'Denkmalgrafik nicht verfügbar · starte das Level erneut': 'Monument graphics unavailable · restart the level',
    'Zusatzgrafik nicht verfügbar · Ersatzdarstellung aktiv': 'Extra graphics unavailable · fallback display active',
    'Karte konnte nicht geladen werden': 'Map could not be loaded',
    'Laden dauert zu lange · starte das Level erneut': 'Loading takes too long · restart the level',
    'Harkortturm konnte nicht geladen werden · bitte Seite neu laden':
      'Harkort Tower could not be loaded · please reload the page',
    'Vollbild nicht verfügbar · Browser-Menü: Zum Startbildschirm hinzufügen':
      'Fullscreen unavailable · Browser menu: Add to home screen',
    'Ungültige Kapitelsicherung': 'Invalid chapter backup',
    'Ungültiger Spielstand': 'Invalid save game',
    'Änderung abgebrochen.': 'Change cancelled.',
    'Spielstand in einem anderen Tab geändert. Bitte exportieren und neu laden.':
      'Save game changed in another tab. Please export and reload.',
    'Portalstand konnte nicht gespeichert werden · erneut versuchen':
      'Portal state could not be saved · try again',
    'Bossbeute nicht gespeichert · Speicherung erneut versuchen':
      'Boss loot not saved · try saving again',
    'DER BELAGERER WIRD GEFÄHRLICHER': 'THE BESIEGER GROWS MORE DANGEROUS',
    'BOSSFUND AUSSTEHEND · EXPORT ODER INVENTAR PRÜFEN': 'BOSS FIND PENDING · CHECK EXPORT OR INVENTORY',
    'FUND AUSSTEHEND · EXPORT ODER INVENTORY PRÜFEN': 'FIND PENDING · CHECK EXPORT OR INVENTORY',
    'NUR AUF MARKIERTEN BAUPLÄTZEN': 'ONLY ON MARKED BUILDING PLOTS',
    'ESSENZ NÖTIG': 'ESSENCE NEEDED',
    'Alle zehn Levels und Endloskarten testweise frei · Tempo 1× / 2× / 3× · Testwerkzeuge im Pausenmenü · Optionale Itemdrops nur als flüchtige Testbeute · Keine regulären Fortschritte oder Endlosrekorde.':
      'All ten levels and endless maps unlocked for testing · Speed 1× / 2× / 3× · Test tools in the pause menu · Optional item drops only as temporary test loot · No regular progress or endless records.',
    'Aus · Normale Freischaltungen und reguläres 1× / 2×-Tempo.':
      'Off · Normal unlocks and regular 1× / 2× speed.',
    '3 Schauplätze · je 4 Wellen': '3 locations · 4 waves each',
    'Ton und Grafik': 'Sound and graphics',
    'Überstehe je vier Wellen in der Einleitung, an der Ender Dorfkirche und am Harkortturm.':
      'Survive four waves each in the introduction, at Ende village church and at Harkort Tower.',
    'Demo · Dein Kampagnenspielstand bleibt unverändert.': 'Demo · Your campaign save remains unchanged.',
    'Alle 12 Demo-Wellen geschafft · Entdecke die vollständige Kampagne in Denkmal TD2.':
      'All 12 demo waves done · Discover the full campaign in Denkmal TD2.',
    'Nächster Schauplatz der PixelPunk-Demo ist bereit.': 'Next location of the PixelPunk demo is ready.',
    'NÄCHSTES DEMO-LEVEL': 'NEXT DEMO LEVEL',
    'DER SCHLAFENDE LÖWE IST SICHER': 'THE SLEEPING LION IS SAFE',
    'DEVELOPER-TESTLAUF · Kein Kampagnenfortschritt und keine Beute gespeichert.':
      'DEVELOPER TEST RUN · No campaign progress or loot saved.',
    'Testvorschau abgeschlossen · Kampagnenfortschritt wurde nicht verändert.':
      'Test preview finished · Campaign progress was not changed.',
    'Speichern nicht möglich · Fortschritt gilt nur für diese Sitzung.':
      'Saving not possible · Progress only counts for this session.',
    'Fortschritt und Beute wurden gespeichert.': 'Progress and loot have been saved.',
    'BURG BLANKENSTEIN IST SICHER':'BLANKENSTEIN CASTLE IS SAFE',
    'Der Schatten im Tor ist besiegt · 20 Wellen überstanden.':'The Shadow at the Gate is defeated · survived 20 waves.',
    'BURG BLANKENSTEIN STARTEN':'START BLANKENSTEIN CASTLE',
    'KAPITEL VIII':'CHAPTER VIII',
    'Wird nach Harkortturm freigeschaltet':'Unlocks after Harkort Tower',
    'Harkortturm verteidigt · Ende der Route.': 'Harkort Tower defended · End of the route.',
    'Vorschau beendet · Weiter im Endlosmodus.': 'Preview ended · Continue in endless mode.',
    '↑ ZUM NÄCHSTEN ABSCHNITT': '↑ TO THE NEXT SECTION',
    'Portal oben geöffnet · ↑': 'Portal opened above · ↑',
    'Automatisch auf diesem Gerät gespeichert': 'Saved automatically on this device',
    'Aschenläufer hat Vorrang vor Steinwacht.': 'Ash runner takes priority over stone watch.',
    'WEITERE GEGENSTÄNDE': 'MORE ITEMS',
    'Besiege Gegner, um neue Ausrüstung zu finden. Bosse hinterlassen epische oder legendäre Beute.':
      'Defeat enemies to find new equipment. Bosses drop epic or legendary loot.',
    'Deine Funde bleiben erhalten. Freie Rucksackplätze werden automatisch aufgefüllt.':
      'Your finds are kept. Free backpack slots are filled automatically.',
    'Auch Gegenstände im Überlauf erscheinen in der Liste und können gefiltert werden.':
      'Items in the overflow also appear in the list and can be filtered.',
    'Wähle einen Fund': 'Choose a find',
    'Vergleiche seine Werte mit deiner Ausrüstung. Neue Beute wirkt erst, wenn du sie im Hauptmenü anlegst.':
      'Compare its stats with your equipment. New loot only takes effect once you equip it in the main menu.',
    'Vorhandene Ausrüstung': 'Current equipment',
    'Änderung': 'Change',
    'Aktion nicht möglich. Prüfe den Speicherstatus und die Ausrüstung.':
      'Action not possible. Check save status and equipment.',
    'Garantierte Verbesserung gegenüber angelegter Ausrüstung': 'Guaranteed improvement over equipped gear',
    'Bessere Werte ohne Nachteile gegenüber der angelegten Ausrüstung':
      'Better stats with no downsides compared to equipped gear',
    'RÜSTKAMMER · BEREITE DEINE NÄCHSTE WACHT VOR': 'ARMOURY · PREPARE YOUR NEXT WATCH',
    'BEUTE ANSEHEN · AUSRÜSTUNG IM HAUPTMENÜ WECHSELN': 'VIEW LOOT · CHANGE EQUIPMENT IN MAIN MENU',
    'Während der Wacht bleibt deine Ausrüstung fest. Wechsle im Hauptmenü.':
      'During the watch your equipment stays fixed. Change it in the main menu.',
    'Favoriten sind vor Recycling und Verbessern geschützt.': 'Favourites are protected from recycling and upgrading.',
    'Schmiedessenz bleibt dauerhaft und ist getrennt von der Kampfessenz.':
      'Forge essence is permanent and separate from battle essence.',
    'empfohlene Änderung anlegen': 'equip recommended change',
    'empfohlene Änderungen anlegen': 'equip recommended changes',
    'Set nicht gespeichert: Namen mit 1-24 Zeichen angeben oder Garderobe ist voll.':
      'Set not saved: enter a name of 1-24 characters or the wardrobe is full.',
    'Datei zu groß': 'File too large',
    'Sammlung voll: Fund ausstehend. Im Menü Platz schaffen oder exportieren.':
      'Collection full: find pending. Make room in the menu or export.',
    'Sammlung voll: Bossfund ausstehend. Im Menü Platz schaffen oder exportieren.':
      'Collection full: boss find pending. Make room in the menu or export.',
    'Neuere Speicherversion erkannt. Export sichern und passende Spielversion öffnen.':
      'Newer save version detected. Secure an export and open the matching game version.',
    'Spielstand beschädigt. Rohsicherung exportieren oder gültige Sicherung importieren.':
      'Save game corrupted. Export a raw backup or import a valid backup.',
    'Speichern blockiert: Fortschritt gilt nur für diese Sitzung. Bitte exportieren.':
      'Saving blocked: progress only counts for this session. Please export.',
    'Vorherige Versionssicherung ungültig. Bitte beide Rohsicherungen exportieren. Fortschritt gilt nur für diese Sitzung.':
      'Previous version backup invalid. Please export both raw backups. Progress only counts for this session.',
    'Speichern nicht möglich: Fortschritt gilt nur für diese Sitzung. Bitte exportieren.':
      'Saving not possible: progress only counts for this session. Please export.',
    'Kapitelimport abgelehnt: Datei, Speicherzugriff oder Tab-Stand ist nicht mehr aktuell.':
      'Chapter import rejected: file, storage access or tab state is no longer current.',
    'Kapitel übernommen. Vorhandene Freischaltungen und Beute bleiben erhalten.':
      'Chapter imported. Existing unlocks and loot are kept.',
    'Zusätzliche Heilung nach Abschnitt': 'Extra healing after section',
    'Verlangsamung für 1 Sekunde': 'Slow for 1 second',
    'Nächster Turmtreffer auf Heldenziel': 'Next tower hit on hero target',
    'Gegenstoß': 'Counterstrike', 'Wächterkreis': 'Guardian circle',
    '25 % weniger erlittener Schaden.': '25% less damage taken.',
    '8 % weniger erlittener Schaden.': '8% less damage taken.',
    'Stab ignoriert 10 Prozentpunkte Rüstung.': 'Staff ignores 10 percentage points of armour.',
    'Jeder fünfte Stabtreffer erzeugt einen kleinen Flächenimpuls.':
      'Every fifth staff hit creates a small area pulse.',
    '30 % kürzere Angriffspausen und zwei zusätzliche Seelenechos.':
      '30% shorter attack pauses and two extra soul echoes.',
    '+20 % Tempo und 30 % kürzere Ausweich-Abklingzeit.': '+20% speed and 30% shorter dodge cooldown.',
    '+40 % Seelenruf-Schaden und +1 Seele pro besiegtem Feind.':
      '+40% Soul Call damage and +1 soul per defeated enemy.',
    'Stabgeschosse springen auf ein weiteres Ziel über.': 'Staff projectiles jump to another target.',
    'Der Denkmalstab bündelt das Licht der bewahrten Erinnerungen.':
      'The monument staff bundles the light of preserved memories.',
    '30 % kürzere Angriffspausen. Zwei zusätzliche Seelenechos beim Ruf.':
      '30% shorter attack pauses. Two extra soul echoes on the call.',
    'Jeder Schuss antwortet einer Stimme, die du zurückgeholt hast.':
      'Every shot answers a voice you brought back.',
    'Eine Rune schützt Marcel, ohne seine Bewegungsfreiheit einzuschränken.':
      'A rune protects Marcel without limiting his movement.',
    '+20 % Lauftempo. Ausweichen lädt 30 % schneller nach.': '+20% movement speed. Dodge recharges 30% faster.',
    'Die Bewegungsrune macht Marcel schneller und beweglicher.':
      'The movement rune makes Marcel faster and more agile.',
    'Eine Flamme, die selbst unter der Asche noch deinen Namen kennt.':
      'A flame that knows your name even beneath the ash.',
    '+40 % Seelenruf-Schaden. Jeder besiegte Feind lädt 1 Punkt zusätzlich.':
      '+40% Soul Call damage. Every defeated enemy charges 1 extra point.',
    'Sie läutet erst, wenn der letzte vergessene Name gesprochen wurde.':
      'It only rings when the last forgotten name has been spoken.',
    '+25 maximale Lebenspunkte und 25 Heilung für deinen Helden.':
      '+25 maximum health and 25 healing for your hero.',
    'Dein Held greift 30 % schneller an.': 'Your hero attacks 30% faster.',
    '+6 Schaden pro Geschoss.': '+6 damage per projectile.',
    'Ein zusätzlicher Turmplatz und 20 Essenz.': 'One extra tower plot and 20 essence.',
    'Dein Held kann Gegner 60 Einheiten weiter entfernt angreifen.':
      'Your hero can attack enemies 60 units further away.',
    'Ausweichen ist 20 % früher wieder bereit.': 'Dodge is ready 20% sooner.',
    'Jeder besiegte Gegner heilt deinen Helden um 2 Lebenspunkte.':
      'Every defeated enemy heals your hero by 2 health.',
    'Jeder besiegte Gegner lädt den Seelenruf um 3 zusätzliche Punkte auf.':
      'Every defeated enemy charges Soul Call by 3 extra points.',
    'Ab der nächsten abgeschlossenen Welle erhältst du jedes Mal 12 zusätzliche Essenz.':
      'From the next completed wave on, you gain 12 extra essence each time.',
    'Erhöht die maximalen Lebenspunkte des Denkmals um 80 und stellt 80 Punkte wieder her.':
      'Increases the monument maximum health by 80 and restores 80 points.',
    'Für einen Messwert mindestens zwei Sekunden in einer laufenden Welle spielen.':
      'Play at least two seconds in a running wave for a measurement.',
    'Verteidige historische Denkmäler mit Marcel oder Kim. Baue Türme, überstehe Gegnerwellen und entdecke acht historische Schauplätze im Ruhrgebiet.':
      'Defend historic monuments with Marcel or Kim. Build towers, survive enemy waves and discover eight historical sites in the Ruhr area.'
  };

  /* Phrase replacements for composed/dynamic strings, longest first. */
  var PHRASES = [
    ['KAMPAGNE FORTSETZEN', 'CONTINUE CAMPAIGN'],
    ['Sieben Schauplätze · 20 Wellen je Kapitel', 'Seven locations · 20 waves per chapter'],
    ['Endloser Überlebenskampf ohne Helden', 'Endless survival without heroes'],
    ['Marcel oder Kim wählen und Beute verwalten', 'Choose Marcel or Kim and manage loot'],
    ['Forschung wird mit dem Forschungssystem ergänzt', 'Research will be added with the research system'],
    ['NÄCHSTE WELLE', 'NEXT WAVE'], ['Nächste Welle', 'Next wave'],
    ['WELLEN ÜBERSTANDEN', 'WAVES SURVIVED'],
    ['Wellen überstanden', 'waves survived'],
    ['Feinde besiegt', 'enemies defeated'],
    ['Spielzeit', 'Play time'], ['Min.', 'min'],
    ['Kapitelwelle', 'Chapter wave'],
    ['Denkmälern verteidigt', 'monuments defended'],
    ['weitere Gegenstände', 'more items'],
    ['Elementtürme aktiv', 'Element towers active'],
    ['ELEMENTTÜRME', 'ELEMENT TOWERS'], ['Elementtürme', 'Element towers'],
    ['Kampagnentest ohne Fortschritt und Beute', 'Campaign test without progress or loot'],
    ['Ohne Fortschritt und Beute', 'Without progress or loot'],
    ['Plätzen belegt', 'slots used'],
    ['Ausrüstung im Hauptmenü wechseln', 'change equipment in the main menu'],
    ['Fortschritt gilt nur für diese Sitzung', 'Progress only counts for this session'],
    ['Nächstes Ziel', 'Next destination'],
    ['Denkmal-Restaurierung: Stufe', 'Monument restoration: level'],
    ['Denkmal-Gesundheit auf dieser Karte', 'monument health on this map'],
    ['ZIELPRIORITÄT', 'TARGET PRIORITY'],
    ['REICHWEITE · NUR ZIELFLÄCHE', 'RANGE · TARGET AREA ONLY'],
    ['SCHADEN', 'DAMAGE'], ['REICHWEITE', 'RANGE'],
    ['STUFE', 'LEVEL'], ['Stufe', 'Level'],
    ['8 Wellen · Keine Kampagnenfreischaltungen verändert', '8 waves · No campaign unlocks changed'],
    ['WITTEN-HEVEN · WALDRAND WEST/OST · ZUGANG SÜD · LUFT AUS DEM NORDEN',
     'WITTEN-HEVEN · FOREST EDGE WEST/EAST · SOUTH ACCESS · AIR FROM THE NORTH'],
    ['WESTHOFEN · ZWEI STRASSEN · GRÜNZUG · LUFTANGRIFFE',
     'WESTHOFEN · TWO ROADS · GREEN CORRIDOR · AIR ATTACKS'],
    ['ENDER DORFKIRCHE · SCHLAFENDER LÖWE', 'ENDE VILLAGE CHURCH · SLEEPING LION'],
    ['KIRCHENDE · VIER ZULÄUFE', 'KIRCHENDE · FOUR APPROACHES'],
    ['LABYRINTH · MARKIERTE BAUPLÄTZE', 'LABYRINTH · MARKED BUILDING PLOTS'],
    ['VIER TORE · MARKIERTE BAUPLÄTZE', 'FOUR GATES · MARKED BUILDING PLOTS'],
    ['aktive Gegner', 'active enemies'],
    ['LAUTSTÄRKE', 'VOLUME'], ['Lautstärke wechseln', 'Change volume'],
    ['HÜTERIN DER ERINNERUNG', 'KEEPER OF MEMORY'],
    ['HÜTER DER ERINNERUNG', 'KEEPER OF MEMORY'],
    ['DIE BEWAHRERIN', 'THE KEEPER'],
    ['Angriffe/s', 'attacks/s'],
    ['Kaiser-Wilhelm-Denkmal von', 'Kaiser Wilhelm Monument of'],
    ['VERFÜGBARE SCHMIEDESSENZ', 'AVAILABLE FORGE ESSENCE'],
    ['Schmiedessenz', 'Forge essence'], ['Kampfessenz', 'battle essence'],
    ['Gegnerfund', 'Enemy find'], ['Bossbeute', 'Boss loot'],
    ['Karte', 'Map'], ['Welle', 'Wave'], ['WELLE', 'WAVE'],
    ['Entfällt durch Vorrang:', 'Removed by priority:'],
    ['Entfällt:', 'Removed:'],
    ['unwiderruflich für', 'irrevocably for'],
    ['recyceln?', 'recycle?'],
    ['auf Schmiedestufe', 'to forge level'],
    ['für', 'for'], ['verbessern?', 'upgrade?'],
    ['Nächste Schmiedestufe:', 'Next forge level:'],
    ['nicht favorisierte Gegenstände aus Rucksack und Überlauf unwiderruflich für insgesamt',
     'non-favourite items from backpack and overflow irrevocably for a total of'],
    ['Angelegte Gegenstände und Favoriten bleiben erhalten.', 'Equipped items and favourites are kept.'],
    ['Gegenständen', 'items'], ['Gegenstände', 'items'],
    ['Kapiteln abgeschlossen', 'chapters completed'],
    ['von', 'of'],
    ['Sicherung mit', 'Backup with'],
    ['Gegenständen übernehmen? Sie ersetzt deine aktuelle Sammlung. Exportiere diese bei Bedarf zuerst.',
     'items import? It replaces your current collection. Export it first if needed.'],
    ['Kapitelsicherung mit', 'Chapter backup with'],
    ['aktiven Kapitel-Flags übernehmen? Vorhandene Freischaltungen bleiben erhalten. Beute und DEV-Einstellungen werden nicht verändert.',
     'active chapter flags import? Existing unlocks are kept. Loot and DEV settings are not changed.'],
    ['Ausrüstungsset', 'Equipment set'],
    ['anlegen?', 'equip?'],
    ['verlorene Funde bleiben frei.', 'lost finds stay free.'],
    ['Dein aktuelles Set wird ersetzt.', 'Your current set will be replaced.'],
    ['unwiderruflich löschen?', 'delete irrevocably?'],
    ['Noch keine Sets. Lege deine Ausrüstung an und speichere sie mit Namen, zum Beispiel',
     'No sets yet. Equip your gear and save it with a name, for example'],
    ['oder', 'or'],
    ['Familienverbünde: Trage zwei oder drei zusammengehörige Stücke, zum Beispiel die',
     'Family sets: wear two or three matching pieces, for example the'],
    ['um Set-Boni zu wecken.', 'to awaken set bonuses.'],
    ['BESTE AUSRÜSTUNG ANLEGEN', 'EQUIP BEST GEAR'],
    ['ÄNDERUNGEN', 'CHANGES'], ['ÄNDERUNG', 'CHANGE'],
    ['Plätze', 'slots'],
    ['ÜBERLAUF', 'OVERFLOW'],
    ['DEINE AUSRÜSTUNG', 'YOUR EQUIPMENT'],
    ['WACHT', 'WATCH'], ['Wacht', 'Watch'],
    ['Testbeute:', 'Test loot:'],
    ['Noch keine Gegenstände', 'No items yet'],
    ['Gegenstand antippen zum Vergleichen', 'Tap an item to compare'],
    ['Ausrüstung beider Helden', 'equipment of both heroes'],
    ['Turm wählen', 'choose tower'],
    ['aufwerten', 'upgrade'], ['ausweichen', 'dodge'],
    ['bauen', 'build'], ['verkaufen', 'sell'],
    ['bewegen · Dein Held greift automatisch an.', 'move · Your hero attacks automatically.'],
    ['zwischen 1× und 2× wechseln.', 'switch between 1× and 2×.'],
    ['Ab Level 2:', 'From level 2:'],
    ['Elementtürme (Kampagne) ·', 'Element towers (campaign) ·'],
    ['Elementtürme (Kampagne)', 'Element towers (campaign)'],
    ['(Kampagne)', '(campaign)'],
    ['Heldenprofil.', 'Hero profile.'],
    ['Rucksack ·', 'Backpack ·'],
    ['Seelenruf ·', 'Soul Call ·'],
    ['↑ Verbesserungen', '↑ Improvements'],
    ['KAPITEL', 'CHAPTER'], ['Kapitel', 'Chapter'],
    ['EINLEITUNG ·', 'INTRODUCTION ·'],
    ['ENDLOS ·', 'ENDLESS ·'],
    ['Wellen', 'waves'], ['WELLEN', 'WAVES'],
    ['TÜRME', 'TOWERS'], ['FEINDE', 'ENEMIES'],
    ['ESSENZ', 'ESSENCE'], ['Essenz', 'essence'],
    ['HELD', 'HERO'], ['BEUTE', 'LOOT'],
    ['LÄDT', 'LOADING'],
    ['ZULÄUFE', 'APPROACHES'],
    ['Bodenwege', 'ground routes'], ['Luft aus Norden', 'air from the north'],
    ['Boss über', 'Boss via'],
    ['Raster', 'Grid'],
    ['Level', 'Level'],
    ['der gefallenen Krieger von Ende', 'of the fallen warriors of Ende'],
    ['in den Feldzügen', 'in the campaigns'],
    ['Gewidmet von der dankbaren', 'Dedicated by the grateful'],
    ['Westhofen Denkmal', 'Westhofen Monument'],
    ['SCHATTEN DES GEFLÜGELTEN HELMS', 'SHADOW OF THE WINGED HELMET'],
    ['BODENANGRIFF: ZWEI STRASSENZULÄUFE · LUFTANGRIFF AB WELLE',
     'GROUND ATTACK: TWO ROAD APPROACHES · AIR ATTACK FROM WAVE'],
    ['WELLE 4 · NACHHALL FÜR DEN NÄCHSTEN DURCHLAUF', 'WAVE 4 · ECHO FOR THE NEXT RUN'],
    ['NACH WELLE 8 · DIE LETZTE GLOCKE FÜR DEN NÄCHSTEN DURCHLAUF',
     'AFTER WAVE 8 · THE LAST BELL FOR THE NEXT RUN'],
    ['Spielbereich Denkmal TD2. Bewegen mit WASD oder Pfeiltasten, ausweichen mit Leertaste, Turm bauen mit E, pausieren mit Escape.',
     'Denkmal TD2 game area. Move with WASD or arrow keys, dodge with spacebar, build tower with E, pause with Escape.']
  ];

  var PATTERNS = [
    [/^(\d+) \/ (\d+) TÜRME$/, '$1 / $2 TOWERS'],
    [/^(\d+) FEINDE VERBLEIBEN$/, '$1 ENEMIES REMAINING'],
    [/^(\d+) FEINDE$/, '$1 ENEMIES'],
    [/^WELLE (\d+)$/, 'WAVE $1'],
    [/^WELLE (\d+) STARTEN$/, 'START WAVE $1'],
    [/^BAUPHASE · WELLE (\d+)\/(\d+) BEREIT$/, 'BUILD PHASE · WAVE $1/$2 READY'],
    [/^LAUTSTÄRKE: (\d+) %$/, 'VOLUME: $1 %'],
    [/^TEMPO: (.+)$/, 'SPEED: $1'],
    [/^DEVELOPER-MODUS: (AN|AUS)$/, function (m, p) { return 'DEVELOPER MODE: ' + (p === 'AN' ? 'ON' : 'OFF'); }],
    [/^(TON|STIMME|VOLLBILD|FPS|ITEMDROPS): (AN|AUS)$/, function (m, a, p) {
      var names = { TON: 'SOUND', STIMME: 'VOICE', VOLLBILD: 'FULLSCREEN', FPS: 'FPS', ITEMDROPS: 'ITEM DROPS' };
      return names[a] + ': ' + (p === 'AN' ? 'ON' : 'OFF');
    }],
    [/^GRAFIK: (.+)$/, 'GRAPHICS: $1'],
    [/^KAMERA: (.+)$/, 'CAMERA: $1']
  ];

  // Match whole labels inside generated summaries, longest first, in one pass.
  var labels = Object.assign(Object.create(null), Object.fromEntries(PHRASES), EXACT);
  var alternatives = Object.keys(labels)
    .filter(function (key) { return key.length > 2 && key !== 'DENKMAL'; })
    .sort(function (a, b) { return b.length - a.length; })
    .map(function (key) { return key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
  var fragments = new RegExp('(^|[^a-zA-ZäöüÄÖÜß])(' + alternatives.join('|') + ')(?![a-zA-ZäöüÄÖÜß])', 'g');
  function translate(text) {
    if (!text || typeof text !== 'string') return text;
    var trimmed = text.trim();
    if (!trimmed || !/[a-zA-ZäöüÄÖÜß]/.test(trimmed)) return text;
    if (trimmed in labels) return text.replace(trimmed, labels[trimmed]);
    for (var i = 0; i < PATTERNS.length; i++) {
      if (PATTERNS[i][0].test(trimmed)) {
        text = text.replace(trimmed, trimmed.replace(PATTERNS[i][0], PATTERNS[i][1]));
        break;
      }
    }
    return text.replace(fragments, function (_, prefix, key) { return prefix + labels[key]; });
  }
  window.TD2_TRANSLATE = translate;

  document.title = translate(document.title);
  var meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', translate(meta.getAttribute('content') || ''));

  var ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];
  function translateNode(node) {
    if (node.parentElement?.closest('script,style,#td2LangToggle')) return;
    if (node.nodeType === 3) {
      if (node.parentElement?.closest('.menu-wordmark')) return;
      var t = translate(node.nodeValue);
      if (t !== node.nodeValue) node.nodeValue = t;
      return;
    }
    if (node.nodeType !== 1) return;
    if (node.id === 'td2LangToggle') return;
    for (var i = 0; i < ATTRS.length; i++) {
      var v = node.getAttribute && node.getAttribute(ATTRS[i]);
      if (v) {
        var tv = translate(v);
        if (tv !== v) node.setAttribute(ATTRS[i], tv);
      }
    }
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    var texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    texts.forEach(translateNode);
    if (node.querySelectorAll) {
      node.querySelectorAll('*').forEach(function (el) {
        if (el.id === 'td2LangToggle') return;
        for (var k = 0; k < ATTRS.length; k++) {
          var av = el.getAttribute(ATTRS[k]);
          if (av) {
            var tav = translate(av);
            if (tav !== av) el.setAttribute(ATTRS[k], tav);
          }
        }
      });
    }
  }

  function start() {
    if (!document.body) return;
    translateNode(document.body);
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        if (m.type === 'characterData') translateNode(m.target);
        m.addedNodes && m.addedNodes.forEach(translateNode);
        if (m.type === 'attributes' && m.target.nodeType === 1) {
          var v = m.target.getAttribute(m.attributeName);
          if (v) {
            var tv = translate(v);
            if (tv !== v) m.target.setAttribute(m.attributeName, tv);
          }
        }
      });
    });
    observer.observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ATTRS
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else { start(); }

  /* Canvas text (HUD labels, gate names, boss bars) */
  if (window.CanvasRenderingContext2D) {
    ['fillText', 'strokeText'].forEach(function (method) {
      var original = CanvasRenderingContext2D.prototype[method];
      CanvasRenderingContext2D.prototype[method] = function (text) {
        var args = Array.prototype.slice.call(arguments);
        if (typeof args[0] === 'string') args[0] = translate(args[0]);
        return original.apply(this, args);
      };
    });
    var measure = CanvasRenderingContext2D.prototype.measureText;
    CanvasRenderingContext2D.prototype.measureText = function (text) {
      return measure.call(this, typeof text === 'string' ? translate(text) : text);
    };
  }
  }
})();
