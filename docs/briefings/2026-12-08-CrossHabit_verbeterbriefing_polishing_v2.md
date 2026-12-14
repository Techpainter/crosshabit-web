# CrossHabit: verbeterbriefing

Doel: drie verbeteringen in de app (Android, versie 5.4 / 5.5-werk): verwijderde habits in Maand, de fontkeuze in Dagplanning, en tijd en dagen in Inspiratie. Wijzig niets anders dan wat hieronder staat.

---

## 1. Verwijderde habits en de tab Maand

### Uitgangspunt

Verwijderen uit de habit library werkt al: de habit verdwijnt daar. Deze briefing gaat over wat er daarna gebeurt, namelijk de geschiedenis in Maand, de groep Archief en de vegen. Het gewenste gedrag staat in de kernregel hieronder.

### Kernregel

- Na verwijderen staat de habit **niet meer** in de library, in Dag of in de planning.
- De habit blijft **wel** zichtbaar in de tab Maand zolang er ooit iets van hem is afgevinkt. Die afvinkgeschiedenis telt mee in de statistieken.
- Pas bij definitief verwijderen in Maand verdwijnt de geschiedenis.

### Verwijderen uit de library

- Eén tik, zonder bevestigingsvenster.
- Direct daarna verschijnt onderin een melding "Ongedaan maken", een paar seconden zichtbaar. Tikken daarop herstelt de habit volledig, met afvinkingen en statistieken.
- Na het verlopen van de melding verdwijnt de habit uit library, Dag en planning. Zijn geschiedenis blijft in Maand.
- Dit raakt alleen die ene habit. Alle andere habits, met hun afvinkingen, volgorde, mappen en meldingen, blijven ongewijzigd.

### De tab Maand

- Actieve habits staan bovenaan.
- Verwijderde habits met afvinkgeschiedenis staan onderaan, in een inklapbare groep met de naam "Archief" en het aantal erbij, bijvoorbeeld "Archief (3)".
- De groep is standaard dicht en klapt open en dicht bij tikken op de kop.
- Heeft geen enkele verwijderde habit geschiedenis, dan toont Maand geen lege groep.
- In de groep Archief kan elke habit worden hersteld of definitief verwijderd. Dat gebeurt met de vegen hieronder.
- Hun afvinkingen tellen mee in de statistieken.

### Vegen in Maand

Elke veeg toont eerst een knop. Er wordt nooit direct iets gewist of gewijzigd.

| Habit in Maand | Veeg naar rechts | Veeg naar links |
|---|---|---|
| Actief | Opent een naambewerking. Alleen het naamveld is te wijzigen, met een opslaan-knop. Sluiten zonder opslaan verandert niets. | Geen actie |
| Verwijderd (in groep Archief) | Toont "Herstellen". Tikken zet de habit terug in de library, met zijn volledige geschiedenis en laatste instellingen. | Toont een rode knop "Verwijderen" |

Wijzigingen aan dagen, tijden, categorie of map gebeuren alleen in Habit bewerken in de library of in Inspiratie. Actieve habits verwijder je alleen in de library.

### Definitief verwijderen

- Tikken op "Verwijderen" haalt de habit direct uit de groep "Archief" en toont een melding "Ongedaan maken", een paar seconden zichtbaar. De afvinkgeschiedenis is op dat moment nog niet gewist.
- Tikken op "Ongedaan maken" herstelt alles.
- Na het verlopen van de melding is de wis definitief en worden de statistieken van Maand bijgewerkt.

### Wat te doen

