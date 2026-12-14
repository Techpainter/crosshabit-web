# CrossHabit: exportvenster "Export beveiligen" opnieuw opbouwen

Instructie voor Claude Code. Doel: het wachtwoordvenster bij exporteren herbouwen volgens de mockup `Export beveiligen` (frames A, B, C op het canvas "Instellingen: voorstel"). Het gedrag van de versleuteling verandert niet. Alleen de opbouw, de bediening en de tekst van het venster.

Begin met lezen: sectie 1 beschrijft wat er nu in de code staat en waarom het verspringt. Sectie 2 is de gewenste situatie. Sectie 6 bevat de open vragen die de eigenaar moet beantwoorden voordat je begint.

## 1. Wat er nu in de code staat (onderzoek)

De webversie is op 5.8 en heeft de versleutelde export al. De Android-zip in het project is nog 5.7 en heeft die nog niet. Dit venster bestaat dus alleen in de webversie.

**Bestanden en regels (webrepository, versie 5.8)**

- `src/screens/export-flow.tsx`:
  - `ExportDialog` (regel 62): het wachtwoordvenster. Het gebruikt het algemene `Dialog`-component.
  - Foutmelding (regel 87): de conditionele `err`-regel.
  - Tekst boven de velden (regel 95): `export_pw_intro`.
  - Checkbox "Wachtwoord tonen" (regel 98).
  - Foutregel (regel 102) en spinner (regel 104), beide conditioneel.
  - Bevestigknop (regel 92): `TextBtn` "Exporteren", de derde knop in de rij.
  - `ImportPasswordDialog` (regel 110) heeft hetzelfde patroon. Pas die ook aan als je het venster herbouwt, of noteer dat het later moet.
- `src/ui/basics.tsx`, `Dialog` (regel 319): een gecentreerd venster in een `.dialog-scrim`.
- `src/ui/ui.css`:
  - `.dialog-scrim` (regel 229): `align-items: center`. Het venster staat midden op het scherm.
  - `.dialog` (regel 231): `max-height: calc(100dvh - 48px)` en `overflow-y: auto`.
  - `.dialog-buttons` (regel 235): `flex-wrap: wrap`.
- `src/ui/fields.tsx`, `TextField`: zwevend label dat bij focus van plek verandert, en `focusMode` (standaard `keyboard`).
- `src/ui/dom.ts`, `focusScroll` (regel 53): scrollt het veld in beeld bij focus en opnieuw na elke `visualViewport`-wijziging.
- `src/core/crypto.ts`: `passwordOk` (regel 69) en `MIN_PASSWORD` (regel 14). Niet aanpassen.

**Waarom het misgaat (zoals op de screenshot)**

1. **De bevestigknop ontbreekt.** `.dialog-buttons` is `flex-wrap: wrap`. Er zijn drie knoppen, en de derde ("Exporteren") komt op een nieuwe regel. Het venster is hoger dan het scherm en scrollt, dus die regel is niet zichtbaar. Dat is de oorzaak van "geen bevestig button te vinden".
2. **De tekst staat boven de velden en het venster moet scrollen.** `export_pw_intro` staat in `.dialog-body`, boven de velden. Samen met de titel en de checkbox past alles niet op het scherm, en het venster krijgt `overflow-y: auto`.
3. **Lege ruimte.** Het venster is gecentreerd met een vaste maximale hoogte en knoppen met `margin-top: 24px`. Daardoor blijft er leegte boven en onder de inhoud.
4. **Verspringen.** Er zijn drie oorzaken, die op de telefoon samen het effect geven:
   - De foutregel (regel 102) en de spinner (regel 104) worden alleen toegevoegd als ze nodig zijn. Elke keer dat er een verschijnt, schuift alles eronder.
   - Het venster is gecentreerd. Als het toetsenbord opent, wordt de `visualViewport` kleiner, en het venster wordt opnieuw gecentreerd. Het veld springt dan mee. Vermoedelijk, want de code bevat geen bewijs; controleer dit op een echte telefoon.
   - Het zwevende label van `TextField` verplaatst bij focus van binnen naar boven het veld.
5. **De checkbox "Wachtwoord tonen"** is een extra regel die veel ruimte vraagt. Het oog-icoon in het veld is compacter en gebruikelijk.

**Teksten en testhaken die blijven bestaan (en dus niet zomaar veranderen)**

