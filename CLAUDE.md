# CrossHabit web: werkafspraken voor Claude

CrossHabit is een rustige habit tracker. Deze repository is de webversie (PWA). De Android-app staat in `Techpainter/crosshabit`.
Web is versie 5.17 en gelijk aan Android 5.14 (31 december 2026); daarvoor liep web voor. Wat nog niet op Android staat, staat in `docs/open-punten.md`. Nieuwe functies komen eerst op web en daarna, na akkoord, op Android.

Eigenaar: Techpainter (GitHub `Techpainter`). Vraag bij twijfel of iets verstandig is eerst aan hem voordat je verdergaat.

## Techniek

- Vite + Preact + TypeScript (strict) met `@preact/signals`. Geen andere UI-bibliotheken.
- Opbouw en modules: zie `ARCHITECTURE.md`. Pure logica staat in `src/core/`, schermen in `src/screens/`, gedeelde onderdelen in `src/ui/`.
- Alle gegevens staan in de browser: in IndexedDB (`crosshabit-data`, sleutel `crosshabit`) met een reservekopie in `localStorage` onder dezelfde sleutel. Er is geen server.
- Het exportformaat is hetzelfde als op Android; houd dat zo.

## Bouwen, testen, publiceren

```bash
npm ci
npx tsc -b
npx vitest run
npx vitest run --config audit/web/vitest.config.ts
npm run build
```

Publiceren na elke commit op `main`:

```bash
git push origin main
scripts/deploy.sh
git push origin gh-pages
```

`scripts/deploy.sh` bouwt, test en zet `dist/` als commit op de branch `gh-pages`. GitHub Pages publiceert die branch op https://techpainter.github.io/crosshabit-web/ (tot de overdracht nog op tkelder.github.io).

## Regels

- Eén commit per onderdeel van een briefing.
- Elke nieuwe tekst in alle vijf talen: nl, en, de, fr, es (`src/i18n/*.json`).
- Respecteer "minder beweging" (prefers-reduced-motion).
- Geen klikanimaties of ripples.
- Geen modelnamen of andere AI-kenmerken in commits, code of documentatie.
- Commits en publicaties altijd op naam van de eigenaar: `git -c user.name=Techpainter -c user.email=Techpainter@users.noreply.github.com commit ...`. Geen andere auteur en geen `Co-Authored-By`- of sessieregels in de commitboodschap.
- Noem in commits, code, documentatie, apptekst en mockups geen andere personen dan de eigenaar. Wensen en specificaties staan op naam van Techpainter. Beroemde personen in de inhoud van de app vallen hier niet onder.
- Teksten in de app: kort en duidelijk, zonder gedachtestreepjes.
- Verander de versie in `package.json` en `WEB_VERSION` in `src/screens/settings-parts.tsx` bij een nieuwe versie.

## Werkwijze en verslag

- Draai voor elke commit beide testsets: `npx vitest run` en de audittests (`npx vitest run --config audit/web/vitest.config.ts`).
- Teksten in vijf talen: bewerk de JSON-bestanden in `src/i18n/` met de hand. Er zijn geen hulpscripts in de repository.
- Testen in de browser: Playwright in Chromium. Er is geen vaste set testgegevens in de repository; maak die zelf.
- Stuur geen persoonlijke gegevens van de eigenaar naar externe diensten.
- Geen concept-pull-requests. Op web werk je direct op `main`.

- Noem na elk onderdeel wat er veranderd is en welke tests echt gedraaid zijn.
- Claim geen browserfix die niet in die browser getest is. In een cloudsessie is alleen Chromium beschikbaar (Playwright); Safari, Firefox en echte telefoons niet.
- Wijk je af van een briefing, zeg dat dan en waarom.

## Ontwerpkeuzes die nergens in een briefing staan

