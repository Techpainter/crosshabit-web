# CrossHabit web: werkafspraken voor Claude

CrossHabit is een rustige habit tracker. Deze repository is de webversie (PWA). De Android-app staat in `Techpainter/crosshabit`.
Web loopt voor: web is versie 5.16, Android 5.11. Wat nog niet op Android staat, staat in `docs/open-punten.md`. Nieuwe functies komen eerst op web en daarna, na akkoord, op Android.

Eigenaar: Techpainter (GitHub `Techpainter`). Vraag bij twijfel of iets verstandig is eerst aan hem voordat je verdergaat.

## Techniek

- Vite + Preact + TypeScript (strict) met `@preact/signals`. Geen andere UI-bibliotheken.
- Opbouw en modules: zie `ARCHITECTURE.md`. Pure logica staat in `src/core/`, schermen in `src/screens/`, gedeelde onderdelen in `src/ui/`.
- Alle gegevens staan in de browser (`localStorage`, sleutel `crosshabit`). Er is geen server.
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

- Het label "Inschatting" staat alleen bij de habits van personen in Inspiratie, niet in Dag.
- Plakken in Habits: een habit met een naam die al bestaat, wordt niet nog eens toegevoegd.
- Plakken herkent alleen uitgeschreven dagen, geen afkortingen als "ma-vr" ("do" zou botsen met het Engelse woord).
- De balk van Leef vandaag als verdwijnt in Dag als je een andere dag bekijkt.
- Zet je bij een persoon de schakelaar Leef als uit, dan verdwijnt ook de knop "Leef als [naam]" in Dag. De schakelaar blijft aan tot je hem zelf uitzet: zolang hij aan staat begint elke dag als die persoon; "Mezelf" laat hem aan en toont alleen voor die dag je eigen schema.
- De kopjes Gepland, Ongepland, Gedaan en To-do's hebben geen balkje erachter.
- Alle schakelaars zijn 44 bij 26 en grijsblauw (de accentkleur #7895AC), ook bij Leef als.
- In het Nederlands heet de knop ook "Reset app", net als in het Engels.

## Wensen van Job (19 december 2026, nog niet op Android)

- Tab Maand heet Voortgang (Progress). Kopjes Gepland en Ongepland zijn een klokje en een gestippelde cirkel; de naam blijft voor de schermlezer.
- Zoekvelden in Habits en Inspiratie over de hele breedte ("Zoek of voeg een habit toe…", "Zoek of voeg een persoon toe…"); de uitleg over plakken staat klein bovenaan de zoeklijst.
- Geen grijpstipjes: slepen door de rij ingedrukt te houden. Bij sortering Handmatig een korte uitleg tot je één keer gesleept hebt.
- Getypt of geplakt met dagen of een tijd staat meteen in Dag (alleen een tijd = elke dag).
- Habitkaart (Jobs specificatie, ronde 2): zeven tikbare dagknoppen en Once op één regel. Grijs = niet gekozen, lichtblauw = gekozen (schema uit), lichtgroen = in de agenda. Ze bewerken hetzelfde schema als Habit bewerken. Bij een actief schema werkt een tik meteen; zonder dagen gaat het schema uit. Agendaknop: + zet het schema aan (geen dagen = elke dag; staat Once klaar, dan ook eenmalig vandaag), − zet het uit en onthoudt de dagen; tooltip "Schema activeren"/"Schema deactiveren". Once staat er alleen als vandaag geen gekozen dag is, verandert het schema nooit en geldt alleen vandaag; "klaar" (blauw) staat in `localStorage` onder `crosshabit-once`, niet in de export. Bij een actief schema wordt Once meteen groen. Dikke groene rand zolang de habit in de agenda staat. Knopjes 20 bij 18, tikvlak groter; icoon 18 pixels.
- Inspiratie: ook de dagen van de habits van een persoon zijn tikbaar (groen bij Leef als voor die persoon, anders lichtblauw, geen Once). Leef als toont alleen de habits op hun dagen. Geplakte habits bij een bestaande persoon komen op tijd ertussen; zonder tijd achteraan.
- Standaardinhoud herstellen zet bekende personen helemaal terug, ook dagen en tijden, avatar of icoon en gekozen achtergrond; habits die je zelf bij een bekend persoon zette, gaan weg.
- Zoeken: hoogstens 3 resultaten; de uitleg over plakken alleen de eerste keer (per veld, per apparaat).
- Habit bewerken: schakelaar Gepland in plaats van "Alles uit"; uit = dagen onthouden (grijsblauwe rand); aan zonder ooit een schema = elke dag. Geen categorie meer.
- Categorieën zijn weg uit de app (Instellingen, bewerken, filters). Pauze per map, alleen in Habits (pauze- en afspeelknop, alles grijs). Oude categorieën en hun pauze blijven alleen in de export staan, zodat Android er niet over struikelt; ze verbergen niets meer.
- Voortgang: filter Alles, Actief, Gepauzeerd en mappen; kopbalk in de mapkleur; in de kalender alleen afgevinkt in de mapkleur.
- Dag: naar links vegen haalt een habit alleen uit die dag. Nu-lijn ("Nu 13:00") tussen de geplande regels. To-do's met een tijd staan tussen de geplande habits (chip To-do, kleinere tekst); de plek volgt alleen uit de tijd (klokje met plus). Deadline voor to-do's, rood als hij voorbij is.
- Op een achtergrondfoto: geen balk achter de groepskoppen van Dag (wel een zachte rand), en een lichte blur achter kaarten en balken.
- Personen: tik op de avatar om een icoon te kiezen; wat je het laatst kiest (avatar of icoon) staat op de kaart.
- Agenda: afspraken uit een .ics-bestand (Instellingen), alleen lezen, in `localStorage` onder `crosshabit-agenda`, niet in de export. Op Android later live meelezen met toestemming.
- Nieuwe velden in de export (Android moet ze lezen en bewaren): `folders[].paused`, `tasks[].deadline`, `persons[].iconFirst`.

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
- Alleen overleden personen. Murakami is er daarom uit (18 december 2026).
- Einstein en Dalí blijven met gezicht, ook al worden voor hun portret in sommige landen nog rechten geclaimd.
- Geen logo's, merknamen, emblemen of kopieën van beschermde kunstwerken.
- Armstrong heeft echte NASA-foto's (AS11-40-5878, AS11-40-5927, AS11-44-6550). NASA-foto's zijn vrij; noem NASA als bron, gebruik geen foto's met het NASA-logo en suggereer geen steun van NASA.

## Achtergrond

- Alle eerdere briefings staan in `docs/briefings/`, op datum. De laatste is `2026-12-14-crosshabit-web-fixes-claude-code4.md`.
- Open punten bij de overdracht staan in `docs/open-punten.md`.
- De bronnen voor de dagen van beroemde personen staan in `docs/beroemde-personen-dagen-inschatting.md`.
