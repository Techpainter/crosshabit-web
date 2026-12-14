# Briefing: Habits-tab, zoekrij en habitkaarten

**Geldt voor:** CrossHabit, tab Habits. Eerst de webversie; de Android-versie volgt na goedkeuring.
**Referentie:** mockup op het canvas "Habits-tab: zoekveld en habitkaarten", schermen 1 (rust) en 2 (typen).
**Buiten scope:** het Dagoverzicht en de tabs Inspiratie en Maand.

---

## 1. Doel

Habits toevoegen gaat net zo als rolmodellen toevoegen in de tab Inspiratie: je typt, je ziet direct de treffers, en je voegt toe met één tik of met Enter. Er is geen losse invoer "Nieuwe habit" en geen groene plus-knop meer naast het veld. Verder wordt de habitkaart duidelijker: een handvat om te slepen, een groter plus-icoon en een groter pijltje om mappen in en uit te klappen.

---

## 2. Wat niet verandert

Deze onderdelen blijven exact zoals ze zijn. Ze mogen niet worden aangepast, ook niet als het er in een mockup anders uitziet.

- **Ongesorteerd**: grijs en doorzichtig, vastgezet bovenaan, niet versleepbaar. Dat is bewust.
- **De foto-achtergrond** van de tab Habits. Niet vervangen, niet vervagen en niet vereenvoudigen.
- **Het filter-icoon** links in de zoekbalk.
- **Het uitklap-icoon, het sorteer-icoon en het map-icoon** naast de zoekbalk, met de blauwe stip op het sorteer-icoon als er een sortering actief is.
- **De emoji** blijft, maar verhuist naar links van de titel (zie 6.4).
- **De mappen Thuis, Hoofd, Eten en Rust** met hun tellers, inclusief de grijze weergave van een lege map.

---

## 3. Zoekrij

De rij bestaat uit één invoerveld en drie iconen daarnaast, in deze volgorde:

1. **Invoerveld** (breedte: alles behalve de iconen), met van links naar rechts:
   - het filter-icoon (blijft),
   - de placeholder "Zoek of typ habit",
   - het microfoon-icoon rechts.
2. **Uitklap-icoon** (alles uit- of inklappen), tikvlak 36 × 44 px.
3. **Sorteer-icoon** met de blauwe stip als er een sortering actief is, tikvlak 36 × 44 px.
4. **Map-icoon** (nieuwe map), tikvlak 36 × 44 px.

Het veld "Nieuwe habit" en de groene plus-knop naast het veld vervallen. Het filter-icoon blijft: typen werkt daarnaast als zoeken in je eigen habits.

---

## 4. Typen en toevoegen

Dit werkt net als rolmodellen in de tab Inspiratie.

1. **Typen opent een dropdown** direct onder het veld. De dropdown sluit wanneer het veld leeg is.
2. **Treffers** komen uit twee bronnen: je eigen habits en de ingebouwde bibliotheek.
3. **Vetgedrukte letters:** de getypte tekst wordt in de titel vetgedrukt. Matchen op begin van woorden, ongevoelig voor hoofdletters en accenten.
4. **Per treffer** staat rechts één van twee dingen:
   - Staat de habit al in je dagoverzicht of in je lijst: "al in je lijst" met een vinkje in `#5F7F98`. De rij is niet klikbaar.
   - Staat de habit er nog niet in: een groen plus-icoon (zie 6.1). Tikken voegt toe.
5. **Geen treffer, of een nieuwe habit:** onderaan een stippellijn `Habit toevoegen: "<tekst>"`. Tikken voegt de getypte tekst toe als nieuwe habit.
6. **Enter** voegt de eerste treffer toe die nog niet in de lijst staat. Staat er geen toevoegbare treffer, dan voegt Enter de getypte tekst toe.
7. **Nieuwe habits komen in Ongesorteerd**, onderaan. Daar kan de gebruiker ze later naar een map slepen.
8. **Na toevoegen:** het veld wordt leeg, de focus blijft in het veld, en de dropdown wordt ververst. De net toegevoegde habit staat nu als "al in je lijst".
9. **Dubbele namen** maken geen tweede habit. Typ je een naam die al bestaat (ongevoelig voor hoofdletters), dan verschijnt "al in je lijst" in plaats van de stippellijn.
10. Als een habit wordt toegevoegd aan het dagoverzicht en er '+ today' bij komt zit het als enige in een subtiele lichtgroene pil, de kleur is hetzelfde als het lichtgroen van het actieve theater icoon.
**Sluiten.** Escape wist het veld en sluit de dropdown. Tikken buiten de dropdown sluit hem; de tekst blijft staan.

---

## 5. Mappen

### 5.1 Ongesorteerd

- Niet versleepbaar en altijd bovenaan.
- Geen handvat.
- Geen wijziging aan de kleur of de opmaak.

### 5.2 Andere mappen

- **Handvat:** zes stippen links van de mapnaam, zodat zichtbaar is dat de map versleepbaar is. Tikvlak 36 × 44 px, alleen het handvat sleept.
- **Pijltje:** groter dan nu, 16 px, met een tikvlak van 44 px. Het pijltje staat naar rechts als de map dicht is en draait 90 graden naar beneden als hij openstaat.

---

## 6. Habitkaarten