- Teksten (nl): `export_pw_title` "Export beveiligen", `export_pw_intro`, `password` "Wachtwoord", `password_repeat` "Herhaal wachtwoord", `show_password` "Wachtwoord tonen", `pw_no_recovery`, `pw_too_short` "Minimaal 8 tekens.", `pw_mismatch` "De wachtwoorden zijn niet gelijk.", `export` "Exporteren", `export_without_password` "Zonder wachtwoord", `cancel` "Annuleren", `encrypting` "Bezig met versleutelen…". Het waarschuwingsvenster bij onversleuteld exporteren (`export_plain_title`, `export_plain_warning`, `export_plain_confirm`) blijft zoals het is.
- Testhaken (`data-testid`): `export-wachtwoord`, `export-pw`, `export-pw2`, `export-ja`, `export-zonder`, `export-onversleuteld`, `export-onversleuteld-ja`. Behoud ze.
- In de repo staat `audit/web/store.audit.ts` met de tests voor de envelop. Die blijven ongewijzigd.

**Kleuren (besloten)**

- Knoppen: `--acc-btn` = `#55738A`, tekst `--on-btn` = `#FFFFFF`. Dat is de standaardknop van de app (`.btn.primary`, `ui.css` regel 138). Geldt voor de exportknop in dit venster.
- Uitgeschakelde knop: `--disabled-bg` = `#E2D8C6`, tekst `--disabled-fg` = `#5E5446` (`.btn:disabled`).
- Focusrand van de velden: `--acc` = `#7895AC`, de kleur van de tabstreep.

## 2. Gewenste situatie (volgens de mockup)

### 2.1 Vorm en plaats

- Een **onderblad**: het venster staat onderaan het scherm, over de volle breedte, met afgeronde hoeken boven (22 px) en een greep bovenaan (40 × 5 px). De achtergrond erachter is verduisterd.
- Niet gecentreerd. Het onderblad blijft aan de onderkant van de zichtbare ruimte. Dat is de `visualViewport`, dus **boven het toetsenbord**. Gebruik `bottom: 0` ten opzichte van de zichtbare viewport, niet van het scherm.
- Geen vaste maximale hoogte die scrollt. De inhoud past zonder scrollen op 390 × 844 met het toetsenbord open, en op 360 × 740.

### 2.2 Volgorde van boven naar beneden (vast, zonder voorwaardelijke rijen)

1. Greep (40 × 5 px, `#DDD3C0` in de lichte modus, het bestaande lijnkleur-token)
2. Titel "Export beveiligen", 24 px, vet
3. Uitleg, 15 px, secundaire tekstkleur, maximaal twee regels. Nieuwe tekst (zie 2.6)
4. Veld "Wachtwoord" met het oog-icoon rechts in het veld
5. Veld "Herhaal wachtwoord"
6. **Foutregel**: altijd aanwezig, 20 px hoog, ook als hij leeg is (`visibility`, niet verwijderen uit de DOM)
7. Primaire knop "Exporteren"
8. Secundaire knop "Annuleren"
9. Tekstlink "Zonder wachtwoord" (onderstreept, secundaire tekstkleur)

**De hoogte van dit onderblad is constant.** Er wordt nooit een rij toegevoegd of weggehaald terwijl de gebruiker typt, tikt of exporteert. Dat is de regel die het verspringen voorkomt.

### 2.3 Velden

- Het label staat **vast boven** het veld, niet zwevend. Zo verandert er niets als het veld focus krijgt. Het veld zelf is 54 px hoog, met een rand van 1 px `--line`, bij focus 2 px `--acc` (`#7895AC`).
- Het oog-icoon (aria-label `show_password`) wisselt het veld tussen `password` en `text`. Het is een `button`, geen checkbox. Het verandert de hoogte niet.
- Typen in een wachtwoordveld: `autocomplete="new-password"`, geen spellingscontrole, geen automatische hoofdletters. Dat staat al zo in `TextField` bij `secret`.
- Focus-gedrag: zet `focusMode="none"` op beide velden. Het onderblad hangt al boven het toetsenbord, dus een extra `bringIntoView` is niet nodig en veroorzaakt de verschuiving. Controleer dit op een echte telefoon en kies anders alsnog `keyboard`, maar dan met een meting.
- Enter in "Wachtwoord" zet de focus op "Herhaal wachtwoord". Enter in "Herhaal wachtwoord" voert de export uit, als de knop actief is.

### 2.4 Foutregel en knopstatus

