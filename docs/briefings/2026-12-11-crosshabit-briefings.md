# CrossHabit: briefings

## Overzicht en volgorde

| Briefing | Onderdeel | Versie |
|---|---|---|
| 1 | Taal en vertaalfallback 
| 2 | Snel toevoegen en habit-formulier 
| 3 | Zoeken en suggesties 
| 4 | Hoofdletters en labels 
| 5 | To-do gepland voor andere dag 
| 6 | Uitlegteksten en contrast 
| 7 | Categorie pauzeren, vegen en banner
| 8 | Instellingen herindelen en Reset 
| 9 | Export en import: versleuteling en persoonsexport 
| 10 | Maand-tab leesbaar 
| 11 | Dag: Gedaan-groep en plaatsing 
| 12 | Dag: afvinkanimatie 
| 13 | Archief en terugzetten 

Afhankelijkheden: briefing 6 vóór 8 (contrast), 7 vóór 8 (categoriegroep), 11 vóór 12 en 13.

---

# Algemene regels (gelden voor alle briefings)

- Platformvolgorde: web eerst. Android pas na goedkeuring van de webversie en als die online staat. Gedrag, teksten, timing en afmetingen zijn op beide platforms gelijk. Afwijkingen meld je in het overzicht.
- Eén commit per onderdeel.
- Geen wijziging aan het Room-schema of aan bestaande data, tenzij de briefing dat expliciet zegt. Bij twijfel: stoppen en melden.
- Nieuwe tekst staat in alle ondersteunde talen in de vertaalbestanden. Een ontbrekende vertaling valt terug op Engels, nooit op Nederlands.
- Gebruik de bestaande kleurtokens. Geen nieuwe kleuren.
- Contrast: secundaire tekst minimaal 4,5:1, randen en vormen minimaal 3:1, in licht én donker. Meten, niet schatten. Lever de ratio's mee.
- Stap 0: lever vóór de eerste wijziging de bevindingen van de briefing in het overzicht.

---

# Vaste keuzes

Deze keuzes zijn al in de briefings verwerkt. Wijzig ze alleen na overleg.

1. Standaardpersonen (de vooraf ingevulde set in Inspiratie) worden niet meegeëxporteerd, ook niet als ze bewerkt zijn. Habits die aan een standaardpersoon hangen, worden meegeëxporteerd als losse habits zonder persoon.
2. De versleutelde header (type, aantallen) blijft leesbaar. De header wordt als associated data meegegeven aan AES-GCM, zodat een aangepaste header wordt herkend.
3. Reset: de gebruiker typt exact "RESET", en pas dan is de knop "Reset app" actief. Het invoerveld blijft zichtbaar boven het toetsenbord.
4. De back-uptekst verschijnt als snackbar na een geslaagde export, niet als vaste tekst.
5. De band van rijen die plaatsmaakt, beweegt als één blok, inclusief groepskoppen. Rijen buiten de band blijven stil. De duur van de band hangt af van het aantal rijen (400 tot 600 ms, zie briefing 12).
6. De zoeklimiet van 3 geldt voor eigen habits én standaardhabits. Er is geen "alle resultaten"-knop. De volledige lijst is via de Habits-tab bereikbaar.
7. "Alles uit" staat alleen in het bewerkscherm van een habit. Nieuwe habits hebben geen dagen.
8. Het percentage in de Maand-tab is berekend over geplande dagen.
9. Een afgeronde to-do staat meteen in Gedaan van die dag én in het archief. Er is geen aparte archiveerstap.
10. Het archief toont één regel per afronding, met de datum. Er is geen label voor teruggezette afrondingen.

---

# Briefing 1: Taal en vertaalfallback 

## Doel
Een ontbrekende vertaling toont nooit Nederlandse tekst. De taalkiezer toont alleen talen die compleet zijn.

## Stap 0
1. Controleer welke taal in de standaardresources staat. Staat daar Nederlands, dan is dat de oorzaak van de Nederlandse fallback.
2. Zoek hardcoded tekst in Instellingen en andere schermen.
3. Controleer of er al een controlescript voor ontbrekende sleutels is (uit de 5.5-briefing). Gebruik het als het bestaat.

## Gedrag
- Fallbackvolgorde: gekozen taal, dan Engels. Nederlands is nooit fallback, tenzij Nederlands gekozen is.
- De standaardresources zijn Engels. Nederlands staat in de Nederlandse vertaling.
- De taalkiezer toont altijd Nederlands en Engels. Deutsch, Français en Español verschijnen alleen als alle sleutels aanwezig zijn. Anders blijven ze verborgen.
- Hardcoded tekst in Instellingen (Meldingen, Exporteren/Importeren, Personen, Standaardinhoud, Opruimen, Opnieuw beginnen) gaat naar de vertaalbestanden.
- Het controlescript faalt als een sleutel ontbreekt in een taal die als compleet is aangemerkt.

## Tests
1. Zet Deutsch: geen Nederlandse tekst op Instellingen en Dag. Ontbrekende teksten staan in het Engels.
2. Zet Engels: geen Nederlandse regels, ook niet onder Engelse koppen.
3. De taalkiezer toont Deutsch, Français en Español alleen als die compleet zijn.
4. Verwijder in een compleet gemarkeerde taal één sleutel: het controlescript faalt.

---

# Briefing 2: Snel toevoegen en habit-formulier 

## Doel
Habits snel aanmaken zonder formulier. Er ontstaat nooit per ongeluk "elke dag". Plannen gebeurt in het bewerkscherm.

## Stap 0
1. Controleer of het datamodel een lege set dagen kan opslaan die iets anders betekent dan "elke dag". Lukt dat niet zonder schemawijziging: stoppen en melden.
2. Controleer waar het aanmaken van een habit nu bevestigd of via een formulier gaat.

## Gedrag: snel toevoegen
- Typen in het veld "New habit" en tikken op + of Enter slaat de habit direct op, met alleen de naam.
- Een nieuwe habit heeft geen dagen en geen tijd. Status: "Niet gepland".
- Het veld blijft gefocust en het toetsenbord blijft open, zodat de volgende habit direct getypt kan worden.
- Lege of alleen uit spaties bestaande namen worden genegeerd.
- Geen bevestiging en geen undo bij aanmaken. Snel toevoegen gaat voor.

