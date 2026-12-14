# CrossHabit web (5.14): fixes voor Claude Code

Versie 3 (14 dec 2026), bijgewerkt op basis van de echte code.

Wat is nieuw sinds versie 2: K10 is besloten (kalender met stip), punt 37 is onderbouwd met bronnen (zie `beroemde-personen-dagen-inschatting.md` en `beroemde-personen-dagen.json`) en de inschattingen worden gezaaid met een zichtbare markering en er is een nieuw punt 45 (tekst plakken om meteen veel personen en gewoonten toe te voegen, in Inspiratie en in de Habits-tab).

## 0. Welke repo

- **Web (hier fixen):** `tkelder/crosshabit-web`, versie 5.14, laatste commit 13 dec 2026. De repo verhuist naar `Techpainter/crosshabit-web`. Dezelfde code, dus gebruik de Techpainter-versie zodra de overdracht klaar is. Live-adres straks: https://techpainter.github.io/crosshabit-web/
- **Android (later):** `Techpainter/crosshabit`, versie 5.7, laatste commit 10 dec. Dit is **achter** op de web (5.14 is een port van Android 5.8). Voordat de Android-fixes gedaan worden, moet de Android-repo eerst bijgewerkt worden naar de nieuwste code. Dat is een aparte taak.

## 1. Werkwijze

1. Lees eerst `ARCHITECTURE.md` in de root van de repo. Daar staan de mappenstructuur, de afspraken en de regel dat de Android-code de bron van waarheid is voor gedrag.
2. Draai `npm install`, `npm test` en `npm run build` voordat je iets wijzigt. Alle tests moeten slagen. Anders eerst die breuk oplossen en apart committen.
3. Werk per sectie in deze briefing. Eén commit per sectie.
4. Per punt: zoek het bestand op, reproduceer of schrijf een test in `src/**/*.test.ts`, pas de fix toe, en check het criterium "Klaar als".
5. Teksten altijd via i18n. Nieuwe of gewijzigde sleutels in alle vijf de JSON-bestanden (`src/i18n/`: nl, en, de, fr, es).
6. Respecteer `prefers-reduced-motion`. Geen klik-animaties of ripples (zie ARCHITECTURE.md).
7. Onderdelen die volgens de code al bestaan, niet opnieuw bouwen. Wijzig alleen wat het criterium niet haalt.

## 2. Statusoverzicht

De code laat zien dat een deel van de lijst al is aangepakt in 5.14, bijvoorbeeld de afvinkanimatie en het theater-icoon. De video is van build 5.14, dus wat in de video misgaat, zit in de huidige code. Claude Code moet de status per punt eerst verifiëren.

- **Open (in code bevestigd):** 4, 13, 27, 30, 42. Ook 9, 10, 11 en 43 lijken open. Video en code zijn het daarover eens.
- **Deels gedaan:** 1 (animatie bestaat, maar er blijft een lege kaart staan en de tellers lopen even uit de pas).
- **Waarschijnlijk gedaan in 5.14:** 28 en 29 (theater-icoon is alleen status volgens commentaar in `people.tsx`).
- **Nieuw:** 45 (personen met gewoonten importeren door te plakken). Nog niet gebouwd.
- **Besloten:** K10 (icoon bij "Tomorrow" wordt de kalender met stip).
- **Verifiëren:** alle andere punten. Claude Code moet op de actuele build testen en beslissen.

## 3. Fixes, met bestanden

### A. Gedrag bij afvinken en lijsten

**1. Afvinken: animatie.** Status: deels gedaan (`src/screens/today.tsx` rond regel 284–393, `donemove.test.ts`). In de video (build 5.14) blijft tijdens de animatie een lege witte kaart staan, en de tellers van Scheduled en Done lopen even uit de pas. De fix is het sluiten van die ruimte (de FLIP-animatie van de rijen die achter de verdwenen rij aanschuiven).
- Klaar als: afvinken van item 2 van 5 laat de rest zonder sprong en zonder lege kaart omhoog schuiven.

**2. Opnieuw toevoegen van een gedane habit.** Verifiëren in `src/screens/habits.tsx` en `src/ui/habit.tsx`. Zoek naar de voorwaarde die de knop uitschakelt of de plus/min-keuze bepaalt. Die moet op "staat nu in Dag" steunen, niet op "is ooit afgevinkt".
- Klaar als: een habit uit Gedaan kan weer aan Dag worden toegevoegd, en de knop toont plus.

**3. Scrollpositie.** Verifiëren. Er is geen per-tab scrollgeheugen gevonden in `src/`. Vermoedelijk verliest de tab de scrollpositie omdat de inhoud opnieuw wordt opgebouwd. Oplossing: bewaar `scrollY` per tab in `Ui` (`src/state.ts`) en herstel die bij terugkeer. Bij toevoegen via het zoekveld geen scroll naar boven.
- Klaar als: scroll naar onder in Inspiratie, wissel naar Habits en terug: je staat nog onderaan. Een persoon toevoegen laat de lijst staan.

**4. "No habit found for …" verwijderen.** Status: **open**. Komt voor in `src/screens/habits.tsx` regel 111 en `src/screens/month.tsx` regel 184, via de sleutel `no_habit_found_for_0` in alle vijf de JSON-bestanden.
- Oplossing: verwijder de twee `<Muted … tr('no_habit_found_for_0')>`-regels en de sleutel uit de vijf JSON-bestanden. Controleer dat er geen andere verwijzing is (`grep -rn no_habit_found`).
- Klaar als: de tekst komt niet meer voor in `src/` of `i18n/`.

**5. Zwart vlak bij slepen in DuckDuckGo op Pixel.** Verifiëren. In `src/ui/ui.css` regel 47 staat `overscroll-behavior-y: none` op `html`. De achtergrond staat op `html` en niet op `body`. Test op een Pixel met DuckDuckGo en met Chrome. Als het effect blijft, zet de achtergrondkleur op `body` en `html` en controleer of de drag-handle `touch-action: none` heeft (zie `reorder.tsx` regel 100, dat is al zo ingesteld).
- Klaar als: geen zwart vlak bij slepen in DuckDuckGo op Pixel.

**6. Handgeschreven tekst afgesneden.** Verifiëren. Lettertype Caveat (`public/fonts/caveat.ttf`). Zoek in `ui.css` naar vaste `height`, `line-height` of `overflow: hidden` op de titels van taken en habits in Dag.
- Oplossing: geen vaste hoogte, `line-height` ten minste 1,3, en voldoende padding.
- Klaar als: een titel met hoge letters en staarten (bijvoorbeeld "gjpy") is volledig zichtbaar.

**7. Blauwe rand blijft na min.** Verifiëren in `habits.tsx`. De rand hoort af te hangen van de planning voor vandaag, niet van een losse state of hover.
- Klaar als: min verwijdert de rand in dezelfde render.

**8. Zoeken in Personen klapt alles open.** Verifiëren in `src/screens/people.tsx` en `src/core/personsearch.ts`. Zoeken mag resultaten tonen, maar mag `open` niet op `true` zetten voor niet-open personen.
- Klaar als: zoeken laat dichte personen dicht en open personen open.

