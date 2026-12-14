# CrossHabit: verbeterbriefing web en Android

Live webversie: https://tkelder.github.io/crosshabit-web/

Deze briefing bevat kleine visuele en functionele verbeteringen. Werk eerst de webversie af. De Android-versie komt pas daarna aan de beurt, en alleen na goedkeuring van de webversie (de webversie moet dan online staan). Het is de bedoeling dat je de wijzigingen zorgvuldig uitvoert en daarna test in de genoemde browsers. Vraag gerust als iets niet duidelijk is.

---

## Deel 1: Webversie

### 1. Delen-knop werkt niet in Firefox op Android

**Nu:** De knop "Delen" doet niets in Firefox op Android.

**Gewenst:** De knop opent het deelmenu van het besturingssysteem, of valt terug op kopiëren naar het klembord met een korte bevestiging als delen niet beschikbaar is.

**Klaar als:** Delen werkt in Firefox op Android en in Chrome op Android. Als delen niet wordt ondersteund, verschijnt een bevestiging dat de link is gekopieerd.

---

### 2. Zoekveld "Zoek of typ een habit" boven het toetsenbord in Vanadium (Android)

**Nu:** In Vanadium op Android verdwijnt het zoekveld achter het toetsenbord en is het niet zichtbaar terwijl je typt.

**Gewenst:** Het zoekveld blijft zichtbaar boven het toetsenbord, net als in de andere browsers.

**Klaar als:** In Vanadium op Android is het veld "Zoek of typ een habit" zichtbaar terwijl je typt, en de lijst met resultaten schuift mee zonder het veld te bedekken.

---

### 3. Streepjes van het beige vinkje (rondjes-icoon) zijn beige

**Nu:** De radiale streepjes die verschijnen bij het toevoegen van een habit aan een persoon, rond het beige vinkje (rondjes-icoon), hebben een andere kleur.

**Gewenst:** De streepjes zijn beige, in dezelfde kleur als het vinkje zelf.

**Klaar als:** De streepjes zijn beige in lichte en donkere modus, en het contrast met de achtergrond is voldoende.

---

### 4. Plus- en min-knoppen in de daglijst gelijke grootte, zonder kleine tekst

**Nu:** De plus- en min-knoppen die een habit in de daglijst zetten, zijn kleiner dan voorheen. Er staat een kleine tekst bij die aangeeft wat de knop doet. Hetzelfde geldt voor de knoppen Sorteren en Nieuwe map.

**Gewenst:**
- De plus- en min-knoppen zijn even groot als voorheen.
- De kleine tekst die aangeeft wat de knop doet, verdwijnt, bij de plus- en min-knoppen en bij de knoppen Sorteren en Nieuwe map.

**Let op:** Eerdere afspraken vroegen om een zichtbaar label bij de knop Nieuwe map op mobiel. Deze opdracht heft die eis op. Het icoon moet dus zonder tekst herkenbaar zijn. Tooltips op desktop mogen blijven.

**Klaar als:** De plus- en min-knoppen hebben dezelfde grootte als voorheen, de kleine tekst is weg, en de knoppen Sorteren en Nieuwe map tonen alleen hun icoon.

---

### 5. Plusicoon in de knop "Habit toevoegen aan Habit-bibliotheek" gecentreerd

**Nu:** Het vinkicoon in de knop staat niet horizontaal en verticaal gecentreerd nadat het plusicoon geanimeerd veranderd. Na een tik wisselt de knop te snel terug naar een gewone plusknop.

**Gewenst:**
- Het vinkicoon met groen eromheen staat exact horizontaal en verticaal gecentreerd in de knop.
- Na het toevoegen blijft de bevestiging (de knop toont het vinkje of de bevestigingsstaat) zichtbaar voor een korte, vaste tijd voordat hij terugwisselt naar de plus.
-De streepjes moeten op dezelde manier verdwijnen als wanneer je iets afvinkt in je daglijst.

**Klaar als:** Het plusicoon is gecentreerd in de knop op desktop en mobiel, en de knop wisselt pas na de vaste bevestigingstijd terug naar de plus.


---

### 6. Icoontje linksonder bij een habit in de Habit-bibliotheek groter

**Nu:** Het kleine icoon linksonder bij een habit in de Habit-bibliotheek is te klein om te herkennen.

**Gewenst:** Het icoon wordt iets groter, zodat duidelijk is wat het voorstelt. Houd de vorm en de werking gelijk.

**Klaar als:** Het icoon is herkenbaar op mobiel en desktop, zonder dat de rij of de tekst naast het icoon verschuift.

---

### 7. Streepjes van het groene plusicoon (habit toevoegen in Habit-bibliotheek) lichtgroen

**Nu:** De streepjes die uit het groene plusicoon komen bij het toevoegen aan de Habit-bibliotheek, hebben de huidige kleur.

**Gewenst:** De streepjes zijn lichtgroen. Het plusicoon zelf blijft ongewijzigd.

**Klaar als:** De streepjes zijn lichtgroen in lichte en donkere modus, en het contrast is voldoende.

---
### 8. 

**Nu:** Fade overgang bij quotes te snel.

**Klaar als:** Fade overgang naar nieuwe quote langzamer gaat.

---


## Deel 2: Testen (webversie)

Test de wijzigingen in:

- Safari op iOS en Mac
- Firefox op desktop en Android
- Chrome op desktop en Android
- Vanadium op Android

Controleer zowel de lichte als de donkere modus, en de stand Groot.

---

## Deel 3: Android-versie (later, na goedkeuring)

Pas dit deel pas uit handen als de webversie online staat en is goedgekeurd. De punten hieronder gelden ook voor de Android-app CrossHabit (versie 5.4 of hoger). Controleer per punt of het in de Android-app bestaat en werk het dan bij:

- Plus- en min-knoppen in de daglijst gelijk groot, zonder kleine tekst bij de knoppen.
- Vinkicoon in de knop Habit-bibliotheek gecentreerd, en de bevestigingstijd voordat het terugwisselt.
- Icoon linksonder in de Habit-bibliotheek iets groter.
- Streepjes van het beige vinkje beige, en van het groene plusicoon lichtgroen.

Punten 1 en 2 (Delen in Firefox en het zoekveld in Vanadium) zijn specifiek voor de webversie. Controleer bij de Android-app of er een eigen deelknop of zoekveld is en werk die alleen bij als het probleem zich daar ook voordoet.

**Klaar als:** De Android-app toont dezelfde visuele wijzigingen als de webversie, en de goedgekeurde webversie is de referentie.