## Gedrag: bewerkscherm
- Dagchips tonen de huidige staat. Tikken zet een dag aan of uit.
- Knop "Alles uit" (sleutel `habit_days_all_off`, minimaal 48 dp) zet alle dagen uit. Alleen in het bewerkscherm.
- Onder de chips staat een samenvatting die direct meeverandert:
  - geen dagen: "Niet gepland, alleen in je bibliotheek"
  - alle dagen, geen tijd: "Elke dag, zonder tijd"
  - dagen met tijd: "Ma, Wo, Vr om 08:00"
- Het tijdchip is uitgeschakeld zolang er geen dag is gekozen. Bij alle dagen uit wordt de tijd gewist.
- Opslaan is alleen uitgeschakeld bij een lege naam.

## Gedrag: niet gepland
- Verschijnt niet in de Dag-tab, stuurt geen meldingen en heeft geen percentage in de Maand-tab.
- Blijft zichtbaar en bewerkbaar in Habits en Inspiratie.
- Bestaande habits behouden hun dagen en tijden.

## Teksten
`habit_not_scheduled`, `habit_every_day_no_time`, `habit_days_all_off`

## Tests
1. Typ "Eten" en tik op +: de habit staat in de lijst als "Niet gepland".
2. Typ direct daarna een nieuwe naam: het veld is gefocust, het toetsenbord blijft open.
3. Een lege naam met + doet niets.
4. Bewerk een habit en tik op "Alles uit": alle dagen zijn uit, de samenvatting toont "Niet gepland", de tijd is gewist.
5. Zet een dag aan: de samenvatting verandert direct.
6. Een niet-geplande habit staat niet in de Dag-tab, stuurt geen melding en heeft geen percentage in Maand.
7. Na de update hebben bestaande habits dezelfde dagen en tijden.

---

# Briefing 3: Zoeken en suggesties 

## Doel
Minder ruis in de zoeksuggesties. De limiet van 3 blijft.

## Gedrag
- Zoeken matcht alleen op het begin van een woord. "et" geeft "Eten", niet "blanket" of "something".
- Maximaal 3 suggesties onder het zoekveld. De limiet staat op één plek: `SUGGESTION_LIMIT = 3`. De limiet geldt voor Habits én Personen.
- Volgorde: eigen habits eerst, daarna standaardhabits. Binnen die groepen komen treffers die met de zoekterm beginnen vóór treffers op een woordbegin.
- Er komt geen "Alle resultaten"-knop. De eigen habits blijven bereikbaar in de Habits-tab.
- De standaardinhoud (197 habits) blijft ongewijzigd.

## Stap 0
Zoek alle plekken waar een limiet of `take(...)` in de zoeklogica staat. Zet ze om naar de constante.

## Tests
1. Typ "e": precies 3 suggesties.
2. Typ "et": "Eten" staat bovenaan, "blanket" verschijnt niet.
3. Habits en Personen gebruiken dezelfde limiet.
4. Een eigen habit verschijnt vóór standaardhabits.

---

# Briefing 4: Hoofdletters en labels 

## Doel
Dagafkortingen en labels zijn overal in dezelfde vorm.

## Gedrag
- Dagafkortingen komen uit de systeemlocale, met hoofdletter: Ma, Di, Wo, Do, Vr, Za, Zo (of de lokale equivalent). Dit geldt overal: formulieren, Habits, Inspiratie en Maand.
- Labels beginnen met een hoofdletter en komen uit de vertaalbestanden. Bijvoorbeeld "Elke dag" in plaats van "every day". "In Habits" blijft.
- Geen hardcoded afkortingen of labels.

## Tests
1. Controleer de Dag-, Habits-, Inspiratie- en Maand-tab en de formulieren: alle dagafkortingen en labels hebben dezelfde vorm.
2. Wissel de taal: de afkortingen volgen de locale.

---

# Briefing 5: To-do gepland voor een andere dag 

## Doel
Na het plannen van een to-do voor een andere dag blijft duidelijk waar hij staat.

## Gedrag
- Wordt een to-do voor een andere dag dan vandaag aangemaakt, dan verschijnt een snackbar: "Gepland voor [datum]", bijvoorbeeld "Gepland voor zaterdag 12 december".
- De datum volgt de systeemlocale.
- Tikken op "Bekijk" zet de Dag-tab op die dag, met de to-do zichtbaar.
- De snackbar blijft minimaal 4 seconden staan.
- Geen extra knop of indicator. De ‹ en ›-pijlen blijven de enige manier om tussen dagen te wisselen.

## Teksten
`todo_planned_for` (met datum als parameter), `todo_view`

## Tests
1. Plan een to-do voor morgen: de snackbar toont de juiste datum.
2. Tik op "Bekijk": de Dag-tab staat op morgen en de to-do is zichtbaar.
3. De snackbar blijft minimaal 4 seconden staan.

---

# Briefing 6: Uitlegteksten en contrast 

## Doel
Uitleg in Instellingen is kort en leesbaar. Waarschuwingen staan waar ze nodig zijn, niet permanent in de lijst.

## Regels
- Onder een instelling staat maximaal één korte zin, alleen als de naam het gedrag niet al duidelijk maakt.
- Gebruik de bestaande kleurtokens. Pas bij een token onder 4,5:1 alleen de waarde van dat token aan, op één plek.
- Lettergrootte uitleg: 14 sp (web: 0,875 rem). Labels: 16 sp (web: 1 rem).
- "Auto" krijgt alleen "Volgt je apparaat". Labels die zichzelf uitleggen krijgen geen uitleg.

## Teksten (vervangen de bestaande sleutels)
- Pauze: "Geen meldingen of geluiden. Gemiste herinneringen worden niet later verstuurd."
- Geluid bij afvinken: "Speelt bij Gedaan. Volgt je volume en stille modus."
- Batterijbesparing: "Sommige telefoons stellen meldingen uit. Zet batterijoptimalisatie uit voor CrossHabit."
- Dagplanning: "Alleen voor het tabblad Dag."
- Standaardinhoud: "Zet standaard personen en habits terug."

De waarschuwingen die hier verdwijnen, staan in briefing 8 (bevestigingen) en briefing 9 (export en import).