### B. Dagoverzicht (tab Day)

**9. Lichte balk achter "Live today as".** Status: **open** (zichtbaar in de video). Bron: de banner in `src/screens/today.tsx`. Verwijder de achtergrond en padding van de wrapper. Avatar ongeveer 20% groter.
- Klaar als: de achtergrondfoto is zichtbaar tot aan de rand van de banner.

**10. Schakelknop valt buiten de knop.** Status: **open** (video). Waarschijnlijk krimpt de tekst niet of is `min-width` of `box-sizing` niet ingesteld op `.btn` of de knop in `ui.css`.
- Klaar als: met lange namen ("Charles Darwin", "Benjamin Franklin") blijft het pijltje binnen de knop.

**11. Groene pil ontbreekt bij "today only".** Status: **open** (video). Gebruik dezelfde pil-component als bij "+ today". Niet kopiëren.
- Klaar als: beide labels tonen dezelfde groene pil.

**12. Ronde hoeken op de achtergrondfoto.** Verifiëren. Zoek naar `border-radius` op de foto-container in `ui.css` en `today.tsx`.
- Klaar als: de foto heeft rechte hoeken, of de ronde hoeken zijn bewust gekozen en benoemd.

**13. Witte tekst met schaduw op licht.** Status: **open**. `src/ui/ui.css` regel 571: `html.has-bg .onbg … { color: #FFFFFF !important; text-shadow: … }`. Het effect is dat de tekst altijd wit wordt en een schaduw krijgt, ook op lichte achtergronden.
- Oplossing: verwijder de `text-shadow`. Maak één functie `textOn(background)` (bijvoorbeeld in `src/ui/theme.ts`) die op basis van relatieve luminantie zwart of wit kiest. Gebruik WCAG 4,5:1 als grens. Zet een egale scrim onder de tekst met vaste dekking, zodat het contrast voorspelbaar is.
- Klaar als: op Dag, Habits, Maand en Inspiratie haalt de tekst minimaal 4,5:1. Geen `text-shadow` meer in `ui.css`.

**14. Pulserende indicator staat los van de avatar.** Verifiëren in de avatar-component (`src/screens/avatar.tsx` of `src/ui/persona.tsx`). Zet de puls als absoluut element op de avatar-wrapper, met `border-radius: 50%`, `scale` van 1 naar ongeveer 1,3 en afnemende opacity.
- Klaar als: de puls begint op de avatarrand.

**15. Foto's niet even groot.** Verifiëren in `src/core/backgrounds.ts`, `src/core/famous-bg.ts` en `src/screens/bg-editor.tsx`. Gebruik `object-fit: cover` en een vaste aspect-ratio voor alle thumbnails.
- Einstein-foto: status **open**. Vervang door een historische foto met duidelijke licentie (publiek domein of Creative Commons). Vermeld de bron in de data of in een opmerking. Geen gegenereerde of bewerkte afbeeldingen.
- Klaar als: alle foto's zijn even groot en de Einstein-foto heeft een gedocumenteerde bron.

**16. Stippel- en grab-puntjes zichtbaar.** Verifiëren in `today.tsx` en `reorder.tsx`. De handle moet blijven werken, maar zonder zichtbare puntjes. Icoon en tekst terug naar links.
- Klaar als: titel staat links, en vegen naar links en rechts werkt nog.

### C. Personen (tab Inspiratie)

**17. Icoon van een persoon opent niets.** Verifiëren in `src/screens/people.tsx` en `src/screens/avatar.tsx`. Koppel de klik aan de bestaande icon-picker, niet aan een nieuwe.
- Klaar als: tikken op het icoon opent de picker en de keuze wordt opgeslagen.

**18. Nieuwe personen onderaan.** Status: waarschijnlijk **open**. `src/core/model.ts` gebruikt `this.persons.push(p)` (regel 604). Verifiëren in `src/screens/person-add.tsx` en `src/core/store.ts`. Nieuwe personen moeten vooraan (`unshift`).
- Klaar als: een nieuwe persoon staat na toevoegen bovenaan, en ook na herladen.

### D. Habits (tab Habits)

**19. Blauwe rand ontbreekt.** Verifiëren. Dezelfde bron als punt 7. Rand = habit staat in Dag.
- Klaar als: habit in Dag heeft rand, habit niet in Dag heeft geen rand.

**20. Icoon opent color-picker en heeft rondje.** Verifiëren in `src/screens/habits-edit.tsx` en `src/ui/habit.tsx`. Verwijder de handler en het rondje. Het datamodel mag ongewijzigd blijven.
- Klaar als: tikken op het icoon doet niets en er is geen rondje.

**21. Nieuwe habits onderaan.** Verifiëren. Ongesorteerd is al altijd bovenaan (`src/core/store.ts` regel 160), en de open-state van de map bestaat (`habits.tsx` regel 91). Zet nieuwe habits bovenaan in Ongesorteerd en open de map bij toevoegen.
- Klaar als: nieuwe habit staat bovenaan en is zichtbaar, ook als Ongesorteerd dicht was.

**22. Tekst selecteerbaar.** Deels gedaan. `ui.css` regel 57 en 63 zetten `user-select: none` op knoppen, `.tap` en `.nosel`. Verifiëren of habitkaarten de klasse `.nosel` gebruiken. Zoekvelden niet raken.
- Klaar als: lang indrukken op een habit-tekst opent geen selectiemenu.

**23. Smiley- en plus-icoontjes in categorie-selector.** Verifiëren in `habits-edit.tsx` en `src/ui/fields.tsx`.
- Klaar als: alleen categorienamen zichtbaar.

### E. Maand (tab Month)

**24.** Ontbreekt op de lijst. Zie vragen.

**25. Pil met kruisje onder de zoekbalk.** Verifiëren in `src/screens/month.tsx` rond regel 229 (`mlegend-chips`, `fchip`). Verwijder de chip-weergave, niet de filterlogica.
- Klaar als: gekozen categorie of map verschijnt niet als pil met kruisje. De rij Folders blijft.

**26. Lijst verspringt bij aanvinken in de selector.** Verifiëren. Maak van de selector een vast paneel of overlay, zodat de lijst niet meebeweegt.
- Klaar als: aanvinken verandert de positie van de lijst niet.

**27. Witte tekst op licht ("Ticked off…" en "Folders").** Status: **open**. Zelfde oorzaak als punt 13. Gebruik `textOn(background)`.

**K3. Geen kalender zichtbaar.** Status: **open** (video). In `month.tsx` is de maandtitel zichtbaar, maar het dagraster niet. Controleer het raster in `src/core/calendar.ts` en de render in `month.tsx`. Wellicht hoogte 0 of verborgen onder de zoekbalk.
- Klaar als: onder "December 2026" staat een zichtbaar raster, of de kalender is bewust verwijderd en de keuze is benoemd.

### F. Theater-icoon bij beroemde personen

**28. Klikbaar.** Waarschijnlijk gedaan (commentaar in `people.tsx` regel 223: "alleen een status"). Verifiëren dat er geen klik-handler meer is.
- Klaar als: tikken op het icoon doet niets.

