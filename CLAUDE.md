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
- Zet je bij een persoon de schakelaar Leef vandaag als uit, dan verdwijnt ook de knop "Leef als [naam]" in Dag.
- De kopjes Gepland, Ongepland, Gedaan en To-do's hebben geen balkje erachter.
- Schakelaars in Instellingen zijn 44 bij 26 en hebben de accentkleur.
- In het Nederlands heet de knop ook "Reset app", net als in het Engels.

## Avatars

- De 502 rolmodellen hebben een avatar in `public/avatars/` (webp, bestandsnaam is de naam van de persoon). Waterverf, gemaakt met Gemini.
- Licentie CC0, zie `AVATARS-LICENSE.md`. Wie een avatar weg wil hebben, opent een issue in `Techpainter/crosshabit`; de avatar gaat er in de volgende versie uit.
- Levende personen krijgen een avatar zonder gezicht: alleen motieven uit hun vak, in dezelfde stijl. Overleden personen mogen een portret hebben.
- Nieuwe of vervangen avatars in dezelfde stijl, zonder logo's, merken, emblemen, teamwapens, rugnummers, bekers of beelden, figuren uit boeken, strips of films, kopieën van kunstwerken of tekst.
- Bestandsnamen blijven gelijk. Vervang een avatar in beide apps.

## Achtergronden van bekende personen

- In `public/imageviewer/img/`, per persoon vier beelden (staand voor telefoon, liggend voor tablet en computer). `src/core/famous-bg.ts` wordt gemaakt met `node scripts/gen-backgrounds.mjs` uit `public/imageviewer/manifest.json`.
- Gemaakt met Gemini. Licentie CC0, zie `BACKGROUNDS-LICENSE.md`; verwijderen op verzoek.
- Alleen overleden personen. Murakami is er daarom uit (18 december 2026).
- Einstein en Dalí blijven met gezicht, ook al worden voor hun portret in sommige landen nog rechten geclaimd.
- Geen logo's, merknamen, emblemen of kopieën van beschermde kunstwerken. Nog te vervangen: Dalí 1 staand (schilderij op de ezel) en Dalí 2 liggend en 4 staand (smeltende klokken). Beethoven 4 (merknaam op de piano) bewerkt Techpainter zelf.
- Armstrong krijgt echte NASA-foto's in plaats van AI-beelden. NASA-foto's zijn vrij; noem NASA als bron, gebruik geen foto's met het NASA-logo en suggereer geen steun van NASA.

## Achtergrond

- Alle eerdere briefings staan in `docs/briefings/`, op datum. De laatste is `2026-12-14-crosshabit-web-fixes-claude-code4.md`.
- Open punten bij de overdracht staan in `docs/open-punten.md`.
- De bronnen voor de dagen van beroemde personen staan in `docs/beroemde-personen-dagen-inschatting.md`.