## Contrastcontrole (verplicht)
1. Noteer per tokenpaar (secundaire tekst op achtergrond) de hexwaarden voor licht en donker.
2. Bereken de ratio met een WCAG-calculator.
3. Draai Accessibility Scanner op een echt Android-toestel: Instellingen en Dag, beide modi.
4. Paren onder 4,5:1 worden via het token aangepast en opnieuw gemeten.

## Tests
1. Elke instelling heeft maximaal één zin uitleg.
2. Alle secundaire tekst haalt 4,5:1 in licht en donker, met de gemeten ratio's in het overzicht.
3. Duits en Nederlands: geen fallback naar de andere taal (zie briefing 1).

---

# Briefing 7: Categorie pauzeren, vegen en banner (5.4.2)

## Doel
Categorieën kunnen gepauzeerd worden. Habits in een gepauzeerde categorie verschijnen niet in de Dag-tab en sturen geen meldingen. Ze blijven bewaard en zichtbaar in Habits, Inspiratie en Maand.

## Stap 0
1. Zoek waar categorieën functioneel worden gebruikt (`grep -rn -i "category" app/src/main --include=*.kt`). Meld conflicten.
2. Zoek waar meldingen worden ingepland (AlarmManager of WorkManager) en of de planning bij het inplannen of bij het afgaan wordt gecontroleerd.
3. Zoek hoe een categorie wordt verwijderd en wat er met de habits gebeurt. Dat gedrag blijft zo.
4. Zoek waar de voortgangsbalk en de teller "x/y" worden berekend.

## Gedrag
- Pauze per categorie, standaard uit. Habits zonder categorie vallen nooit onder een pauze.
- Een habit in een gepauzeerde categorie verschijnt niet in Gedaan, Gepland, Ongepland of To-do's. Hij stuurt geen meldingen.
- De voortgangsbalk en de teller "x/y" tellen gepauzeerde habits niet mee.
- De habit blijft zichtbaar in Habits, Inspiratie en Maand.

### Regel bovenaan de Dag-tab
- Verschijnt alleen als er vandaag habits van een gepauzeerde categorie gepland staan. Anders verschijnt er niets.
- Het getal is het aantal habits dat vandaag gepland zou staan en nu verborgen is, inclusief habits die vandaag al zijn afgevinkt. Het is niet het totaal in de categorie.
- Tekst: "%1$s gepauzeerd · %2$d verborgen" (`category_paused_banner`, met meervoud).
- Meerdere gepauzeerde categorieën worden samengevoegd tot één regel: "Work, Holiday gepauzeerd · 5 verborgen". Het getal is de som.
- Tikken opent Instellingen op de sectie Categorieën.
- De regel staat boven de voortgangsbalk.
- Verdwijnt zodra de pauze uit staat of er vandaag niets meer verborgen is.

### Meldingen
- Pauze aanzetten: geplande meldingen van die categorie direct annuleren. Uitzetten: opnieuw inplannen.
- Bij het afgaan van een melding: controleren of de categorie gepauzeerd is. Zo ja, niets tonen.
- De globale Pauze staat los hiervan en verandert niet.

## Opslag
- Gepauzeerde categorie-ID's als set in DataStore, sleutel `paused_category_ids`.
- Bij verwijderen van een categorie: de ID uit de set halen.
- Geen wijziging aan het Room-schema.

## Instellingen: sectie Categorieën
- Per rij: naam, aantal habits (bijvoorbeeld "Work · 76 habits") en een schakelaar "Gepauzeerd" (`category_paused_switch`).
- Op smalle schermen (360 dp) staat het aantal op een tweede regel.
- Vegen naar links of rechts toont "Bewerken" en "Verwijderen". Een volledige veeg voert nooit direct een actie uit. Er moet altijd op een knop getikt worden.
- Vegen over de schakelaar verandert de schakelaar niet.
- "Bewerken": dialoog met de huidige naam. Opslaan is uitgeschakeld bij een lege of dubbele naam.
- "Verwijderen": altijd een bevestiging. De tekst noemt de categorie, het aantal habits en wat er met die habits gebeurt. Annuleren laat alles staan.
- Bewerken en Verwijderen zijn ook beschikbaar als toegankelijkheidsacties (TalkBack).
- Onder de lijst: "Nieuwe categorie" met Toevoegen, ongewijzigd. Nieuwe categorieën staan niet gepauzeerd.
- Uitleg (`category_pause_explanation`): "Gepauzeerde categorieën verschijnen niet in Dag en sturen geen meldingen. Je habits blijven bewaard."

## Teksten
`category_paused_switch`, `category_pause_explanation`, `category_paused_banner`, `category_action_edit`, `category_action_delete`, `category_delete_title`, `category_delete_message`, `category_delete_confirm`, `category_delete_cancel`

## Niet in deze versie
Einddatum voor een pauze, filter in de Dag-tab, een wegklikbare banner, en een pauze in de Maand-statistiek.

## Tests
1. Work op pauze, geen Work-habits vandaag: geen banner.
2. Work op pauze, twee Work-habits vandaag: "Work gepauzeerd · 2 verborgen".
3. Eén Work-habit is vandaag al afgevinkt: "1 verborgen", en die habit staat niet in Gedaan.
4. Work en Holiday beide gepauzeerd: één regel met de som.
5. Tik op de regel: Instellingen opent op Categorieën.
6. Pauze uit: de banner verdwijnt en de habits komen terug.
7. Voortgangsbalk en teller tellen alleen niet-gepauzeerde habits.
8. Work-habit met tijd vandaag: geen melding. Work weer aan: meldingen opnieuw ingepland, geen dubbelen.
9. Globale Pauze aan met categorie uit: geen melding. Globale Pauze uit met categorie aan: geen melding voor die categorie.
10. Veeg links en rechts: Bewerken en Verwijderen zijn zichtbaar. Een volledige veeg voert niets uit.
11. Veeg over de schakelaar: de schakelaar verandert niet.
12. Verwijderen, daarna Annuleren: alles blijft. Verwijderen en bevestigen: de categorie is weg en de ID staat niet meer in de opslag.
13. TalkBack: Bewerken en Verwijderen zijn bereikbaar.
14. Op 360 dp passen naam, aantal, schakelaar en vegen-knoppen zonder afknippen.
15. Update op een bestaande installatie: alle categorieën niet gepauzeerd, alle habits behouden.
16. Nieuwe categorie: niet gepauzeerd.

