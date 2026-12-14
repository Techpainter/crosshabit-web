# Briefing: Dagoverzicht, handgeschreven lettertype en verbeteringen

**Geldt voor:** CrossHabit, tab Dag (het Dagoverzicht). Eerst de webversie; de Android-versie volgt na goedkeuring.
**Buiten scope:** de tab Habits. Die blijft in het standaardlettertype en wordt in een aparte briefing behandeld.

---

## 1. Doel

Het Dagoverzicht moet voelen als een persoonlijk lijstje. Daarvoor komt er een handgeschreven lettertype dat de gebruiker kan kiezen in Instellingen. Tegelijk gaan we het aantal lettertypen terugbrengen tot twee, en een aantal kleine verbeteringen doorvoeren.

---

## 2. Lettertype-instelling

- **Instelling:** Instellingen → Lettertype Dagoverzicht, met de opties **Standaard** en **Handgeschreven**.
- **Standaard** is de standaardwaarde voor nieuwe installaties en bij reset. Handgeschreven is de keuze van de gebruiker.
- De instelling werkt **alleen op de tab Dag**. De tab Habits, Inspiratie en Maand gebruiken altijd het standaardlettertype.
- Het bestaande Groot/Compact-instelling blijft werken. Bij Handgeschreven is de tekst een stap groter dan bij Standaard, zodat hij even leesbaar is.

---

## 3. Lettertypen: twee in totaal

| Lettertype | Gebruik |
|---|---|
| **Standaard (sans, bijv. Inter)** | Alles in de interface: navigatie, tabs, tellers, tijden, kleine tekst, knoppen, invoervelden. Ook alles in de tabs Habits, Inspiratie en Maand. |
| **Handgeschreven** | Alleen op de tab Dag, en alleen als de instelling op Handgeschreven staat: habit- en taaktitels, groepskoppen (Gepland, Ongepland, Taken, Gedaan) en de tekst van de banner "Leef vandaag als [naam]". |

De serif die nu in de banner staat, vervalt. Daarmee blijven er twee lettertypen over.

**Wat altijd standaard blijft**, ook bij Handgeschreven:
- Tijden (zoals 04:00 en 21:00): gebruik tabelcijfers, zodat alle tijden even breed zijn.
- Tellers (zoals 0/5 en 0/2) en alle kleine tekst.
- Navigatie en tabs, de knop "‹ Eigen dag" en de uitlegtekst.
- Knoppen, invoervelden en menu's.

---

## 4. Tekens en fallback

- De handgeschreven font moet alle tekens hebben die de app in de vijf talen gebruikt. Controleer minimaal: é, è, ê, ë, à, â, ç, ï, ö, ü, ß, ñ, ¿, ¡ en de tekens van de andere talen.
- Ontbreekt een teken, dan mag de app niet terugvallen op een ander lettertype midden in een woord. Kies daarom een handgeschreven font dat deze tekens heeft. Als er een teken ontbreekt, zet dan het hele item in het standaardlettertype en log dat als fout.
- Test alle vijf de talen met de langste titels in het Dagoverzicht.

---

## 5. Dagoverzicht: verbeteringen

**Banner "Leef vandaag als"**
- Het HM-blok met de witte cirkel valt nu buiten de banner. Gebruik dezelfde avatar als op de persoonskaart en plaats hem binnen de banner, zodat het één stijl is.
- De knop "Mezelf >" wordt "‹ Eigen dag" (pijl naar links). Het is dan duidelijk dat je terugkeert naar je eigen dag. Zie sectie 9 voor de overgang.
- De tekst heeft te weinig contrast met de foto eronder. Maak de achtergrond van de banner dekkender of voeg een zachte achtergrond toe onder de tekst. Controleer het contrast van de tekst op de banner tegen de WCAG-norm voor normale tekst (4,5:1).

**Groepskoppen**
- Alle koppen gebruiken hetzelfde formaat en dezelfde opmaak: "Gedaan 0", zonder punt.
- Het aantal staat in de standaard-sans, niet in het handschrift.

**Taken**
- Het blauwe plus-icoontje krijgt het label "Taak toevoegen", of wordt vervangen door een tekstknop met dezelfde tekst.

**Uitlegtekst onderaan**
- De uitlegtekst over slepen wordt maar één keer getoond, bijvoorbeeld bij het eerste bezoek. Daarna is hij te vinden in Instellingen.

**Taken en habits in het Dagoverzicht**
- Titels krijgen het handgeschreven lettertype bij die instelling. De tijd blijft standaard.
- Een afgevinkte item blijft leesbaar: dezelfde tekstkleur, met een doorhaling in plaats van een vervaging.

---

## 6. Wat niet verandert