- Er is geen label "Inschatting" meer (21 december); de ingeschatte dagen staan alleen in `famous-days.json` en de documentatie.
- Plakken in Habits: een habit met een naam die al bestaat, wordt niet nog eens toegevoegd.
- Plakken herkent alleen uitgeschreven dagen, geen afkortingen als "ma-vr" ("do" zou botsen met het Engelse woord).
- De balk van Leef vandaag als verdwijnt in Dag als je een andere dag bekijkt.
- Zet je bij een persoon de schakelaar Leef als uit, dan verdwijnt ook de knop "Leef als [naam]" in Dag. De schakelaar blijft aan tot je hem zelf uitzet: zolang hij aan staat begint elke dag als die persoon; "Mezelf" laat hem aan en toont alleen voor die dag je eigen schema.
- De kopjes Gepland, Ongepland, Gedaan en To-do's hebben geen balkje erachter.
- Alle schakelaars zijn 44 bij 26 en grijsblauw (de accentkleur #7895AC), ook bij Leef als.
- In het Nederlands heet de knop ook "Reset app", net als in het Engels.

## Wensen van Techpainter (19 december 2026, nog niet op Android)

- Tab Maand heet Voortgang (Progress). Kopjes Gepland en Ongepland zijn een klokje en een gestippelde cirkel; de naam blijft voor de schermlezer.
- Zoekvelden in Habits en Inspiratie over de hele breedte ("Zoek of voeg een habit toe…", "Zoek of voeg een persoon toe…"); de uitleg over plakken staat klein bovenaan de zoeklijst.
- Geen grijpstipjes: slepen door de rij ingedrukt te houden. Bij sortering Handmatig een korte uitleg tot je één keer gesleept hebt.
- Getypt of geplakt met dagen of een tijd staat meteen in Dag (alleen een tijd = elke dag).
- Habitkaart (versie 25): dicht = icoon (18), naam (15), rechts de eerste twee tijden met "+n" (geen "Vandaag" of "Eenmalig"), een vast v-tje en de agendaknop, 8 px ertussen. Open: doel, tijden als knopjes (tik = dagen van die tijd in de balk, nog een tik = wijzigen, ✕ = weg met Ongedaan, plus = nieuwe tijd), dan de dagen. Het v-tje of de kalenderknop naast sorteren (onthouden in `localStorage` `crosshabit-dagen-open`) laat de kaart open veren: doel, dan de dagen als één balk (één lijn ertussen) met Eenmalig. Niet gekozen = licht met grijze rand, gekozen maar schema uit = heel licht grijsblauw met grijsblauwe rand, actief = lichtgroen met groene rand. Een dag kiezen = meteen actief; geen dagen = niet actief; de min zet uit en onthoudt de dagen. Agendaknop op een rond vlak (lichtgroen/lichtrood): plus = het groene rondje veert met groene lijntjes en wordt na 240 ms rood; min = rustig. Naam wijzigen alleen in Habit bewerken. Groene rand zolang de habit in de agenda staat. Once "klaar" staat in `crosshabit-once`, niet in de export.
- Tijden per dag: in Habit bewerken een tijd aantikken = de dagenrij geldt voor die tijd (nog een tik = tijd wijzigen). Opslag `habits[].timeDays` ({"07:00": [1..5]}); Dag en kaart tonen alleen de tijd van vandaag.
- Zoekveld naast de knoppen (Habits en Inspiratie), "Zoek of voeg toe…"; op een telefoon verschijnt de microfoon pas na een tik in het veld. Hoogstens 3 resultaten; de uitleg over plakken alleen de eerste keer; "al in je lijst" aantikken springt naar de habit of persoon. Met een filter alleen mappen waar iets in staat.
- Inspiratie: geen dagknoppen en geen bewerken bij personen (bekend of eigen); hun dagen bepalen Leef als. Overnemen naar Habits neemt dagen en tijden mee en is meteen actief. Boekenplank met plusje; het vinkje wordt geschreven. Eén persoon tegelijk open. Eigen foto's wisselen zoals bij bekende personen elke 10 minuten en zijn vast te zetten; geen dagdeelwoorden.
- Leef als een bekend persoon (21 december): altijd al zijn habits in Dag, ongeacht de geschatte dagen; die dagen gelden alleen als je een habit overneemt. Eigen personen volgen hun dagen.
- Leef als: alleen de dag van de persoon, geen eigen afspraken en To-do's; onderaan een regel "… vandaag bij Mezelf" die naar Mezelf gaat. Wisselen tussen Mezelf en een persoon in Dag gaat zoals het menu van Apple TV: groepen zakken weg (kleiner, wazig, 420 ms, 50 ms na elkaar), de nieuwe komen van dichterbij binnen met een lichte veer (850 ms, 70 ms na elkaar). Afvinken en terugzetten: eerst 360 ms naar achteren zakken (0,93, licht wazig), dan naar Gedaan of terug.
- Dag: gepland en ongepland hebben een greepje (tik = inklappen, ingedrukt houden = slepen) met het getal rechts; ingeklapt de iconen van de habits. "To-do's" in plaats van "Taken"; deadline met een vlagje; afspraak aantikken = de notities (zonder vergaderlinks, hoogstens twee regels) of "Afspraak uit je agenda, 16:00 tot 17:00".
- Voortgang filtert zoals Habits (filtericoon, chips met kruisje); geen rij Mappen, geen getal op het icoon. Instellingen: Meldingen, Gegevensbeheer en Herstellen inklapbaar, standaard dicht.
- Standaardinhoud herstellen zet bekende personen helemaal terug, ook dagen en tijden, avatar of icoon en gekozen achtergrond; habits die je zelf bij een bekend persoon zette, gaan weg.
- Habit bewerken: schakelaar Gepland in plaats van "Alles uit"; uit = dagen onthouden (grijsblauwe rand); aan zonder ooit een schema = elke dag. Geen categorie meer.
- Categorieën zijn weg uit de app (Instellingen, bewerken, filters). Pauze per map, alleen in Habits (pauze- en afspeelknop, alles grijs). Oude categorieën en hun pauze blijven alleen in de export staan, zodat Android er niet over struikelt; ze verbergen niets meer.
- Voortgang: filter Alles, Actief, Gepauzeerd en mappen; kopbalk in de mapkleur; in de kalender alleen afgevinkt in de mapkleur.
- Dag: naar links vegen haalt een habit alleen uit die dag. Nu-lijn ("Nu 13:00") tussen de geplande regels. To-do's met een tijd staan tussen de geplande habits (chip To-do, kleinere tekst); de plek volgt alleen uit de tijd (klokje met plus). Deadline voor to-do's, rood als hij voorbij is.
- Op een achtergrondfoto: alle kaarten (ook habits met mapkleur en personen) volgen de schuif "Kaarten en balkjes"; alles wat half doorzichtig is, krijgt 5 px blur; bovenaan loopt de achtergrondkleur zacht over in de foto achter datum en tabs (geen blur achter de tabs).
- Personen: tik op de avatar om een icoon te kiezen; wat je het laatst kiest (avatar of icoon) staat op de kaart.
- Agenda: afspraken uit een .ics-bestand (Instellingen), alleen lezen, in `localStorage` onder `crosshabit-agenda`, niet in de export. Op Android later live meelezen met toestemming.
- Nieuwe velden in de export (Android moet ze lezen en bewaren): `folders[].paused`, `tasks[].deadline`, `persons[].iconFirst`, `habits[].timeDays`.

## Avatars

- De 502 rolmodellen hebben een avatar in `public/avatars/` (webp, bestandsnaam is de naam van de persoon). Waterverf, gemaakt met Gemini.
- Licentie CC0, zie `AVATARS-LICENSE.md`. Wie een avatar weg wil hebben, opent een issue in `Techpainter/crosshabit`; de avatar gaat er in de volgende versie uit.
- Levende personen krijgen een avatar zonder gezicht: alleen motieven uit hun vak, in dezelfde stijl. Overleden personen mogen een portret hebben.
- Nieuwe of vervangen avatars in dezelfde stijl, zonder logo's, merken, emblemen, teamwapens, rugnummers, bekers of beelden, figuren uit boeken, strips of films, kopieën van kunstwerken of tekst.
- Bestandsnamen blijven gelijk. Vervang een avatar in beide apps.

## Achtergronden van bekende personen

- In `public/imageviewer/img/`. Per persoon een rij liggende beelden (tablet en computer, 1200 hoog, met focus links, midden of rechts) en een rij staande (telefoon, 1080 en 1440 breed), elk in een vaste volgorde. De rijen en focus staan in `scripts/backgrounds.json`; `python3 scripts/build-backgrounds.py --bron MAP` maakt daaruit de beelden, `src/core/famous-bg.ts` en `public/imageviewer/manifest.json`, en haalt ongebruikte beelden weg.
- Bekende personen wisselen elke 10 minuten van beeld, op de klok (:00, :10, :20 ...), in die volgorde. In de persoonskaart kun je zelf een beeld aantikken; dat blijft 10 minuten staan, daarna wisselt het weer op de klok. Een tweede tik op het huidige beeld zet het vast tot middernacht (speldje, "vast"; bewaard in `localStorage` onder `crosshabit-achtergrond-vast`, niet in de export); nog een tik maakt het los. Geen tekst "Vergrendeld" en geen slotje. Eigen personen houden hun foto per dagdeel.
- Gemaakt met Gemini. Licentie CC0, zie `BACKGROUNDS-LICENSE.md`; verwijderen op verzoek.
- Overleden personen mogen met gezicht. Levende personen alleen zonder zichzelf: Murakami (21 december 2026) heeft vier beelden van plekken en zijn werkkamer, zonder gezicht en zonder figuur die hem voorstelt. Beeld 4 is de versie "fix": zonder merkteken op de schoenen en met een eigen platenhoes.
- Einstein en Dalí blijven met gezicht, ook al worden voor hun portret in sommige landen nog rechten geclaimd.
- Geen logo's, merknamen, emblemen of kopieën van beschermde kunstwerken.
- Armstrong heeft echte NASA-foto's (AS11-40-5878, AS11-40-5927, AS11-44-6550). NASA-foto's zijn vrij; noem NASA als bron, gebruik geen foto's met het NASA-logo en suggereer geen steun van NASA.

## Achtergrond

- Alle eerdere briefings staan in `docs/briefings/`, op datum. De laatste is `2026-12-14-crosshabit-web-fixes-claude-code4.md`.
- Open punten bij de overdracht staan in `docs/open-punten.md`.
- De bronnen voor de dagen van beroemde personen staan in `docs/beroemde-personen-dagen-inschatting.md`.

## Fase 4 (web, 20 december 2026)

- W-06: het script is in stukken verdeeld (`vite.config.ts`, `manualChunks`): `lib` (bibliotheken), `texts` (de vijf talen), `content` (citaten, bekende personen, oude doelen) en de app zelf. Geen stuk is groter dan 500 kB.
- W-07: de service worker bewaart elke getoonde afbeelding (avatars, achtergronden van bekende personen) zodat ze offline werken; offline krijgt een afbeelding een fout en nooit de startpagina. Alleen een paginaverzoek valt terug op de app.
- W-08: `scripts/deploy.sh` publiceert de losse achtergrond-viewer (`public/imageviewer/index.html` en `manifest.json`) niet meer; de beelden zelf wel. De staande beelden van 1440 breed blijven: die zijn voor hoge schermen.
- W-14: `src/core/model.ts` is opgesplitst in `model-base.ts` (vaste waarden en hulpjes), `model-entities.ts` (de klassen) en `model.ts` (Db). `model.ts` geeft alles door, dus imports blijven `from '../core/model'`.
- W-03 (21 december): de gegevens staan in IndexedDB (`src/core/idbstore.ts`). Bij het starten wordt alles in het geheugen geladen; opslaan gebeurt op de achtergrond, en bij het sluiten of wegklikken van de pagina meteen. Elke opslag gaat ook naar `localStorage` met een volgnummer (`crosshabit-volgnummer`); bij het starten wint de nieuwste kopie, en bij hetzelfde volgnummer maar andere inhoud wint `localStorage`. Past de reserve niet meer, dan gaat de oude reserve weg. De eerste keer komen de gegevens uit `localStorage` over; daar wordt niets gewist. Zonder IndexedDB werkt alles zoals vroeger in `localStorage`. Kleine instellingen (thema, agenda, Once, hints) blijven in `localStorage`.
- Zomertijd: `src/core/dst.test.ts` test de wissels van 29 maart en 25 oktober 2026 (gat, dubbel uur, daglengte, habits, agenda, New York).
- Versie: de webversie heeft geen eigen nummer; onderaan Instellingen staat "CrossHabit Web · <datum van de build>" (`__BUILD_DATE__` in `vite.config.ts`). Alleen Android heeft een versienummer (`versionName` in `app/build.gradle.kts`).

## 5.17 (web, 31 december 2026, gelijk aan Android 5.14)

- Glas: alleen wazig (`--frost`, geen tint), dicht tot de onderkant van de tabbalk en daarna 6 px zacht klaar; tijdens zoeken tot net onder de zoekbalk. Kaarten gebruiken dezelfde blur.
- Teksten op de foto: `bg-dark-page` (licht, helderheid onder 0,64), `bg-light-page` (donker, boven 0,58) en `cards-flip` (kaarten zelf te donker of te licht); `.onphoto` zet `--ink` en `--muted` voor alles erin. Bij verschijnen of verdwijnen van de foto 0,9 s fade (`photo-fade`).
- De kaarten worden in hetzelfde tempo als de foto dicht of doorzichtig (`bgShown`).
- Tabs en bovenkant vastzetten: per apparaat in `localStorage` onder `crosshabit-vast` (`0` = uit), niet in de export; `html.unpinned`.
- De zoekrij blijft alleen staan zolang je zoekt (`html.search-holds`).
- Theatermaskers in de bovenbalk (`MasksButton`); Leef als als matglazen pil (`PersonaBar`); de knoppen Mezelf en Leef als zijn weg.
- Voortgang: alleen habits die ooit zijn afgevinkt (`Db.everTicked`); de lege kaart en het kopje Nog nooit afgevinkt.
- Achtergronden van een bekend persoon: in Persoon bewerken staan de meegeleverde foto's (hoogstens vier) in de vier vakjes. Een eigen foto in een vakje gaat voor; een meegeleverde foto weghalen bewaart dit apparaat in `localStorage` onder `crosshabit-achtergrond-weg` (niet in de export); "Meegeleverde foto's terugzetten" zet ze terug. Reset en Standaardinhoud herstellen wissen die keuze. De rij die elke 10 minuten wisselt, is die van de vier vakjes (`personRow`).
- Niet overgenomen: de gelijke knoppen bij meldingen (alleen Android: toestemming en systeeminstellingen).