---

# Briefing 8: Instellingen herindelen en Reset (5.4.3)

## Doel
Instellingen in een vaste volgorde en groepen. Verwijderen en resetten krijgen een bevestiging. Dit is herindelen, geen nieuwe functies.

## Volgorde van uitvoering
Na briefing 6 (uitleg en contrast) en 7 (categorie-sectie).

## Stap 0
1. Maak een lijst van alle huidige items in Instellingen met hun resource-sleutel en DataStore-sleutel. Die lijst controleer je na de herindeling.
2. Zoek waar Herstel standaardinhoud, Opnieuw beginnen en Opruimen de acties uitvoeren.

## Regels
- Verander geen DataStore-sleutels, geen Room-schema's en geen opslagnamen.
- Verander de functie van geen enkele instelling. Een instelling die aan stond, staat er na de herindeling nog aan.
- Groepskoppen gebruiken minimaal 4,5:1 contrast.

## Nieuwe volgorde
1. **Taal**: taalkiezer (alleen volledige talen, zie briefing 1).
2. **Weergave**: Licht, Donker, Auto.
3. **Dag**: Dagplanning (Compact, Groot; "Alleen voor het tabblad Dag."), Lettertype dagplanning (Handschrift, Standaard, met voorbeeldwoord), Geluid bij afvinken (schakelaar en "Test geluid"). Geluid verhuist uit Meldingen; de DataStore-sleutel blijft gelijk.
4. **Habits en categorieën**: de categorielijst uit briefing 7 en "Nieuwe categorie".
5. **Meldingen**: Pauze (schakelaar), Batterijbesparing (uitleg en knop "Batterij-instellingen").
6. **Gegevensbeheer**: Exporteren, Importeren, Personen exporteren, Personen importeren (als aparte rijen, zie briefing 9), en Opruimen. Tussen de rijen minimaal 8 dp.
   - Onder de groepskop geen vaste back-uptekst (zie briefing 9).
   - Opruimen: twee rijen, "Gedane habits" en "Afgeronde to-do's", elk met aantal en oudste datum.
7. **Herstellen**: minimaal 24 dp ruimte boven de groepskop. Groepskop in de bestaande kleur voor destructieve acties. Bevat Herstel standaardinhoud en Opnieuw beginnen.

## Bevestigingen

**Herstel standaardinhoud** (één dialoog)
- Titel: "Standaardinhoud herstellen?"
- Tekst: "Standaard personen en habits in Inspiratie worden teruggezet naar de oorspronkelijke versie. Je aanpassingen daarin gaan verloren. Je eigen personen en habits blijven staan."
- Knoppen: "Annuleren" (standaard) en "Herstellen" (tekstknop).

**Opnieuw beginnen** (twee stappen)
- Stap 1. Titel: "Alles wissen?" Tekst: "Alle habits, categorieën, personen, dagplanning en afvinkgeschiedenis worden verwijderd. Dit kan niet ongedaan worden gemaakt." Knoppen: "Eerst back-up maken" (opent Exporteren, wist niets), "Annuleren", "Doorgaan".
- Stap 2. Titel: "Typ RESET om te bevestigen." Een invoerveld met "RESET" als voorbeeld. De knop "Reset app" is uitgeschakeld tot de invoer exact "RESET" is (hoofdletters, zonder spaties aan de randen). "Annuleren" is altijd bereikbaar.
- Het invoerveld en de knop "Reset app" blijven zichtbaar boven het toetsenbord. Android: adjustResize of imePadding op de dialoog. Web: de knop blijft zichtbaar bij een geopend toetsenbord (visualViewport of een vaste onderbalk).
- Annuleren in een van beide stappen: alles blijft ongewijzigd.

**Opruimen** (per rij)
- Titel: "Gedane habits opruimen?" of "Afgeronde to-do's opruimen?"
- Tekst met aantal en oudste datum: "3 registraties verwijderd, oudste van december. Habits en planning blijven staan."
- Knoppen: "Annuleren" en "Opruimen".
- Bij nul items: de knop is uitgeschakeld met "Niets om op te ruimen".

## Teksten
`settings_group_*` (per groep), `reset_standard_*`, `reset_all_title`, `reset_all_body`, `reset_all_backup_first`, `reset_all_confirm_title`, `reset_all_confirm_hint`, `reset_all_confirm_button`, `cleanup_done_habits_title`, `cleanup_done_todos_title`, `cleanup_body` (met aantal en datum), `cleanup_nothing`

## Tests
1. De groepen staan in de volgorde van hierboven. Elk item staat precies één keer. Vergelijk met de lijst uit Stap 0.
2. Geluid bij afvinken staat onder Dag. Test geluid speelt af.
3. Elke instelling heeft na de herindeling dezelfde waarde.
4. Wissel de taal: de groepen blijven op hun plek, de koppen tonen de nieuwe taal.
5. Opnieuw beginnen, annuleren in stap 1: alles blijft. Herhaal annuleren in stap 2.
6. Opnieuw beginnen, "Eerst back-up maken": de export opent en er wordt niets gewist.
7. Typ "reset" (kleine letters) of "RESET " met spatie: "Reset app" blijft uitgeschakeld.
8. Typ "RESET": "Reset app" is actief. Tik erop: alles wordt gewist.
9. Het invoerveld en "Reset app" zijn zichtbaar terwijl het toetsenbord openstaat, op een smal scherm (360 dp).
10. Opruimen met nul items: de knop is uitgeschakeld.
11. Opruimen met items: na bevestiging is het aantal nul en blijven habits en planning staan.
12. Herstel standaardinhoud: de dialoog noemt het verlies, en eigen personen en habits blijven staan.
13. TalkBack leest de groepskoppen als kopjes.
14. De ruimte tussen Opruimen en Herstellen is zo groot dat een tik niet naar de andere knop gaat (360 dp).

---

# Briefing 9: Export en import, versleuteling en persoonsexport (5.4.4)

## Doel
Exports (volledig en alleen eigen personen) kunnen optioneel met een wachtwoord versleuteld worden. De persoonsexport bevat alleen eigen personen, niet de standaardpersonen.

