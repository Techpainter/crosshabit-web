# Open punten bij de overdracht (14 december 2026)

Stand: web 5.15, Android 5.9.

## Android loopt achter op web

Web 5.10 tot en met 5.15 zijn bewust nog niet naar Android gebracht: Rik bepaalt welke onderdelen overgaan. De lijst van webcommits sinds Android 5.9: `git log --oneline 452435d..HEAD`. Daarbij in elk geval:

- de migratie `famousDays1412`: nieuwe dagen voor de habits van beroemde personen (`src/core/famous-days.json`, `migrateFamousDays()` in `src/core/model.ts`);
- het label "inschatting" bij geschatte dagen;
- plakken van meerdere regels in het zoekveld van Habits en Inspiratie (`src/core/habitimport.ts`, `src/ui/importfield.tsx`).

Android `main` staat op 5.9 (`release-5.9` is samengevoegd). De releases 5.8 en 5.9 moeten nog met de hand op GitHub worden aangemaakt.

## Vragen die nog openstaan

- De melding `import_done` bevat een gedachtestreepje uit de briefing ("Toegevoegd – personen: 2"). Liever zonder?
- Taken hebben al een dag. Is er daarnaast een aparte deadline nodig?
- Bron voor de foto van Einstein (Wikimedia was vanuit de cloudsessie niet bereikbaar).
- Punt 41 van de laatste briefing: is met de blauwe stip de stip bij het sorteericoon bedoeld? Die verschijnt als je niet de standaardsortering gebruikt.
- Punt 24 ontbreekt in de laatste briefing.

## Niet getest

Alleen Chromium is gebruikt. Firefox, Safari, DuckDuckGo en een echte telefoon zijn niet getest.