### 6.1 Plus-icoon

- blijft hetzelfde als eerst

### 6.2 Ingepland

- Na inplannen wordt het plus-icoon een rode cirkel met een min. Het tikvlak is hetzelfde.
- Het label "Gepland" blijft als `aria-label`, zodat het voor schermlezers duidelijk is.

### 6.3 Handvat

- Zes stippen links van de titel, in `#A39E92`, 12 × 18 px.
- Het handvat is alleen voor habits die versleepbaar zijn. In Ongesorteerd is er geen handvat.
- Het hele handvat (36 × 44 px) is het sleepgebied.

### 6.4 Overig

- **Emoji:** een knop van 44 × 44 px, met het icoon gecentreerd in een cirkel van 32 px. Staat links van de titel, tussen het handvat en de tekst. De regel met de emoji onder de beschrijving vervalt.
- Plaats '09:00 · Mo · Tu + today' direct onder de doel tekst en maak het kleinere tekst (12–13px), minder verticale marge en één regel. Het mag een klein beetje dichterbij 'De doeltekst' in de buurt komen zodat de habit niet zo hoog is.
- **Icoon wijzigen:** één tik op het icoon opent direct de icoonkiezer, dezelfde als in andere tabs. Het icoon wordt pas veranderd als de gebruiker een emoji kiest; er is geen aparte bevestigingsknop.
- **Titel:** 15 px, 600.
- **Doel:** 13 px, grijs, onder de titel.
- **Volgorde van links naar rechts:** handvat, emoji, tekst, plus of vinkje.

### 6.5 Planning

- Alleen ingeplande habits tonen een planning. Ongepland toont niets.
- **Vaste dagen:** de tijd, een middelpunt, en de dagen, elk als twee letters, gescheiden door middelpunten. Voorbeeld: `09:00 · Mo · Tu`.
- **Eenmalig op vandaag:** de tijd, en `+ today` achteraan. Voorbeeld: `21:00 · Today`.


---

## 7. Toegankelijkheid

- Het invoerveld heeft een `aria-label` ("Zoek of typ habit").
- De dropdown is een `listbox`; elke treffer is een `option`. Pijltjes omhoog en omlaag verplaatsen de markering, Enter kiest, Escape sluit.
- Elk plus-icoon heeft een `aria-label` met de naam, bijvoorbeeld "Wandelen 20 minuten toevoegen".
- Het handvat heeft een `aria-label` ("Verplaatsen") en is met het toetsenbord te bedienen met Spatie om op te pakken en pijltjes om te verplaatsen.
- Het pijltje is een echte `button` met een `aria-expanded`.
- Alle tikvlakken zijn minimaal 44 × 44 px.

---

## 8. Acceptatiecriteria

- [ ] De zoekrij heeft één invoerveld, met het filter-icoon links en het microfoon-icoon rechts.
- [ ] Het veld "Nieuwe habit" en de groene plus-knop naast het veld zijn weg.
- [ ] Het uitklap-, sorteer- en map-icoon staan rechts naast het veld, met tikvlakken van 36 × 44 px.
- [ ] Typen opent een dropdown met treffers uit je eigen habits en de bibliotheek.
- [ ] Vetgedrukte letters tonen de getypte tekst in de titel.
- [ ] Treffers die al in de lijst staan, tonen "al in je lijst" met een vinkje en zijn niet klikbaar.
- [ ] Nieuwe treffers tonen een groen plus-icoon van 32 px in een tikvlak van 44 px.
- [ ] De stippellijn `Habit toevoegen: "<tekst>"` voegt de getypte tekst toe aan Ongesorteerd.
- [ ] Enter volgt de regels uit sectie 4.
- [ ] Na toevoegen: het veld is leeg, de focus blijft, de dropdown wordt ververst.
- [ ] Dubbele namen maken geen tweede habit.
- [ ] Ingeplande habits tonen een vinkje in dezelfde cirkel.
- [ ] Ingeplande habits tonen rechts naast de titel de planning: vaste dagen als `09:00 · Mo · Tu`, eenmalig vandaag als `09:00 + today`.
- [ ] Dagen zijn altijd twee letters.
- [ ] Bij een lange titel zakt de planning naar een eigen regel; de titel wordt niet afgekapt.
- [ ] De emoji staat links van de titel in een box van 32 px.
- [ ] Mappen (behalve Ongesorteerd) hebben een handvat van zes stippen links van de naam; alleen het handvat sleept.
- [ ] Het pijltje is 16 px groot in een tikvlak van 44 px en draait 90 graden als de map openstaat.
- [ ] Ongesorteerd is grijs, vastgezet bovenaan, zonder handvat, en niet versleepbaar.
- [ ] De lime-kleur van de mapnaam en de foto-achtergrond zijn ongewijzigd.
- [ ] Het filter-icoon in de zoekbalk is aanwezig.
- [ ] Alle tikvlakken zijn minimaal 44 × 44 px.

---

## 9. Niet doen

- Geen wijziging aan Ongesorteerd, de lime-kleur, de foto-achtergrond, het filter-icoon en de emoji.
- Geen tweede invoerveld voor het toevoegen van habits naast het zoekveld.
- Geen sheet of apart scherm voor het toevoegen.
- Geen online zoeken; de bibliotheek zit in de app.