- De tab Habits, met het standaardlettertype en de habit-bibliotheek.
- De tabs Inspiratie en Maand.
- De logica van het slepen en het sorteren van habits.

---

## 7. Acceptatiecriteria

- [ ] Instellingen → Lettertype Dagoverzicht heeft de opties Standaard en Handgeschreven, met Standaard als standaardwaarde.
- [ ] Bij Handgeschreven zijn habit- en taaktitels, groepskoppen en de banner handgeschreven; de rest van het Dagoverzicht is standaard.
- [ ] Tijden gebruiken tabelcijfers en staan in één kolom uitgelijnd.
- [ ] Tellers, navigatie, knoppen en kleine tekst blijven standaard, ook bij Handgeschreven.
- [ ] De tab Habits, Inspiratie en Maand gebruiken altijd het standaardlettertype.
- [ ] De app gebruikt maximaal twee lettertypen op het Dagoverzicht.
- [ ] Alle tekens van de vijf talen worden goed getoond; er valt geen teken midden in een woord terug op een ander lettertype.
- [ ] De banner gebruikt de avatar van de persoonskaart, binnen de banner.
- [ ] De knop in de banner heet "‹ Eigen dag" (in de Leef-als-stand) en "Leef als [naam] ›" (in de eigen-dag-stand).
- [ ] De overgang tussen beide standen duurt ongeveer 1 seconde, met de volgorde uit sectie 9.
- [ ] Bij "beweging verminderen" is de overgang een korte fade van maximaal 150 ms, zonder opschuiving of achtergrondwisseling.
- [ ] De banner-tekst haalt de WCAG-norm voor normale tekst (4,5:1).
- [ ] Alle groepskoppen gebruiken dezelfde opmaak, zonder punt.
- [ ] Het taak-toevoegen-icoon heeft een label.
- [ ] De uitlegtekst over slepen wordt maar één keer getoond.
- [ ] Afgevinkte items gebruiken doorhaling, niet vervaging.
- [ ] Groot/Compact werkt met beide lettertypen, en Handgeschreven is één stap groter dan Standaard.

---

## 8. Niet doen

- Geen handgeschreven lettertype in knoppen, invoervelden, tellers of kleine tekst.
- Geen derde lettertype, ook niet voor de banner.
- Geen wijziging aan de tab Habits in deze briefing.
- Geen automatische keuze voor Handgeschreven; de gebruiker kiest zelf.

---

## 9. Overgang tussen Leef-als en eigen dag

**Referentie:** mockup op het canvas, schermen 1 tot en met 4 (standaard, handgeschreven, overgang halverwege, eindstand eigen dag).

**Doel.** Het wisselen tussen "Leef als [naam]" en "Eigen dag" voelt als een rustige overgang tussen twee menu's, zoals op Apple TV. De gebruiker ziet wat er verandert en raakt niet de weg kwijt.

### 9.1 Volgorde (ongeveer 1 seconde)

1. **Banner-tekst vervaagt (150 ms).** "Leef vandaag als [naam]" verdwijnt. Zo ziet de gebruiker dat er iets verandert.
2. **Achtergrond cross-dissolve (800 ms).** De achtergrond van de persoon wordt langzaam vervangen door de eigen achtergrond. Dit is de stap met het meeste effect, dus die is het langst.
3. **Habits komen in beeld (400 ms).** De groepen verschijnen na elkaar, met 30 ms verschil per groep, van boven naar beneden. Ze schuiven daarbij 6 px omhoog.

Bij de terugwissel naar "Leef als [naam]" is de volgorde omgekeerd.

### 9.2 Knoptekst tijdens de overgang

- In de Leef-als-stand: "‹ Eigen dag".
- In de eigen-dag-stand: "Leef als [naam] ›".
- De knop wordt tijdens de overgang uitgeschakeld, zodat dubbel tikken geen haperende wisseling geeft.

### 9.3 Technische eisen

- Animeer alleen `opacity` en `transform`. Dan blijft de overgang soepel, ook op oudere tablets.
- Geen gradients voor de overgang; de achtergrond wisselt via twee lagen die over elkaar vervagen.
- Bij "beweging verminderen" in het systeem: alleen een korte fade van maximaal 150 ms, zonder opschuiving en zonder achtergrondwisseling.

### 9.4 Geen eigen achtergrond

Als de gebruiker geen eigen achtergrond heeft ingesteld, vervaagt de achtergrond naar de standaardkleur van de app, niet naar een foto.

### 9.5 Niet doen

- Geen overgang langer dan ongeveer 1 seconde. Langer voelt traag, zeker bij dagelijks gebruik.
- Geen geluid bij de overgang.
- Geen animatie van de lijst bij elke tik; de overgang gebeurt alleen bij het wisselen van stand.