**29. Icoon in een rondje.** Waarschijnlijk gedaan. Verifiëren: groen gevuld als aan, grijs omlijnd als uit, zonder knop.
- Klaar als: alleen het masker, groen of grijs.

### G. To-do's

**30. Tekst "Add to-do" naast de plus.** Status: **open**. `src/screens/tasks.tsx` regel 83 toont `tr('add_to_do')` naast `PlusMark`.
- Oplossing: verwijder de `<span>` en zet `aria-label={tr('add_to_do')}` op de knop.
- Klaar als: alleen het plusje is zichtbaar.

**31. Plus niet uitgelijnd met de vinkjes.** Verifiëren in `tasks.tsx`. Gebruik dezelfde kolombreedte en midden.
- Klaar als: de middellijnen liggen op één verticale lijn.

**32. Due date.** Status: **open** voor een datum. In `src/core/model.ts` regel 390 heeft een taak `dueTime` (tijd "HH:mm"), maar geen datum. Voeg `dueDate` toe (yyyy-MM-dd, optioneel). Let op: to-do's met een tijd zijn eenmalig. Verifiëren hoe de Dag-keuze "Day / Today" in `tasks.tsx` dat nu doet.
- Klaar als: een to-do kan een datum krijgen en die wordt opgeslagen en getoond. Export/import blijven werken (zelfde JSON-formaat als Android, `store.ts`).

### H. Tabs en Instellingen

**33. Blauw streepje zichtbaar als Instellingen open is.** Verifiëren in `app.tsx` en de tab-component. Geen actieve tab als Instellingen open is.
- Klaar als: geen streepje onder de tabs in Instellingen.

**34. Categorie-instellingen op de verkeerde plek.** Verifiëren in `src/screens/settings.tsx` en `settings-parts.tsx`. Verplaats naar direct onder Taal.
- Klaar als: de volgorde klopt en de opslag van categorieën werkt nog.

**35. Kaart "Personalise the look" te groot.** Verifiëren in `settings-parts.tsx`. Verminder padding, lettergrootte en afbeeldingsgrootte.

### I. Beroemde personen en eigen schema

**36. Animatie bij wisselen.** Verifiëren in `src/core/backgrounds.ts` en `src/screens/today.tsx`. Doel: cross-dissolve van ongeveer 700 ms, zoom van 1,04 naar 1, habitkaarten faden in met 40 ms vertraging per kaart. Bij reduced motion alleen de cross-dissolve.

**37. Dagen van beroemde personen.** Verifiëren in `src/assets/rolemodels.json` en `src/core/rolemodels.ts`. Besluit van de gebruiker (14 dec): alle dagen worden gezaaid, ook de inschattingen, maar wat niet gedocumenteerd is wordt zichtbaar gemarkeerd als inschatting. Dit vervangt de eerdere regel "zonder bron geen dagen". De tijd blijft aanpasbaar.
- De bronnen zijn opgezocht op 14 dec. Gebruik `beroemde-personen-dagen.json`: dat bevat 143 gewoonten met `days` (1 = maandag), `certainty` (`documented`: 28, `likely`: 21, `estimate`: 94), waar bekend `sources` (alle bronnen) en alleen bij `documented` ook `sourceUrl` (de beste bron). Neem `days`, `certainty` en `sourceUrl` over in de seed-laag (`src/core/content.ts`, het veld voor standaarddagen) en in het model.
- Markering in de UI: bij `likely` en `estimate` toont de app naast de dagen een klein, duidelijk label "Inschatting" (één label voor beide, want in beide gevallen zijn de dagen niet vastgelegd). Bij `documented` staat geen label. Tikken op het label toont een korte uitleg. Het label verdwijnt zodra de gebruiker de dagen van die gewoonte zelf aanpast. Verifieer waar dagen nu getoond worden (de gewoonten van een beroemd persoon in Inspiratie, en in Dag onder "Leef vandaag als") en zet het label overal waar de dagen staan.
- Nieuwe i18n-sleutels (alle vijf de talen):

| Sleutel | nl | en | de | fr | es |
|---|---|---|---|---|---|
| `estimated_days` | Inschatting | Estimate | Schätzung | Estimation | Estimación |
| `estimated_days_hint` | Deze dagen zijn een inschatting en niet vastgelegd in bronnen. | These days are an estimate, not recorded in sources. | Diese Tage sind eine Schätzung und nicht in Quellen belegt. | Ces jours sont une estimation, non attestée par des sources. | Estos días son una estimación, no constan en fuentes. |

- Dalí (`p.dali.1`) is als techniek bevestigd, maar de dagen zijn niet vastgelegd. Dus geen dagen en geen label; de gewoonte staat niet in het JSON-bestand.
- Beethoven (koffie), Van Gogh (schetsboekje) en Da Vinci (notitieboekje) zijn verlaagd naar `likely`, dus ze krijgen het label "Inschatting". De gewoonte-teksten zelf noemen geen betwist detail (bijvoorbeeld "60 bonen"), dus er hoeft geen tekst te veranderen.
- Murakami geldt alleen in schrijfperiodes van een roman. Roald Dahl werkte volgens zijn dochter elke dag.
- Klaar als: alle 143 gewoonten uit het JSON-bestand hebben hun dagen; `likely` en `estimate` tonen het label "Inschatting" en `documented` niet; elke `documented` heeft een `sourceUrl`; `p.dali.1` heeft geen dagen; de tijd is aanpasbaar; na het aanpassen van de dagen verdwijnt het label.

### J. Bugs uit het tweede deel van de lijst

**42. Pixelrandje op vlakken.** Status: **open**. `src/ui/ui.css` regel 147: `.card { … border: 1px solid var(--line) … }` en regel 89 `.todaychip` met `border: 1px`. Verwijder de randen die als pixelrand zichtbaar zijn op vlakken. Behoud ze op interactieve elementen waar ze nodig zijn.
- Klaar als: vlakken hebben geen zichtbare pixelrand.

**43. "Live as" uit in Inspiratie, niet in Dag.** Status: **open** (geen eenduidige state gevonden). Eén bron van waarheid: een `activeFamousId` (of `null`) in `src/state.ts` of het model. Wisselen naar eigen schema zet die op `null`. Inspiratie-toggle en de schakelaar in Dag lezen en schrijven dezelfde waarde.
- Klaar als: beide schakelaars staan altijd gelijk.

**44. Quote-knop: nieuwe quote bij elke tik.** Verifiëren in `src/app.tsx` regel 117 (`nextQuote`) en regel 152 (de klik en Enter). Zorg dat elke tik een nieuwe quote toont, ook als de kaart al open is. Zelfde quote niet direct herhalen.
- Klaar als: drie keer tikken geeft drie verschillende quotes na elkaar.

### L. Nieuwe functie: personen met gewoonten importeren door te plakken

**45. Personen met gewoonten importeren door tekst te plakken.** Status: **nieuw**, nog niets gebouwd. De gebruiker plakt in het veld bij "persoon toevoegen" een tekst (meestal uit een AI-chat) met één of meer personen. Drukt hij op Enter, dan staan alle personen en hun gewoonten meteen in de lijst, zonder tussenscherm. Elk kopje is een persoon. De regels eronder zijn de gewoonten van die persoon, elk met optionele tijd en optionele dagen. Besluiten: zie sectie 5.