1. Zoek waar de habit library wordt opgebouwd. Haal de lijst niet uit afvinkgeschiedenis of logrecords, want verwijderde habits horen er niet in.
2. Bij verwijderen uit de library: bewaar de habit en zijn afvinkingen met de markering "verwijderd" in plaats van ze direct te wissen.
3. Zorg dat library, Dag en planning verwijderde habits uitsluiten. Maand toont ze onderaan in de inklapbare groep "Archief", waar ze hersteld of definitief verwijderd kunnen worden.
4. "Ongedaan maken" herstelt de habit en zijn afvinkingen volledig, zolang de melding zichtbaar is.
5. Bouw de vegen in Maand zoals in de tabel. Een veeg wist of wijzigt nooit direct.
6. Wis bij definitief verwijderen de afvinkgeschiedenis pas na het verlopen van de melding, en controleer daarna dat de statistieken van Maand kloppen.
7. Zorg dat een verwijderde habit niet via een aparte koppeling (bijvoorbeeld een ID in de dagplanning of in een persoon) terugkomt in de library, Dag of als actieve habit in Maand.

### Test

1. Verwijder een afgevinkte habit uit de library en tik op "Ongedaan maken". Alles moet terugkomen. Verwijder opnieuw en wacht tot de melding verdwijnt. Controleer dat de habit niet meer in library, Dag of planning staat, maar wel in Maand met zijn geschiedenis.
2. Veeg op die verwijderde habit naar rechts. "Herstellen" verschijnt. Tik erop: de habit staat weer in de library met zijn geschiedenis.
3. Verwijder opnieuw. Veeg naar links: "Verwijderen" verschijnt en er gebeurt niets zonder tikken. Tik erop en daarna op "Ongedaan maken": de habit blijft staan. Tik opnieuw op "Verwijderen" en wacht tot de melding verdwijnt. Controleer dat habit en geschiedenis weg zijn en dat de statistieken kloppen.
4. Test vegen op een actieve habit: rechts opent alleen een naambewerking, links doet niets.
5. Controleer dat alle andere habits onveranderd zijn.
6. Herstart de app na elke stap.

---

## 2. Lettertype-keuze in 'Weergave dagplanning' binnen instellingen

### 2a. Uitlijning van de voorbeeldwoorden

Probleem: 'Wandelen' rechts staat niet op de hoogte van 'Wandelen' links, en 'Standaard' staat niet uitgelijnd met 'Handgeschreven'.

Fix: laat elk paar woorden in dezelfde rij staan, met dezelfde font-size, dezelfde line-height en dezelfde verticale uitlijning (center). Gebruik een grid met twee kolommen van gelijke breedte.

### 2b. Ontwerp van de fontkaarten

- **Twee gelijke kaarten naast elkaar.** Een grid met twee kolommen van exact gelijke breedte en een vaste hoogte, bijvoorbeeld 56 à 64 dp. De kaarten staan altijd naast elkaar, in elke taal.
- **Tekst gecentreerd, horizontaal en verticaal.** Zo vallen 'Wandelen' en 'Standaard' op dezelfde hoogte.
- **Het voorbeeldwoord wordt groter bij 'Groot', de kaart niet.** In Compact en Groot hebben 'Handgeschreven' en 'Standaard' dezelfde tekstgrootte, zodat ze even groot lijken. Past het langste woord niet binnen de kaart, verklein dan de tekst tot een vaste minimumgrootte. De kaart zelf verandert nooit van grootte.
- **Genoeg marge aan alle kanten**, vooral bij 'Groot'.
- **Simpel en gelijk van uiterlijk.** Dezelfde vorm, achtergrond en rand voor beide kaarten. Het enige verschil is de tekst.
- **Direct, zonder vertraging.** Bij tikken op 'Groot' wordt alleen het voorbeeldwoord in de kaart groter. Dat gebeurt direct, zonder animatie of wachttijd. De kaart blijft even groot.

### 2c. Test

- Controleer het ontwerp met het langste woord in elke taal, in Compact én Groot. Bij Groot moet het woord groter zijn en de kaart gelijk blijven.

## 3. Tijd en dagen in Inspiratie

### Probleem

Zodra een habit aan de habit library is toegevoegd, verdwijnen het tijdstip en de dagen die in Inspiratie bij die habit staan. Dat moet niet.

### Gewenst gedrag