## Uitgangspunt
- Eén gedeelde component voor export en één voor import. Gegevensbeheer en de kaart Personen roepen die aan.
- Het verschil is de parameter `scope`: "full" (alle data) of "persons" (eigen personen). Die bepaalt de inhoud en het type in de header.
- Knoppen en bestaande teksten blijven zoals ze zijn. Er komt alleen de versleutelingsoptie bij.

## Stap 0
1. Zoek hoe standaardpersonen zijn gedefinieerd en of ze vaste ID's hebben. Ontbreken vaste ID's én een vlag in het model: stoppen en melden. Een schemawijziging is niet toegestaan.
2. Controleer welke habits aan welke persoon hangen en of die habits los van de persoon bestaan.
3. Noteer de huidige exportdialoog en importflow.

## Selectie
- Persoonsexport: alle personen waarvan de ID niet in de standaardlijst staat, met hun habits, tijden en dagen. Standaardpersonen worden niet meegeëxporteerd, ook niet als ze zijn bewerkt.
- Habits die aan een standaardpersoon hangen, worden meegeëxporteerd als losse habits zonder persoon.
- Volledige export: ongewijzigd, alles.

## Versleuteling
- AES-256-GCM via javax.crypto of Google Tink. Geen eigen cryptografie.
- Sleutel: PBKDF2-HMAC-SHA256, minimaal 600.000 iteraties, salt van 16 bytes. Nonce van 12 bytes, willekeurig per export.
- Het wachtwoord wordt nooit opgeslagen: niet in DataStore, logs of het bestand.
- Extensie versleuteld: `.crosshabit`. Niet-versleuteld blijft `.json`.
- Header (niet versleuteld): formaatversie, type ("full" of "persons"), aantal personen en habits, KDF-parameters, salt en nonce.
- De volledige header wordt als associated data (AAD) meegegeven aan AES-GCM. Een aangepaste header maakt het bestand onleesbaar.

## Export-dialoog (zelfde flow op beide kaarten)
- Na de bestaande exportknop verschijnt de bestaande bevestiging, met een extra checkbox "Versleutelen met wachtwoord". Standaard uit, en elke keer opnieuw uit.
- Uit: export als .json zoals nu.
- Aan: velden voor wachtwoord en herhaling. Opslaan is alleen actief bij een gelijk wachtwoord van minimaal 8 tekens. Waarschuwing: "Als je dit wachtwoord vergeet, kan het bestand niet meer worden geopend."
- De samenvatting noemt wat er geëxporteerd wordt, bijvoorbeeld "2 eigen personen · 5 habits".
- Bij nul eigen personen is de persoonsexport uitgeschakeld.
Tekst na exporten:
Android: "Export geslaagd: bestand opgeslagen." / "Er is geen automatische back-up. Bewaar het bestand op een veilige plek."
Web: "Download gestart." / "Er is geen automatische back-up. Bewaar het bestand op een veilige plek."
Bij een geannuleerde of mislukte export verschijnt het niet. 

## Import-flow (zelfde op beide kaarten)
- Bij een .crosshabit-bestand vraagt de importflow om het wachtwoord, in dezelfde dialoog.
- Fout wachtwoord: "Wachtwoord klopt niet". Niets wordt gewijzigd.
- Verkeerd type: op de kaart Personen een volledige back-up, of op Importeren een persoonsbestand. De melding wijst naar de juiste kaart. Niets wordt gewijzigd.
- Ongeldige header of beschadigde inhoud: "Dit bestand kan niet worden gelezen". Niets wordt gewijzigd.
- Persoonsbestand: voegt alleen toe. Personen met een bestaande ID worden overgeslagen. Bestaande habits en categorieën worden niet overschreven.
- Oude .json-bestanden van vóór de update werken zoals nu.

## Teksten
`export_encrypt_checkbox`, `export_password`, `export_password_repeat`, `export_password_too_short`, `export_password_mismatch`, `export_password_lost_warning`, `export_backup_reminder`, `import_password_prompt`, `import_password_wrong`, `import_wrong_type`, `import_file_unreadable`

## Opslag
Geen nieuwe DataStore-sleutel. Geen exportdatum bijhouden.

## Tests
1. Persoonsexport zonder versleuteling: leesbaar JSON, type "persons", alleen eigen personen.
2. Standaardpersoon bewerken, daarna exporteren: staat niet in het bestand.
3. Versleutelde persoonsexport: niet leesbaar in een teksteditor, header toont "persons" en het juiste aantal.
4. Versleutelde export importeren met juist wachtwoord: personen met tijden en dagen komen terug.
5. Fout wachtwoord: melding, geen wijziging.
6. Header aanpassen (bijvoorbeeld het type wijzigen): "Dit bestand kan niet worden gelezen", geen wijziging.
7. Volledige back-up op de kaart Personen: melding over het juiste type, geen wijziging.
8. Persoonsbestand via Importeren: melding over het juiste type, geen wijziging.
9. Na een geslaagde export verschijnt de back-up-snackbar. Na een geannuleerde of mislukte export verschijnt die niet.
10. Twee exports van dezelfde data met hetzelfde wachtwoord geven verschillende bestanden.
11. Wachtwoord staat niet in bestand, logs of DataStore (grep op build-output en opslag).
12. Cross-platform: een bestand gemaakt op web wordt op Android geïmporteerd, en omgekeerd.
13. Persoonsexport en volledige export gebruiken dezelfde component.
14. Een oud .json-persoonsbestand van vóór de update importeert nog.
15. Alle talen: geen fallback naar een andere taal (zie briefing 1).

---

# Briefing 10: Maand-tab leesbaar (5.4.5)

## Doel
Per habit een teller, een percentage en een kalender. Cellen groter, contrast beter, percentage uitgelegd, en habits zonder afvinkingen verborgen.

## Volgorde
Web eerst, Android pas na goedkeuring.

## Stap 0
- Percentage: afgevinkte dagen gedeeld door geplande dagen tot en met vandaag. Controleer de noemer. Bij een habit die alleen op maandag en woensdag gepland staat, tellen alleen die dagen. Wijkt de formule af: stoppen en melden.
- Kalender: is een cel een button of een span? Is hij klikbaar?
- Strings en kleurtokens (licht en donker) noteren.