- De foutregel toont precies één melding, in deze volgorde:
  1. Als het wachtwoord korter is dan 8 tekens (na NFC-normalisatie, `passwordOk`): `pw_too_short`. Pas tonen zodra er tekst staat in het eerste veld.
  2. Als de twee velden niet gelijk zijn: `pw_mismatch`. Pas tonen zodra het tweede veld niet leeg is.
- Bij de eerste keer dat de gebruiker op "Exporteren" tikt terwijl de knop uitgeschakeld is, mag er niets gebeuren. Dat gebeurt nu al niet; behoud het.
- **De knop "Exporteren" is uitgeschakeld** (`.btn:disabled`, `--disabled-bg` / `--disabled-fg`) zolang `passwordOk(pw) && pw === pw2` niet waar is. Het uitgeschakelde en het actieve uiterlijk zijn beide volledig zichtbaar. Geen verborgen knop.
- Tijdens het versleutelen: de tekst van de knop wordt "Bezig met versleutelen…" (`encrypting`), met een spinner in de knop. Geen extra rij. Het onderblad verandert niet van hoogte.

### 2.5 Sluiten

- Tik buiten het onderblad, Escape, en de terugknop van Android sluiten het venster, behalve tijdens het versleutelen.
- Bij sluiten wordt het wachtwoord uit de componentstaat gewist. Het wordt nooit opgeslagen (ook niet in `localStorage`), zoals nu.

### 2.6 Tekst (vervang de twee oude zinnen door één korte)

Nieuwe uitleg, in alle vijf talen toevoegen (nl, en, de, fr, es):

- nl: "Minimaal 8 tekens. Zonder herstel: ben je het wachtwoord kwijt, dan is de export onbruikbaar."

Dit vervangt de combinatie van `export_pw_intro` en `pw_no_recovery`. Verwijder die twee sleutels alleen als niets anders ze gebruikt (zoek met grep). De andere talen vertaal je naar dezelfde betekenis, kort.

De knoppen krijgen de bestaande labels: "Exporteren", "Annuleren", "Zonder wachtwoord". De mockup toont "Versleutel en exporteer" en "Zonder wachtwoord exporteren". Dat zijn nieuwe teksten en pas je alleen in als de eigenaar dat kiest (vraag 2 in sectie 6).

### 2.7 Zonder wachtwoord

De tekstlink opent het bestaande waarschuwingsvenster `export-onversleuteld` met de bevestiging. Die stroom blijft ongewijzigd.

## 3. Implementatie (web)

1. Maak een nieuw component `ExportSheet` in `src/screens/export-flow.tsx`, naast `ExportDialog`. Vervang `ExportDialog` door `ExportSheet` in `DataHost`. Laat `startExport`, `deliver` en `markExported` ongewijzigd.
2. Gebruik **geen** `Dialog` voor dit venster. Het algemene `Dialog` wordt ook gebruikt in `app.tsx` (regel 317) en `settings.tsx` (regels 214, 225, 236). Verander het niet; voeg een eigen stijl toe voor het onderblad.
3. Nieuwe CSS in `src/ui/ui.css` naast de dialog-regels, bijvoorbeeld `.sheet-scrim`, `.sheet`, `.sheet-grip`, `.sheet-err`. Gebruik de bestaande tokens: `--surface`, `--line`, `--ink`, `--muted`, `--acc`, `--on-btn`, `--disabled-bg`, `--disabled-fg`. Gebruik de bestaande knopklassen `.btn` en `.btn.primary`.
4. Bepaal de bottom-positie met `window.visualViewport`: zet `bottom` gelijk aan `innerHeight - (vv.offsetTop + vv.height)`, en luister naar `resize` en `scroll` op de viewport. Dat houdt het onderblad boven het toetsenbord.
5. Het onderblad sluit met `useBackHandler` en `useEscape`, net als `Dialog`. Gebruik `lockScroll(true)` tijdens het openstaan.
6. Veld met vast label: maak een eigen veld in `ExportSheet`, of gebruik `TextField` zonder `label` en plaats het label in een `<label>` erboven. Het zwevende label van `TextField` moet niet gebruikt worden.
7. De foutregel is altijd gerenderd met `visibility: hidden` wanneer er geen melding is. Geen `display: none` en geen conditionele rij.
8. Houd de logica voor "knop actief" en "welke foutmelding" in een **zuivere functie**, bijvoorbeeld `exportState(pw, pw2)` die `{ canSubmit, error }` teruggeeft. Dan kan hij getest worden.

## 4. Implementatie (Android, later)