**Waar**
- Nieuwe pure module `src/core/habitimport.ts` met drie functies: `parseHabitImport(text: string): ParsedHabit[]` (regels worden gewoonten), `parsePersonImport(text: string): { persons: ParsedPerson[] } | { error: "name_required" }` (tekst wordt personen en roept per persoon de eerste functie aan) en `planImport(existingNames: string[], persons: ParsedPerson[]): ImportOp[]` (bepaalt per persoon of hij nieuw is of bij een bestaande persoon komt). Een test `src/core/habitimport.test.ts`. Alleen strings en lijsten, geen UI- of web-API's, zodat de module later zonder aanpassing naar Kotlin kan (de Android-code is de bron van waarheid voor gedrag).
- `ParsedHabit = { text: string; time?: "HH:mm"; days?: number[] }`, `ParsedPerson = { name: string; habits: ParsedHabit[] }` en `ImportOp = { action: "create" | "append"; name: string; habits: ParsedHabit[] }`. Dagen: 1 = maandag tot 7 = zondag (zoals `dates.ts`). Geen `days` betekent elke dag. Geen `time` betekent geen vaste tijd.
- UI: twee velden, besloten door de gebruiker: het veld bij "persoon toevoegen" in Inspiratie (`src/screens/person-add.tsx`, verifiëren) en het veld voor een nieuwe habit in de Habits-tab (`habits.tsx`, verifiëren). Beide gebruiken dezelfde parser en hetzelfde gedeelde invoeronderdeel (zie "Beide tabs werken hetzelfde"). Bouw de parser los van de UI.

**Aanbevolen plakformaat** (mijn keuze; de parser pakt ook de andere vormen van P1, maar dit formaat is het duidelijkst en het makkelijkst om aan een AI-chat te vragen)

```
Benjamin Franklin:
- Wake up 05:00
- Plan the day 05:30 daily
- Read 21:00 Mon-Thu

Charles Darwin:
- Walk 16:00
- Plan tomorrow
```

Waarom zo: de naam met een dubbele punt is nooit te verwarren met een gewoonte, de streepjes maken van elke regel precies één gewoonte, tijd en dagen staan aan het einde van de regel (daar zoekt de parser ze), en een lege regel tussen personen is leesbaar maar niet nodig. Dagen in het Engels (Mon, Tue, Wed, Thu, Fri, Sat, Sun) of als volle Nederlandse namen; de tijd als 05:00, 7am of 6:30pm.

Handige opdracht voor een AI-chat (in de briefing opnemen en later eventueel als hulptekst in de app, bijvoorbeeld achter een (i)-icoon bij het veld; alleen doen als de gebruiker dat wil): "Geef de dagelijkse gewoonten van [namen] als lijst in een codeblok, in dit exacte formaat: de naam met een dubbele punt op een eigen regel, daaronder per gewoonte een regel die met "- " begint. Zet de tijd (24 uur, bijvoorbeeld 05:30) en de dagen (Mon-Fri, Sat, Sun, of daily) aan het einde van de regel, en laat ze weg als ze niet bekend zijn. Geen extra tekst, kopjes of uitleg."

**Regels om de tekst in personen te splitsen** (P1 tot en met P7; dit is mijn ontwerp, omdat de oorspronkelijke beschrijving over de gewoonten van één persoon ging)
- **P1.** Een regel is een kopje, dus het begin van een nieuwe persoon, als hij (na het weghalen van een nummer, opsommingsteken of emoji aan het begin) aan één van deze eisen voldoet: hij begint met `#`; of hij eindigt op een dubbele punt; of hij is helemaal vetgedrukt (`**Naam**`) zonder opsommingsteken of nummer ervoor; of hij is een gewone regel zonder opsommingsteken of nummer, zonder tijd of dag aan het begin of einde, en wordt direct gevolgd door een regel mét opsommingsteken of nummer ("Benjamin Franklin" ⏎ "- Wake up 05:00"). Een vetgedrukt woord midden in een gewoonte ("**Wake up** 06:30") of een vetgedrukte regel met opsommingsteken ("- **Meditate**") is dus géén kopje.
- **P2.** De naam van de persoon is de tekst van het kopje zonder opmaak (`#`, `**`, nummer, emoji aan het begin) en zonder de dubbele punt aan het eind. Verder wordt de naam niet aangepast.
- **P3.** Elke regel onder een kopje, tot het volgende kopje, is een gewoonte van die persoon en volgt regel 1 tot en met 11 hieronder. Een kopje zonder regels eronder wordt een persoon zonder gewoonten. Lege regels worden genegeerd.
- **P4.** Staan er regels vóór het eerste kopje, of heeft de tekst helemaal geen kopje, dan is de eerste regel daarvan de naam van de persoon en zijn de overige regels zijn gewoonten. Dat geldt alleen als die eerste regel geen opsommingsteken of nummer heeft en geen tijd of dag aan het begin of einde. Anders is er geen naam: er wordt niets toegevoegd, de tekst blijft in het veld staan en de app toont `import_name_required`.
- **P5.** Een tekst van één regel (iemand typt gewoon een naam) werkt zoals nu: één persoon toevoegen, zonder import. De import start pas bij een tekst met meer dan één regel.
- **P6.** Een kopje dat eigenlijk een tussenkop is, zoals "Morning routine:" onder een persoon, wordt ook een persoon. Zonder preview kan de parser dat niet voorkomen. Het vangnet is de stap-terug (zie hieronder) en het verwijderen van die persoon.
- **P7.** Hoort de naam bij een bestaande persoon (hoofdletters en spaties aan de randen negeren), dan komen de gewoonten achter de bestaande gewoonten van die persoon en komt er geen dubbele persoon. Zo kan de gebruiker in één keer gewoonten toevoegen aan meerdere bestaande personen. Eigen personen tellen altijd mee. Ingebouwde beroemde personen (`rolemodels.json`) tellen alleen mee als een eigen habit aan zo'n persoon kan worden toegevoegd en bewaard (verifiëren in `store.ts` en `src/core/content.ts`: de habits van een ingebouwde persoon komen uit de zaaiing, en een update daarvan mag de toegevoegde habits niet wissen). Kan dat niet, dan komt er bij dezelfde naam een nieuwe eigen persoon naast. Staat dezelfde naam twee keer in de tekst, dan worden de gewoonten samengevoegd tot één persoon, op de plek van de eerste.