## Afmetingen

| Onderdeel | Android | Web |
|---|---|---|
| Minimale celgrootte, niet klikbaar | 40 dp | 40 px |
| Minimale celgrootte, klikbaar | 48 dp | 48 px |
| Ruimte tussen cellen | 4 dp | 4 px |
| Dagnummers en afkortingen | 14 sp | 0,875 rem |
| Cellen | vierkant | vierkant |

Op 360 dp of 360 px passen zeven kolommen van 40 met 4 ruimte, binnen de marges.

## Percentage
- Onder de maandtitel: "Percentage = afgevinkt ÷ geplande dagen tot vandaag" (`month_percent_explanation`).
- Per habit: "1× afgevinkt · 9 %" (`month_done_count`, met meervoud). Afgerond op een geheel getal.
- Geen geplande dagen in de gekozen maand: "–", niet 0 %.
- Gemiste gepauzeerde dagen tellen mee als gemist (zie briefing 7).
- Android: `NumberFormat.getPercentInstance(locale)`, maximumFractionDigits = 0. Geen hardcoded spatie.
- Web: `Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 })`. Uitleg in gewone tekst, niet in een title-attribuut.

## Verborgen habits
- Habits zonder afvinkingen in de gekozen maand worden niet getoond.
- Regel onderaan: "N habits zonder afvinkingen verborgen · Tonen" (`month_hidden_habits`). "Tonen" toont ze voor deze sessie.
- Verlaten van de tab zet de weergave terug op verborgen.
- Telt alleen habits die in die maand gepland stonden.
- Geen afvinkingen in de hele maand: "Nog niets afgevinkt deze maand." (`month_empty_state`).
- Android: state in de composable (remember). Web: useState, geen localStorage. "Tonen" is een button met aria-expanded.

## Kalenderraster
- Dagcellen minimaal de maten hierboven. Dagnummers en afkortingen minimaal 14.
- Contrast: dagnummers en afgevinkte tekst 4,5:1. Randen en niet-afgevinkte cellen 3:1.
- Afgevinkt: een gevulde vorm met een vinkje, niet alleen een andere tint.
- Dagen buiten de maand: alleen een dagnummer, niet klikbaar, niet meegeteld.
- Vandaag: rand van 2 dp (web: 2 px) in de accentkleur.
- Weekdagen: met hoofdletter, volgens briefing 4. Weekstart volgt de locale.
- Android: `WeekFields.of(locale).firstDayOfWeek`, `Modifier.weight(1f)` en `aspectRatio(1f)`.
- Web: `<table>` met `<th scope="col">`, `grid-template-columns: repeat(7, minmax(40px, 1fr))`, `aria-label` per cel ("11 december, afgevinkt"). Weekstart via `Intl.Locale.weekInfo` met vaste fallback.
- Klikbare cellen krijgen een zichtbare focusrand van minimaal 2 px.

## Teksten
`month_percent_explanation`, `month_done_count`, `month_hidden_habits`, `month_empty_state`, `month_percent_none`, `month_cell_done`, `month_cell_not_done`

## Niet in deze versie
Statistieken (streaks, weekgemiddelden), wijziging aan zoekveld, sorteerknop of filter, wijziging aan de Habits- of Dag-tab.

## Tests
1. Habit elke dag gepland, 1 afvinking in 11 dagen: "1× afgevinkt · 9 %".
2. Habit op maandag en woensdag gepland, 2 afvinkingen op die dagen: 100 %.
3. Habit zonder geplande dagen in de maand: "–".
4. Gemiste gepauzeerde dag telt mee als gemist.
5. Nul-afvinkingen verborgen, regel met juist aantal. "Tonen" toont ze. Tab verlaten en terugkomen verbergt ze weer.
6. Alle habits zonder afvinkingen: lege-staattekst, geen lege lijst.
7. Op 360 dp: alle cellen minimaal 40 breed en hoog. Klikbare cellen minimaal 48.
8. Contrast gemeten in licht en donker, ratio's in het overzicht.
9. Grijstinten: afgevinkt en niet-afgevinkt zijn te onderscheiden, en vandaag is herkenbaar aan de rand.
10. Schermlezer leest datum en status per cel voor.

---

# Briefing 11: Dag, Gedaan-groep en plaatsing (5.4.6)

## Doel
Gedaan toont alle afgeronde items van de dag en kan op vier plekken tussen de groepen staan.

## Stap 0
1. Controleer hoe de volgorde binnen Gedaan nu wordt bepaald. Heeft het model een sorteerveld voor de volgorde per dag? Zo nee: stoppen en melden.
2. Controleer hoe een to-do-afronding is opgeslagen (zie briefing 13). Bij één vlag: het to-do-deel van deze briefing niet bouwen en melden.
3. Controleer of er al drag-and-drop bestaat voor habits en to-do's, en welke bibliotheek dat gebruikt.

## Inhoud
- Gedaan toont de afgevinkte habits en de afrondingen van to-do's van de gekozen dag.
- Habits staan eerst, daarna to-do's.
- Een habit krijgt geen label. Een to-do krijgt "To-do" (`todo_type_label`).
- Een to-do die vandaag is afgerond, staat in Gedaan én in het archief (briefing 13).
- Kop: "Gedaan · N" (`day_done_header`, met meervoud). Altijd "Gedaan", nooit "Done".
- Leeg: "Nog niets gedaan vandaag." (`day_done_empty`). De groep verdwijnt nooit.
- De groep is niet inklapbaar.

## Volgorde binnen Gedaan
- Items slepen is alleen binnen hetzelfde type. Habits blijven boven de to-do's.
- Een item dat buiten de groep wordt gesleept, keert terug naar zijn plek in Gedaan. De status verandert niet.
- Gedaan-items kunnen niet naar Gepland, Ongepland of To-do's. Zo kan niemand per ongeluk iets ongedaan maken.
- De volgorde binnen elk type blijft bewaard voor die dag, ook na het sluiten van de app.

## Plaatsing van de groep
- Gedaan kan op vier plekken staan. Die zijn gekoppeld aan `done_group_position` (DataStore, geheel getal):
  - 0: direct onder de voortgangsbalk en de regel bovenaan, boven Gepland
  - 1: tussen Gepland en Ongepland
  - 2: tussen Ongepland en To-do's
  - 3: onderaan (standaard)