- Tijdstip en dagen blijven altijd zichtbaar op de habit in Inspiratie, ook als de habit in de library staat.
- Onderin de habit staat het label "In habits". Het staat rechts van tijdstip en dagen, met een duidelijk stipje (•) ertussen. Bijvoorbeeld: `08:00  ma · wo · vr  •  In habits`.
- Het label verschijnt alleen als de habit in de library staat.
- Het label is alleen een statusaanduiding en geen knop. Tikken erop doet niets.

### Wat te doen

1. Zoek waar tijd en dagen in Inspiratie worden verborgen zodra een habit in de library staat, en haal die voorwaarde weg.
2. Voeg onderin de habitkaart het label "In habits" toe, rechts van tijdstip en dagen, met een stipje (•) ertussen.
3. Zorg dat het label alleen verschijnt als de habit in de library staat.
4. Zorg dat het label geen knop is.

### Test

1. Voeg een habit met tijdstip en dagen toe aan de library. Tijdstip en dagen blijven staan in Inspiratie, en "In habits" verschijnt met het stipje ertussen.
2. Verwijder de habit uit de library. Het label verdwijnt, en tijdstip en dagen blijven staan.
3. Tik op het label: er gebeurt niets.

---

## Acceptatie

**Verwijderen en Maand**

- [ ] Verwijderen uit de library werkt met één tik, zonder bevestigingsvenster.
- [ ] "Ongedaan maken" herstelt de habit met afvinkingen en statistieken, zolang de melding zichtbaar is.
- [ ] Een verwijderde habit verdwijnt uit library, Dag en planning, maar blijft in Maand met zijn geschiedenis.
- [ ] Verwijderde habits in Maand staan onderaan in een inklapbare groep "Archief" met het aantal erbij.
- [ ] De groep "Archief" is standaard dicht en verschijnt niet als er geen verwijderde habits met geschiedenis zijn.
- [ ] In de groep "Archief" kan elke habit worden hersteld of definitief verwijderd.
- [ ] Vegen naar rechts op een actieve habit in Maand opent alleen een naambewerking.
- [ ] Vegen naar links op een actieve habit in Maand doet niets.
- [ ] Vegen naar rechts op een verwijderde habit toont "Herstellen" en zet de habit terug in de library.
- [ ] Vegen naar links op een verwijderde habit toont "Verwijderen". Er wordt niets gewist zonder tikken.
- [ ] Na definitief verwijderen en het verlopen van de melding zijn habit en geschiedenis weg, en kloppen de statistieken.
- [ ] Verwijderen raakt alleen die ene habit.

**Fontkeuze in Dagplanning**

- [ ] 'Wandelen' links en rechts staan op exact dezelfde hoogte.
- [ ] 'Standaard' en 'Handgeschreven' zijn exact uitgelijnd en even groot.
- [ ] De fontkaarten zijn even breed, hebben een vaste hoogte en staan altijd naast elkaar, in alle talen.
- [ ] De tekst is gecentreerd en past binnen de kaart, ook bij 'Groot' en in de langste taal.
- [ ] Bij tikken op 'Groot' wordt het voorbeeldwoord in de kaart direct groter, zonder vertraging. De kaart verandert niet van grootte.
- [ ] Bij indrukken van een fontkaart blijft de tekst op zijn plek en verspringt niets in de layout.

**Inspiratie**

- [ ] Tijdstip en dagen blijven zichtbaar op de habit in Inspiratie, ook als de habit in de library staat.
- [ ] Onderin de habit staat "In habits" rechts van tijdstip en dagen, met een stipje (•) ertussen.
- [ ] "In habits" verschijnt alleen als de habit in de library staat, de knop om het toe te voegen is het boeken icoontje met een klein plusje eronder dat in een vinkje veranderd.

**Algemeen**

- [ ] Geen andere schermen of teksten zijn gewijzigd.

---

## Afronding

Lever één versie op waarin alle drie de punten zijn verwerkt, en benoem kort wat de oorzaak was van het verwijderprobleem.