De Android-app in de projectzip is 5.7 en heeft nog geen versleutelde export. Als de Android-versie 5.8 deze functie heeft, pas dan dezelfde specificatie toe:

- `ScreenSettings.kt` gebruikt nu `AlertDialog` (regels 138 en 145 voor andere vensters). Het exportvenster gebruikt `ModalBottomSheet`, zoals `Emoji.kt` al doet.
- Het venster boven het toetsenbord: `imePadding()` op de inhoud van het onderblad.
- Dezelfde volgorde, dezelfde teksten, dezelfde foutregel met vaste hoogte, en de knop met de app-kleur.
- Gebruik `ImeAction.Next` op het eerste veld en `ImeAction.Done` op het tweede. `Done` voert de export uit als die actief is.

Controleer eerst of de Android-code 5.8 al een exportvenster heeft. Als dat zo is, werk dat bij; als dat niet zo is, bouw het volgens deze specificatie.

## 5. Tests en controle

**Unit-tests (vitest, map `audit/web/`)**

Voeg `audit/web/export-sheet.audit.ts` toe met:

1. `exportState`: wachtwoord van 7 tekens geeft `canSubmit: false` en `pw_too_short`. Wachtwoord van 8 tekens met een ander herhaal-veld geeft `pw_mismatch`. Gelijke wachtwoorden van 8 tekens geven `canSubmit: true` en geen fout.
2. NFC: een wachtwoord met een gecombineerd teken telt als de juiste lengte (`passwordOk` gebruikt NFC).
3. Het onderblad heeft de foutregel altijd in de DOM (regressietest voor het verspringen).
4. Alle `data-testid`-waarden uit sectie 1 zijn aanwezig.

**Handmatige controle op een echte telefoon (iPhone Safari en Android Chrome)**

Dit kan Claude Code niet. Noteer het als handmatige taak voor de eigenaar.

- Open het venster. Tik op het wachtwoordveld. Meet de positie van beide velden voor en na het openen van het toetsenbord. Verwacht: geen verschuiving van meer dan 1 px.
- Typ 8 tekens en tik op het herhaal-veld. De foutregel verschijnt zonder dat de velden verspringen.
- Met het toetsenbord open is de knop "Exporteren" zichtbaar, zonder scrollen.
- Het oog-icoon wisselt de zichtbaarheid zonder verschuiving.
- Het onderblad is niet breder dan het scherm en er is geen horizontaal scrollen.

## 6. Open vragen

1. **Knopteksten.** Blijven de bestaande teksten ("Exporteren", "Zonder wachtwoord"), of de mockup-teksten ("Versleutel en exporteer", "Zonder wachtwoord exporteren")? Aanbeveling: de bestaande teksten. Dat scheelt vertalingen.
2. **Uitleg.** Akkoord met de nieuwe, korte uitleg uit 2.6?
3. **Importvenster.** Het wachtwoordvenster bij importeren (`ImportPasswordDialog`) gebruikt ook het oude patroon. Meenemen in deze wijziging, of later?

## 7. Acceptatiecriteria

- [ ] Het venster is een onderblad, onderaan, boven het toetsenbord.
- [ ] De exportknop heeft achtergrond `#55738A` en witte tekst; uitgeschakeld `#E2D8C6` met tekst `#5E5446`.
- [ ] Velden en knoppen staan op dezelfde plek, ook als het toetsenbord opent of de foutregel verschijnt.
- [ ] Alle drie de knoppen zijn zichtbaar op 390 × 844 met het toetsenbord open, zonder scrollen.
- [ ] Geen lege vlakken boven of onder de inhoud.
- [ ] Label van het veld staat vast boven het veld.
- [ ] Oog-icoon in het veld in plaats van een checkbox.
- [ ] De foutregel is altijd aanwezig, met vaste hoogte.
- [ ] "Exporteren" is uitgeschakeld tot het wachtwoord geldig is en beide velden gelijk zijn.
- [ ] Tijdens het versleutelen verandert de hoogte van het onderblad niet.
- [ ] Het wachtwoord wordt niet opgeslagen en niet gelogd.
- [ ] De testhaken uit sectie 1 zijn behouden.
- [ ] Teksten staan in alle vijf talen en `I18nTest`/de web-tests slagen.
- [ ] Het venster voor onversleuteld exporteren werkt zoals voorheen.
- [ ] Reduced motion: geen animatie van het onderblad, alleen de eindtoestand.
- [ ] `npx tsc -b`, `npx vitest run` en `npx vite build` slagen (zoals in `.github/workflows/ci.yml`).