- Het groepskopje wordt gesleept. Een item slepen verplaatst het item binnen Gedaan, nooit de groep.
- Tijdens het slepen toont de lijst een duidelijke invoegmarkering tussen de groepen.
- De andere groepen blijven in hun onderlinge volgorde. Zie briefing 12 voor de beweging.
- De voortgangsbalk en de regel bovenaan (briefing 7) staan altijd bovenaan, boven Gedaan.
- Verplaatsen zonder slepen moet ook kunnen, via een menu of TalkBack-actie.

## Teller
De voortgangsbalk en de teller "x/y" tellen afgeronde to-do's niet mee.

## Tests
1. Standaard staat Gedaan onderaan. De volgorde van de andere groepen klopt.
2. Sleep het groepskopje naar elke plek (0 tot en met 3). De andere groepen blijven in hun volgorde.
3. Positie 0: de voortgangsbalk en de regel bovenaan staan nog steeds bovenaan.
4. Sluit en open de app: de plek blijft.
5. Sleep een item binnen Gedaan: het groepskopje verplaatst niet mee.
6. Habit en to-do afvinken: de habit staat boven de to-do, het label staat alleen bij de to-do.
7. Sleep een to-do boven een habit: de to-do blijft onder de habits.
8. Sleep een Gedaan-item naar Gepland: het keert terug naar Gedaan, status blijft afgerond.
9. De teller telt to-do's niet mee.
10. Gepauzeerde categorie: haar habits staan niet in Gedaan.
11. Verplaatsen via menu of TalkBack werkt zonder slepen.
12. De kop van Gedaan heeft een kopniveau dat past bij de andere groepen.

---

# Briefing 12: Dag, afvinkanimatie (5.4.6)

## Doel
Een afgevinkte habit verspringt niet. Hij trekt zich eerst terug in de diepte en landt daarna met een kleine pop op zijn nieuwe plek. De animatie blokkeert de invoer niet: de gebruiker kan direct de volgende habit afvinken.

## Volgorde
Web eerst, Android pas na goedkeuring. Werkt op elke plek van Gedaan (briefing 11).

## Stap 0
1. Meet de huidige duur van de afvinkanimatie, van afvinken tot verschijnen in Gedaan. Noteer het getal.
2. Zoek de lijstcomponent en de huidige animatie bij afvinken.
3. Controleer of de invoer nu wordt geblokkeerd tijdens de animatie. Meld het als dat zo is.

## Tijdlijn bij afvinken (900 ms bij 1 tot 5 rijen, oplopend tot 1100 ms)
D is de duur van de band, volgens de regel "Duur van de band" hieronder (400 tot 600 ms).
- **0 tot 150 ms, voorwaartse stoot:** doorstreping en vinkje zoals nu. De rij schaalt van 1,00 naar 1,04 en veert terug naar 1,00. Web: `cubic-bezier(0.34, 1.56, 0.64, 1)`. Android: spring met dampingRatio 0.6 en stiffness medium.
- **150 tot 500 ms, terugtrekken in de diepte:** de rij schaalt naar 0,92, schuift 4 dp (web: 4 px) naar beneden en vervaagt van 100% naar 0% opacity. Alles met ease-in-out. De schaduw wordt lichter tot hij weg is.
- **500 tot 500 + D ms, de band schuift:** de lege ruimte klapt in op de bronplek en opent zich op de doelplek. Alle rijen in de band bewegen synchroon, met duur D en ease-in-out (zie "Rijen die meebewegen").
- **550 tot 850 ms, landen in Gedaan:** de habit wordt zichtbaar op zijn nieuwe plek. Opacity van 0% naar 100%, ease-out.
- **500 + D − 200 tot 500 + D ms, pop:** de habit veert op zijn plek. Schaal van 0,92 naar 1,05 en terug naar 1,00, met spring dampingRatio 0.55 en stiffness medium. De pop eindigt op hetzelfde moment als de band stilstaat.

## Ongedaan maken
Spiegelbeeld van hierboven:
- 0 tot 500 ms: de rij in Gedaan trekt zich terug (schaal naar 0,92, 4 dp naar beneden, opacity naar 0%, ease-in-out). Het vinkje verdwijnt.
- 500 tot 500 + D ms: de band beweegt (zelfde regels als hierboven).
- 550 tot 850 ms: de habit landt op zijn plek in de groep, met dezelfde fade en pop. De verschuiving van 4 dp gaat terug naar 0.

## Invoer blijft vrij
- De gebruiker kan tijdens de animatie direct andere habits afvinken. Een tik start meteen en wordt niet in de wachtrij gezet.
- Animaties lopen parallel. Als de band van de ene animatie nog beweegt en de andere begint, wordt de eindpositie berekend uit de huidige lijst. Er ontstaan geen sprongen.
- Geen modaal scherm, geen overlay en geen vergrendeling van de lijst tijdens de animatie.

## Rijen die meebewegen
- Rijen buiten de band blijven stil. Een rij hoort bij de band als zijn positie in de lijst verandert.
- De band beweegt als één blok: alle rijen krijgen dezelfde duur en dezelfde ease-in-out.
- Groepskoppen horen bij hun items. Een groepskop verschuift altijd mee met de rijen van zijn groep.
- Verplaatsen van de groep Gedaan: de groep (kop en alle items) is het blok. De groepen ertussen schuiven in dezelfde beweging mee.

### Duur van de band
De duur D hangt af van het aantal rijen N dat de band verplaatst. Groepskoppen tellen mee als rijen.
- N van 1 tot en met 5: D = 400 ms.
- N vanaf 6: D = 400 ms + 20 ms per extra rij, dus 420 ms bij 6 rijen.
- Maximum D = 600 ms, bereikt bij 15 rijen. Bij nog meer rijen blijft D op 600 ms.

Doel: korte verplaatsingen blijven snel, en lange verplaatsingen blijven rustig in plaats van te snel.
De getallen 400, 20 en 600 zijn instelbare waarden. Pas de landing en de pop mee aan als je D verandert, zodat ze eindigen wanneer de band stilstaat.