**Regels voor de gewoonten** (de tekst van de gebruiker, in het Nederlands; tussen haakjes staat waar ik iets heb aangevuld)
1. Elke regel wordt één gewoonte. Zinnen die eindigen op een punt, of die gescheiden zijn door een puntkomma, worden ook losse gewoonten. Het scheidingsteken zelf valt weg. Een punt telt alleen als scheiding als er een spatie of het regeleinde op volgt, zodat "7.30" heel blijft.
2. Nummers, opsommingstekens, checkboxes, vetgedrukte tekst en emoji aan het begin van een regel worden verwijderd. (Aanvulling: bij vetgedrukte tekst verdwijnen alleen de opmaaktekens `**` en `__`; de woorden blijven staan, anders zou de regel "nooit inkorten" breken.) Kopjes zoals "Morning routine:" zijn geen gewoonten: `parseHabitImport` slaat ze over, en in de personen-import zijn ze de naam van een persoon (regel P1). (Aanvulling: een regel die eindigt op een dubbele punt, of begint met `#`, geldt als kopje. Dat geldt ook voor "Monday:". De dag van zo'n kopje wordt niet doorgegeven aan de regels eronder.)
3. Tijden worden automatisch herkend (07:00, 7am, 6:30pm) en bewaard in 24-uursformaat. Bij een bereik zoals 07:00-07:30 telt alleen de starttijd. (Aanvulling: bij "7-8am" krijgt het begin ook "am". 12am wordt 00:00, 12pm wordt 12:00. "a.m." met punten wordt niet ondersteund, want de punt splitst zinnen.)
4. Dagen worden automatisch herkend, in elke hoofdletterstand of afkorting (Mon, wed, Friday). Bereiken zoals Mon-Fri, "weekdays" en "weekends" worden begrepen. (Aanvulling: ook lijsten zoals "Mon, Wed, Fri" of "Mon/Thu", en een bereik dat om de week heen loopt: "Fri-Mon" is vr, za, zo, ma.)
5. Geen tijd betekent dat de gewoonte geen vaste tijd heeft. Geen dagen, of "daily", betekent elke dag.
6. Alleen tijden en dagen aan het begin of einde van een gewoonte tellen. Een tijd midden in een zin ("Call mom at 18:00 to chat") blijft deel van de tekst. Er mogen meerdere van die aanduidingen achter elkaar staan, in elke volgorde ("Meditate 07:15-07:30 daily"). (Aanvulling: een voegwoord direct voor zo'n aanduiding aan het begin of einde, namelijk "at", "on", "every", "each", gaat mee weg. Anders blijft "Take vitamins at" over. Haakjes en komma's eromheen vallen ook weg.)
7. Vage woorden zoals "morning" of "evening" worden nooit een tijd. Ze blijven in de tekst.
8. De formulering van de gewoonte wordt nooit herschreven, ingekort, samengevoegd of weggelaten. Alleen de tijd, de dagen en de lijstopmaak worden eruit gehaald.
9. Lange lijsten worden volledig verwerkt, in de oorspronkelijke volgorde.
10. (Aanvulling, anders gaan gewone woorden verloren) Twee woorden zijn ook gewone woorden: "Sun" en "Sat". Aan het begin van een regel telt een enkele dagnaam alleen als dag als er een `:`, `-`, `–` of `,` op volgt, of een tijd. Daarom blijft "Sun salutations" heel. Aan het einde telt een losse "sun" of "sat" in kleine letters alleen als dag na "on", "every" of "each". Daarom blijft "Walk in the sun" heel.
11. (Aanvulling, besloten door de gebruiker) Ook Nederlands, maar alleen veilige woorden: volle dagnamen (maandag t/m zondag), "werkdagen", "weekend", "dagelijks", "elke dag", een bereik als "maandag t/m vrijdag" of "maandag tot vrijdag", en de voegwoorden "op", "om" en "elke" voor zo'n aanduiding. Nederlandse afkortingen (ma, di, wo, do, vr, za, zo) worden **niet** herkend, want "do" en "zo" zijn gewone woorden ("Do yoga", "Zo nodig rusten"). Duits, Frans en Spaans volgen later.

**Gedrag in de UI**
- Het veld wordt een `<textarea>` die meegroeit (standaard één regel, maximaal ongeveer zes regels, daarna scrollen). Een gewoon invoerveld verwijdert regeleinden of houdt alleen de eerste regel over. Enter voegt toe, Shift+Enter geeft een nieuwe regel. Tijdens IME-invoer (`isComposing`) doet Enter niets.
- Enter: lees de tekst, bepaal de personen met `parsePersonImport`, bepaal met `planImport` wat nieuw is en wat bij een bestaande persoon komt, en pas alles in één keer toe. Dan wordt het veld leeggemaakt. Er is geen preview of ander tussenscherm.
- Plaats: nieuwe personen komen bovenaan, zoals bij punt 18, en behouden de volgorde van de tekst: de eerste persoon staat bovenaan. Let op: een `unshift` per persoon draait de volgorde om. Bestaande personen blijven op hun plaats; hun nieuwe gewoonten komen achteraan. Geen scroll naar boven (punt 3). Respecteer `prefers-reduced-motion`.
- De habits horen alleen bij de persoon, in Inspiratie. Ze komen dus niet automatisch in de habit-bibliotheek (Habits-tab, Ongesorteerd) en niet in Dag. Net als bij de ingebouwde beroemde personen kan de gebruiker ze daarna zelf van de persoon naar zijn habits halen. Controleer hoe een eigen persoon zijn habits nu opslaat (verifiëren in `store.ts` en de persoonskaart) en gebruik precies dat model, zodat plakken hetzelfde resultaat geeft als dezelfde habits met de hand bij de persoon toevoegen. Het omgekeerde geldt voor de Habits-tab: die maakt alleen habits aan, in de bibliotheek.
- Overig van een nieuwe persoon (icoon, achtergrond, aan of uit): dezelfde standaardwaarden als bij een handmatig toegevoegde persoon.
- Stap-terug als vangnet, omdat er geen preview is: na het toevoegen verschijnt een melding `import_done` met een knop "Ongedaan maken" (gebruik de bestaande tekst en het bestaande mechanisme als die er zijn). Eén tik draait de hele import in één keer terug: de nieuwe personen verdwijnen en de toegevoegde gewoonten bij bestaande personen worden weer weggehaald. De melding blijft minstens tien seconden staan.
- Fout: geeft `parsePersonImport` `name_required`, dan wordt er niets toegevoegd en blijft de tekst in het veld staan. Toon `import_name_required` direct onder het veld. Een lege tekst doet niets.
- Opslag: tijd als "HH:mm", dagen als 1 tot 7. Het JSON-formaat blijft gelijk aan dat van Android (`store.ts`). Controleer of de gewoonten van een eigen persoon `time` en `days` al kunnen bewaren. Zo niet, voeg dan één optioneel veld per gewoonte toe, en noteer dat Android dat later ook moet krijgen.

**Beide tabs werken hetzelfde, met één verschil** (besloten door de gebruiker)
- Bouw één gedeeld onderdeel (bijvoorbeeld `src/ui/importfield.tsx`, verifiëren) met een instelling `mode: "habits" | "persons"`. Alles hieronder dat niet in de tabel als verschil staat, werkt in beide tabs exact hetzelfde en komt uit dat ene onderdeel: het meegroeiende `<textarea>`, Enter en Shift+Enter, IME, live zoeken bij één regel, geen filter bij meerdere regels, direct toevoegen zonder preview, bovenaan in de volgorde van de tekst, de melding met "Ongedaan maken" (minstens tien seconden, alles in één stap terug), het legen van veld en filter, en geen scroll naar boven.
- Het enige verschil is wat Enter aanmaakt:

| | Habits-tab (`mode: "habits"`) | Inspiratie (`mode: "persons"`) |
|---|---|---|
| Wat wordt aangemaakt | alleen habits, nooit personen | personen, elk met hun habits |
| Eén regel + Enter | één habit, gesplitst in tekst, tijd en dagen | één persoon met die naam, zonder habits (een naam heeft geen tijd of dag) |
| Meerdere regels | elke regel is een habit; kopjes (ook namen van personen) worden overgeslagen | kopjes worden personen; de regels eronder zijn hun habits (P1 tot en met P7) |
| Waar komt het terecht | bovenaan in Ongesorteerd (punt 21), dus in de habit-bibliotheek | nieuwe personen bovenaan in de lijst van Inspiratie (punt 18), met hun habits alleen bij de persoon en niet in de bibliotheek; bij een bestaande naam komen de habits bij die persoon (P7) |
| Fout bij geen naam | bestaat niet | `import_name_required` |
| Melding na toevoegen | `import_done_habits` | `import_done` |

**Plakken in de Habits-tab** (besloten door de gebruiker: veel habits in één keer plakken, op dezelfde manier als bij personen)
- Hier is het geen personenimport: alleen `parseHabitImport` wordt gebruikt, met dezelfde regels 1 tot en met 11. Elke regel wordt één habit, met tijd en dagen als die er staan. Kopjes worden overgeslagen en er worden geen personen aangemaakt. Als kopje telt hier alles wat bij personen als kopje geldt (regel P1: begint met `#`, eindigt op een dubbele punt, is helemaal vetgedrukt, of is een gewone regel zonder tijd of dag direct voor een regel met streepje of nummer), zodat een geplakte lijst met personen geen habits oplevert die de naam van een persoon dragen ("Benjamin Franklin", "Charles Darwin"). De regel P4 (eerste regel is de naam) geldt hier niet: zonder kopje is elke regel een habit. De habits van alle personen in zo'n plak komen dan samen in Ongesorteerd, zonder persoon erbij; dat is bewust, want deze tab maakt alleen habits aan.
- Het veld voor een nieuwe habit wordt op dezelfde manier een meegroeiend `<textarea>` als het personenveld: Enter voegt toe, Shift+Enter geeft een nieuwe regel, tijdens IME-invoer (`isComposing`) doet Enter niets. Maak hiervoor één gedeeld onderdeel, zodat beide velden hetzelfde gedrag hebben.
- Ook een tekst van één regel wordt gesplitst (besloten door de gebruiker): "Call mom 18:00 Mon-Fri" + Enter geeft één habit "Call mom" met tijd 18:00 en maandag tot vrijdag, volgens dezelfde regels 1 tot en met 11. Een losse regel wordt nooit overgeslagen: ook "Morning routine:" of een regel zonder tijd of dag wordt dan gewoon de habit, precies zoals getypt (het overslaan van kopjes, regel 3, geldt alleen bij meerdere regels).
- Enter: alle habits staan meteen in de lijst, zonder preview. Ze komen bovenaan in Ongesorteerd (punt 21), in de volgorde van de tekst (de eerste regel staat bovenaan; een `unshift` per habit draait de volgorde om). De map Ongesorteerd gaat open. Geen scroll naar boven (punt 3). Respecteer `prefers-reduced-motion`. Overige eigenschappen van een nieuwe habit: dezelfde standaardwaarden als bij een handmatig toegevoegde habit.
- Tijd en dagen worden opgeslagen op de manier waarop een habit die nu al bewaart (verifiëren in `store.ts`). Kan een habit nog geen tijd of dagen bewaren, behandel het dan als bij personen: één optioneel veld per habit, en noteer dat Android dat later ook moet krijgen.
- Melding: zijn er kopjes overgeslagen, dan zet de melding `import_done_habits` er `import_skipped_headings` achter (bijvoorbeeld "12 gewoonten toegevoegd (2 kopjes overgeslagen)"), zodat zichtbaar is dat namen niet als habit zijn toegevoegd.
- Stap-terug: een melding `import_done_habits` met "Ongedaan maken", die alle toegevoegde habits in één keer verwijdert (zelfde mechanisme en dezelfde minimaal tien seconden als bij personen).
- Geen habits gevonden (bijvoorbeeld alleen kopjes): er wordt niets toegevoegd, de tekst blijft staan en `import_nothing_found` verschijnt onder het veld.
- Testen: de 26 testgevallen voor de gewoonten gelden hier ook, plus de volgende voor één regel: "Call mom 18:00" + Enter geeft habit "Call mom" met 18:00; "Run 7am Mon-Fri" geeft "Run", 07:00, maandag tot vrijdag; "Call mom at 18:00 to chat" blijft helemaal intact; "Morning routine:" als enige regel wordt de habit "Morning routine:". Typen van "call" filtert de lijst live en voegt niets toe totdat je op Enter drukt. Daarbovenop: een plak met "Benjamin Franklin:" (of `# Benjamin Franklin`, of de naam zonder dubbele punt vóór een lijstje) en daaronder drie habits geeft drie habits en geen habit met de naam; een plak van twee personen met samen vijf habits geeft vijf habits en melding "(2 kopjes overgeslagen)"; een plak van 12 regels geeft 12 habits in de juiste volgorde bovenaan Ongesorteerd; één undo verwijdert ze allemaal; een plak met alleen "Morning routine:" voegt niets toe.

**Typen en zoeken blijven werken** (besloten door de gebruiker; geldt op dezelfde manier voor beide velden)
- Het veld is nu zowel invoer- als zoekveld. Dat gedrag blijft: terwijl je één regel typt, filtert de lijst live zoals nu (`personsearch.ts` en de habit-zoekfunctie, verifiëren), en Enter voegt die ene regel toe. Dit gaat niet kapot door het nieuwe `<textarea>`: Enter mag nooit een regeleinde invoegen (alleen Shift+Enter), en het veld is bij één regel precies zo hoog als het huidige veld.
- Bij meerdere regels (plakken of Shift+Enter) is het geen zoekopdracht meer. Dan filtert de lijst niet, en de volledige lijst blijft zichtbaar totdat de tekst is toegevoegd of gewist. Anders zou de lijst leeg lijken terwijl je een hele lijst hebt geplakt.
- Een gewone plak van één regel (bijvoorbeeld een woord of zin) blijft dus gewoon zoeken en daarna Enter om toe te voegen, zonder verandering voor wie nu zo werkt.
- Na het toevoegen wordt het veld geleegd en wordt het zoekfilter ook gewist, zoals nu bij het toevoegen van één habit of persoon.
- Dit is voor beide tabs gelijk. Het enige verschil bij één regel staat in de tabel hierboven: in Inspiratie is die regel de naam van een persoon (regel P5) en wordt hij niet in tekst en tijd gesplitst, omdat een persoon geen tijd of dag heeft.

**Nieuwe i18n-sleutels** (alle vijf de talen). Voor "Ongedaan maken" bestaat waarschijnlijk al een sleutel (zie K9): hergebruik die.

| Sleutel | nl | en | de | fr | es |
|---|---|---|---|---|---|
| `import_done` | Toegevoegd – personen: {p}, gewoonten: {h} | Added – people: {p}, habits: {h} | Hinzugefügt – Personen: {p}, Gewohnheiten: {h} | Ajouté – personnes : {p}, habitudes : {h} | Añadido – personas: {p}, hábitos: {h} |
| `import_done_habits` | {h} gewoonten toegevoegd | {h} habits added | {h} Gewohnheiten hinzugefügt | {h} habitudes ajoutées | {h} hábitos añadidos |
| `import_nothing_found` | Geen gewoonten gevonden in de tekst. | No habits found in the text. | Keine Gewohnheiten im Text gefunden. | Aucune habitude trouvée dans le texte. | No se encontraron hábitos en el texto. |
| `import_skipped_headings` | ({s} kopjes overgeslagen) | ({s} headings skipped) | ({s} Überschriften übersprungen) | ({s} titres ignorés) | ({s} encabezados omitidos) |
| `import_name_required` | Zet de naam van de persoon op de eerste regel, zonder opsommingsteken, tijd of dag. | Put the person's name on the first line, without bullet, time or day. | Schreibe den Namen der Person in die erste Zeile, ohne Aufzählungszeichen, Uhrzeit oder Tag. | Écris le nom de la personne sur la première ligne, sans puce, heure ni jour. | Escribe el nombre de la persona en la primera línea, sin viñeta, hora ni día. |

In `import_done` telt {p} de nieuwe personen plus de bestaande personen die gewoonten erbij kregen, en {h} alle toegevoegde gewoonten.

**Testgevallen voor de gewoonten** (schrijf ze als test in `habitimport.test.ts`; ze zijn doorgerekend met een prototype). Dagen: ma, di, wo, do, vr, za, zo. "Elke dag" betekent geen `days`.

| Invoer | Tekst | Tijd | Dagen |
|---|---|---|---|
| `2. Meditate 07:15-07:30 daily` | Meditate | 07:15 | elke dag |
| `- [ ] Drink water` | Drink water | geen | elke dag |
| `**Run** 6:30pm Mon-Fri` | Run | 18:30 | ma t/m vr |
| `🧘 Stretch 7am weekends` | Stretch | 07:00 | za, zo |
| `Morning routine:` | (overgeslagen, geen gewoonte) | | |
| `Call mom at 18:00 to chat` | Call mom at 18:00 to chat | geen | elke dag |
| `Read in the evening` | Read in the evening | geen | elke dag |
| `Journal; Walk 08:00. Stretch Sat, Sun` | drie gewoonten: Journal / Walk (08:00) / Stretch (za, zo) | | |
| `Sun salutations` | Sun salutations | geen | elke dag |
| `Mon, Wed, Fri: Gym 17:30` | Gym | 17:30 | ma, wo, vr |
| `Take vitamins at 8am` | Take vitamins | 08:00 | elke dag |
| `Bedtime 12am` | Bedtime | 00:00 | elke dag |
| `Gym Fri-Mon` | Gym | geen | ma, vr, za, zo |
| `Walk in the sun` | Walk in the sun | geen | elke dag |
| `Walk 7-8am` | Walk | 07:00 | elke dag |
| `Call mom Sunday` | Call mom | geen | zo |
| `Meditate (07:15)` | Meditate | 07:15 | elke dag |
| `07:00 - Wake up` | Wake up | 07:00 | elke dag |
| `Hardlopen op maandag en donderdag` | Hardlopen | geen | ma, do |
| `Lezen dagelijks 21:00` | Lezen | 21:00 | elke dag |
| `Yoga werkdagen om 7:00` | Yoga | 07:00 | ma t/m vr |
| `Wandelen elke zondag` | Wandelen | geen | zo |
| `Sporten maandag t/m vrijdag` | Sporten | geen | ma t/m vr |
| `Weekend: lang ontbijt` | lang ontbijt | geen | za, zo |
| `Do yoga` | Do yoga | geen | elke dag |
| `Zo nodig rusten` | Zo nodig rusten | geen | elke dag |

**Testgevallen voor de personen** (`parsePersonImport` en `planImport`; ook doorgerekend). ⏎ betekent een regeleinde.

| Invoer | Resultaat |
|---|---|
| `Benjamin Franklin:` ⏎ `- Wake up 05:00 daily` ⏎ `- Evening review` | Benjamin Franklin: Wake up (05:00), Evening review |
| `# Franklin` ⏎ `- Read` ⏎ `## Darwin` ⏎ `- Walk 16:00` | Franklin: Read. Darwin: Walk (16:00) |
| `**Charles Darwin**` ⏎ `- **Meditate** 07:00` ⏎ `- Walk` | Charles Darwin: Meditate (07:00), Walk |
| `1. Benjamin Franklin:` ⏎ `1. Wake up 05:00` ⏎ `2. Sleep 22:00` ⏎ `2. Charles Darwin:` ⏎ `1. Walk 16:00` | Benjamin Franklin: Wake up (05:00), Sleep (22:00). Charles Darwin: Walk (16:00) |
| `Benjamin Franklin` ⏎ `- Wake up 05:00` ⏎ (lege regel) ⏎ `Charles Darwin` ⏎ `- Walk 16:00` | Twee personen, ook zonder dubbele punt (P1) |
| `Benjamin Franklin` ⏎ `Wake up 05:00` ⏎ `Sleep 22:00` | Benjamin Franklin: Wake up (05:00), Sleep (22:00). De eerste regel is de naam (P4) |
| `- Wake up 05:00` ⏎ `- Sleep 22:00` | Fout `name_required`, niets toegevoegd |
| `Wake up 05:00` ⏎ `Sleep 22:00` | Fout `name_required` (de eerste regel heeft een tijd) |
| `Benjamin Franklin:` ⏎ `- Wake up 05:00` ⏎ `- Read 21:00 Mon-Thu` ⏎ ⏎ `Charles Darwin:` ⏎ `- Walk 16:00` | Franklin: Wake up (05:00), Read (21:00, ma t/m do). Darwin: Walk (16:00). Dit is het aanbevolen formaat |
| `Intro` ⏎ `# Kant:` ⏎ `- Rise 05:00` | Intro: geen gewoonten. Kant: Rise (05:00) |
| `Leeg Persoon:` ⏎ `Ander Persoon:` ⏎ `- Lezen` | Leeg Persoon: geen gewoonten. Ander Persoon: Lezen |

Samenvoegen met bestaande personen (P7):

| Bestaande eigen personen | Invoer | Resultaat |
|---|---|---|
| Charles Darwin | `Benjamin Franklin` ⏎ `- Wake up 05:00` ⏎ `charles darwin ` ⏎ `- Walk 16:00` | Nieuw: Benjamin Franklin (Wake up 05:00). Toevoegen aan Charles Darwin: Walk (16:00) |
| geen | `Kant:` ⏎ `- Rise 05:00` ⏎ `kant:` ⏎ `- Walk 15:30` | Eén nieuwe persoon Kant met Rise (05:00) en Walk (15:30) |

Meerregelig voorbeeld (de volgorde moet blijven):

```
Benjamin Franklin:
1. **Wake up** 05:00
2. Plan the day 05:30 daily
- [x] Cold wash

**Charles Darwin**
• Walk 16:00 daily
• Read 30 min 9pm Mon-Thu
• Plan tomorrow; Tidy desk. Sun salutations
```

Resultaat: twee personen. Benjamin Franklin: Wake up (05:00) / Plan the day (05:30) / Cold wash. Charles Darwin: Walk (16:00) / Read 30 min (21:00, ma t/m do) / Plan tomorrow / Tidy desk / Sun salutations.

- Klaar als: alle testgevallen slagen; plakken van het voorbeeld en Enter zet meteen twee personen bovenaan, in die volgorde, met 3 en 5 gewoonten, tijden en dagen, zonder tussenscherm; het veld is dan leeg en er staat een melding met de aantallen en "Ongedaan maken"; die knop draait alles in één keer terug; bij `name_required` blijft de tekst staan en wordt er niets toegevoegd; een tweede plak met een bestaande naam zet de gewoonten bij die persoon; na plakken in Inspiratie staan de habits alleen bij de personen en niet in de Habits-tab of in Dag; export en import blijven werken; typen in beide velden filtert nog steeds live en Enter voegt één regel toe (in de Habits-tab gesplitst in tekst, tijd en dagen); bij meerdere regels filtert de lijst niet; in de Habits-tab zet een plak van meerdere regels alle habits meteen bovenaan Ongesorteerd, in volgorde, met tijd en dagen, en één "Ongedaan maken" haalt ze allemaal weg; alle nieuwe teksten staan in de vijf JSON-bestanden.

## 4. Extra punten uit de video

**K1. Confetti buiten de kaart.** Verifiëren in `src/screens/today-card.tsx` (`goSpark`, regel 139). Houd de deeltjes binnen de kaart (`overflow: hidden`), `pointer-events: none` en kortere duur.

**K2. Quote-kaart duwt de pagina omlaag.** Status: **open** (video). Zie `src/app.tsx` rond regel 152 en de quote-kaart in `ui.css`. Oplossing: de kaart absoluut als overlay, of de hoogte animeren. `height: auto` met `min-height`. Geen lege ruimte onder de tekst.

**K4. Labels bij achtergrondkeuze lopen in elkaar.** Verifiëren in `src/screens/bg-editor.tsx` of waar de vier tijdlabels staan. Elk label een vaste breedte, gecentreerd, met ruimte ertussen.

**K5. Groene schakelaar lijkt afgesneden.** Verifiëren in `ui.css`, `.tf` en de schakelaar in `people.tsx`. Vaste breedte, `flex-shrink: 0`.

**K6. Twee aanduidingen in habitkaarten ("In Habits" en het icoon).** Verifiëren in `habit.tsx`. Kies één.

**K7. Icoontjes zonder label naast de zoekbalk in Habits (⇕, ≡, map+).** Verifiëren in `habits.tsx` en `src/ui/icons.ts`. `aria-label` en tooltip, minimaal 44 × 44 px.

**K8. Hinttekst is lang en blijft altijd staan.** Verifiëren in `habits.tsx` en `today.tsx` (`Muted`-teksten). Toon eenmalig, zet de vlag in `localStorage` (in de gewone webapp beschikbaar), en maak de tekst korter.

**K9. Engels in de UI.** Grep op deze teksten en vervang door i18n-sleutels die al bestaan of nieuw zijn: "Add to-do", "Cancel", "Choose", "Nothing done yet today", "Undo", "Ticked off", "Planned for", "Live today as", "Tap a header", "Drag by the handle", "Empty. Drag a habit here.", "Put in folder", "Added to today", "Habit added to your Habits library", "You live as". Let op: de sleutels in `en.json` hebben veel van deze teksten al, dus ook controleren of `nl.json` ze heeft.
- Klaar als: `grep` op de tekst in `src/` geeft geen hardcoded resultaten, en de nl-versie is volledig Nederlands.

**K10. Icoon bij "Tomorrow" zet alles terug naar vandaag.** Het huidige icoon is een ronde pijl (⟳). Die leest als "vernieuwen", niet als "terug naar vandaag". Vervang hem door een kalender met een stip. Gebruik deze SVG in dezelfde lijnstijl als de andere iconen:

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="12" cy="15.5" r="1.8" fill="currentColor" stroke="none"/></svg>
```

- Gebruik `aria-label` en een tooltip met de sleutel `today` (bestaat al). Voeg voor de tooltip een nieuwe sleutel `back_to_today` toe in alle vijf de talen: "Terug naar vandaag", "Back to today", "Zurück zu heute", "Retour à aujourd'hui", "Volver a hoy".
- Toon het icoon alleen als de dag niet vandaag is.
- Besloten door de gebruiker (14 dec): de kalender met stip. Geen chip met tekst en geen ander icoon bouwen.
- Klaar als: het icoon wordt herkend als "terug naar vandaag", en tikken zet het scherm meteen op vandaag.

**K11. Maand-kaarten blauwgrijs.** Verifiëren in `month-card.tsx`. Gebruik de bestaande surface-kleur (`var(--surface)`), geen losse kleur.

## 5. Vragen die eerst beantwoord moeten worden

- **Punt 41** (blauwe stip op het sorteer-icoon). Een close-up maakt het zeker.
- **Punt 15** (Einstein-foto): welke bron of licentie?
- **Punt 37** (dagen van beroemde personen): de bronnen zijn opgezocht (zie `beroemde-personen-dagen-inschatting.md`). 28 gewoonten hebben onderbouwde dagen; de rest wordt gezaaid als zichtbare inschatting (besloten).
- **Android:** wanneer wordt de Android-repo bijgewerkt naar 5.14? De plakfunctie (punt 45) moet daar later ook komen.

**Besloten door de gebruiker (14 dec)**
- Punt 45 komt op twee plekken: bij "persoon toevoegen" (personen met gewoonten) en in de Habits-tab (veel habits tegelijk), met dezelfde regels voor de gewoonten.
- Eén plak maakt meerdere personen aan, elk met eigen gewoonten. Kopjes zijn personen (regel P1 tot en met P7 bij punt 45).
- Na Enter staat alles meteen in de lijst, zonder preview. De stap-terug is het vangnet.
- Dagnamen bij punt 45: Engels en volle Nederlandse namen, geen Nederlandse afkortingen (regel 11 bij punt 45). Duits, Frans en Spaans later.
- Punt 37: ook de inschattingen worden gezaaid, zichtbaar gemarkeerd als inschatting.

**Standaardkeuzes van Claude Code die de gebruiker nog niet heeft bevestigd** (mijn uitleg van "meerdere habits tegelijk voor meerdere personen"; aanpassen kan later)
1. Een naam die al bij een bestaande persoon hoort, voegt de gewoonten bij die persoon toe in plaats van een dubbele persoon te maken (P7). Bij ingebouwde beroemde personen alleen als dat technisch veilig kan; anders komt er een eigen persoon naast.
2. Een tussenkop zoals "Morning routine:" wordt ook een persoon (P6). De gebruiker kan dat met de stap-terug ongedaan maken of de persoon verwijderen.