## Regels
- Schaal tussen 0,92 en 1,05. Veren alleen bij de voorwaartse stoot en de landing-pop. Geen rotatie, geen blur, geen andere overshoot.
- Verschuiving altijd naar beneden, maximaal 4 dp.
- De animatie speelt niet af als de habit al in Gedaan stond (bijvoorbeeld bij het opnieuw laden van de tab).
- Android: `graphicsLayer` voor scaleX, scaleY, translationY en alpha. Geen rotationX of rotationY.
- Web: `transform: scale()` en `translateY()` met `transform-origin` in het midden van de rij, en opacity. Geen `perspective`, tenzij het anders niet werkt.

## Verminderde beweging
- Web (`prefers-reduced-motion: reduce`): alleen een vervaging van 200 ms, geen schaal, pop of verschuiving. De invoer blijft vrij.
- Android (animaties uit): direct wisselen.

## Meten (verplicht)
- Android: Ontwikkelaarsopties, Animatieschaal 10x. Web: Chrome DevTools, Animations-paneel, snelheid 10%.
- Neem de afvinkactie op met 60 fps en controleer frame voor frame.
- Lever de gemeten totaalduur mee, voor 1 rij en voor 15 rijen, en vergelijk die met Stap 0.

## Tests
1. Voorwaartse stoot: schaal gaat omhoog naar 1,04 en veert terug naar 1,00 binnen 150 ms.
2. Terugtrekking: schaal naar 0,92, 4 dp naar beneden, opacity loopt geleidelijk naar 0 tussen 150 en 500 ms.
3. Geen enkele rij buiten de band beweegt in de eerste 500 ms (60 fps-opname).
4. De band (rijen en groepskoppen) schuift als één blok, met duur D: 400 ms bij 1 tot 5 rijen, 600 ms bij 15 rijen of meer.
5. Rijen tussen bron en doel bewegen synchroon met het inklappen en openen. Test beide richtingen: landen onderaan en landen boven Gepland.
6. Landing: opacity loopt over 300 ms op (550 tot 850 ms). De pop gaat onder 1,00, boven 1,00 en terug naar 1,00, en eindigt samen met de band.
7. De totale duur is ongeveer 900 ms bij 1 tot 5 rijen, en ongeveer 1100 ms bij 15 rijen of meer. Gemeten en gerapporteerd.
8. Vier habits snel achter elkaar afvinken: elke tik reageert direct, en alle animaties lopen door zonder sprongen of vastlopen.
9. Een tik op een volgende habit tijdens de band-beweging van de vorige: de tweede animatie start direct en de eindpositie klopt.
10. Ongedaan maken spiegelt de animatie.
11. Met verminderde beweging: alleen de vervaging van 200 ms, en de invoer blijft vrij.
12. Een habit die al in Gedaan stond, wordt bij het laden van de tab niet geanimeerd.
13. Op een afgevinkte rij met schaduw verdwijnt de schaduw mee met de terugtrekking.
14. Verplaatsen over 1 rij duurt 400 ms. Verplaatsen over 15 rijen of meer duurt 600 ms. Bij 6 tot 14 rijen ligt de duur daartussen, en de band blijft één blok.

---

# Briefing 13: Archief en terugzetten (5.4.7)

## Doel
Afrondingen van to-do's worden per dag opgeslagen, zoals habits. Het archief toont alle afrondingen. Een afronding kan vanuit het archief naar een eerdere dag worden teruggezet.

## Stap 0
1. Controleer hoe een to-do-afronding is opgeslagen. Heeft een afronding een datum (één regel per to-do per dag), of is er maar één vlag "gedaan"? Bij één vlag: deze briefing niet bouwen en melden. Een schemawijziging is niet toegestaan.
2. Controleer hoe het archief to-do's ophaalt en of het per datum sorteerbaar is.

## Afronden
- Een to-do afronden voegt een afronding toe voor vandaag. De to-do verschijnt in Gedaan van vandaag én als regel in het archief.

## Archief
- Plaats: onder het kopje To-do's.
- Toont alle afrondingen, nieuwste eerst.
- Elke afronding is één regel: de naam van de to-do en de datum van die afronding.
- Een to-do die meerdere keren is afgerond, staat meerdere keren in het archief, elk met zijn eigen datum.
- Geen aparte markering voor teruggezette afrondingen. De datum is voldoende.
- Leeg: "Nog geen afgeronde to-do's." (`archive_empty`).

## Terugzetten
- Bij elke regel de knop "Terugzetten" (`archive_restore`).
- Tikken opent een datumkiezer (`archive_restore_title`). Alleen vandaag en eerdere dagen zijn kiesbaar. De standaarddatum is de oorspronkelijke afrondingsdatum.
- Bevestigen voegt een afronding toe voor de gekozen dag. Die verschijnt in Gedaan op die dag én als nieuwe regel in het archief.
- Is de to-do op die dag al afgerond: de knop is uitgeschakeld met "Al gedaan op deze dag" (`archive_restore_already`).
- Terugzetten verwijdert niets. Het originele archief-item blijft staan.
- Teruggezette afrondingen verschijnen niet in de open To-do's en tellen niet mee in de Maand-tab.
- Mislukt het terugzetten: alles blijft ongewijzigd, en "Terugzetten is niet gelukt" (`archive_restore_failed`).
- Geen animatie bij terugzetten vanuit het archief.

## Teksten
`archive_header`, `archive_empty`, `archive_restore`, `archive_restore_title`, `archive_restore_already`, `archive_restore_failed`

## Niet in deze versie
Zoekfunctie in het archief, label voor teruggezette afrondingen.

## Tests
1. Een to-do vandaag afronden: Gedaan van vandaag en een archief-regel met de datum van vandaag.
2. Terugzetten naar gisteren: Gedaan van gisteren, en het archief toont een tweede regel met gisteren.
3. Het originele archief-item blijft staan.
4. De datumkiezer laat geen toekomstige dagen toe.
5. Opnieuw terugzetten naar dezelfde dag: knop uitgeschakeld met "Al gedaan op deze dag".
6. De teruggezette afronding staat niet in de open To-do's.
7. Een mislukte terugzetting: archief ongewijzigd, melding zichtbaar.
8. Het archief staat onder To-do's, nieuwste eerst.
9. Datumkiezer en "Terugzetten" zijn bedienbaar met een schermlezer.
