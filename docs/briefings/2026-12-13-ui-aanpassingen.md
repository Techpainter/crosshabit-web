# UI-aanpassingen – uitwerking

Overzicht van alle gewenste wijzigingen, gegroepeerd per onderdeel. Elk punt heeft een **gewenst gedrag** en waar nuttig **acceptatiecriteria** om te controleren of het klopt.

---

## 1. Algemeen / overal in de UI

### 1.1 Zoekveld-animatie bij typen
- **Tijdens het typen:** het zoekveld schuift soepel omhoog.
- **Bij wissen of afsluiten:** het zoekveld keert terug naar de oorspronkelijke positie.
- **Overgang:** subtiel, 200–250 ms (bijv. `ease-out`).
- **Geen abrupte sprongen.** Het zoekveld blijft altijd zichtbaar.
- **De rest van de interface verspringt niet onnodig** (reserveer ruimte of gebruik een transform in plaats van layout-wijzigingen).

**Acceptatiecriteria**
- [ ] Animatieduur ligt tussen 200 en 250 ms, zowel omhoog als omlaag.
- [ ] Het veld is op geen enkel moment uit beeld of afgedekt.
- [ ] Overige elementen springen niet mee tijdens de animatie.
- [ ] Geldt voor alle schermen waar een zoekveld voorkomt.

### 1.2 Zaad-icoontje vervangen
- Als een habit of persoon **geen emoji** heeft, toon dan overal weer een **smiley met plusje** in plaats van het zaad-icoontje.

**Acceptatiecriteria**
- [ ] Geen zaad-icoon meer zichtbaar in lijsten, kaarten, avatars of formulieren.
- [ ] Zodra een emoji is gekozen, wordt die getoond in plaats van de smiley+.

---

## 2. Personen

### 2.1 Veld blijft staan na toevoegen bij "Add a habit"
- Wanneer je bij een persoon iets toevoegt via **Add a habit**, mag het veld **niet terugspringen** (geen scroll- of layoutverspringing, invoerveld blijft op zijn plek).

**Acceptatiecriteria**
- [ ] Na het toevoegen blijft de scrollpositie en de positie van het invoerveld ongewijzigd.

### 2.2 Volledige naam bij "Live today as"
- De naam die zichtbaar is op de **Live today as**-as moet de **volledige naam** zijn, voor **alle personen**.
- Geen afkappen en geen afkorting tot voornaam.

**Acceptatiecriteria**
- [ ] Lange namen worden volledig getoond (eventueel over twee regels, maar niet afgekapt met "…").

### 2.3 Avatars van beroemde personen
- De avatars van beroemde mensen moeten **binnen het rondje** vallen (correct gecropt/gecentreerd).
- **Ontbrekende avatars** moeten weer verschijnen; sommige ontbreken nu.

**Acceptatiecriteria**
- [ ] Elke beroemde persoon heeft een zichtbare avatar.
- [ ] Alle avatars passen volledig binnen de cirkel (`object-fit: cover`, gecentreerd).

### 2.4 Lettertype en stijl
- **"Myself":** normaal systeemlettertype.
- **"Live today as":** *cursief* en iets groter dan nu.

### 2.5 Pulserende groene ring
- De ring mag **niet van opacity veranderen**.
- Alleen het **groen zelf** groeit **naar binnen en naar buiten** vanuit de avatar (scale-animatie op de ring, vaste opacity).

**Acceptatiecriteria**
- [ ] Opacity blijft constant tijdens de puls.
- [ ] De ring ademt zichtbaar in en uit, vanaf de rand van de avatar.

### 2.6 {person}-modus: tekstje
- Het **"{person} mode"-tekstje** verschijnt **links naast het theater-icoon**.

### 2.7 Persoonsbalk uit- en inklappen
- **Klik op de avatar** → de balk van die persoon **klapt ook uit** (of in).
- **Theater-icoon bij ingeklapte balk:** de thumbnails klappen **niet** uit.
- **Klik op het theater-icoon** brengt je **niet direct naar de instelling** (geen directe navigatie naar de setting).
- **Alleen bij beroemde personen:** wanneer de balk **uitgeklapt** is, zie je de animatie met de **thumbnails van de achtergronden** en de tekst **"Locked dynamic daypart backgrounds"**. Bij niet-beroemde personen verschijnt dit niet. Bij nieuwe niet beroemde personen zie je de thumbnails en de tekst 'Dynamic daypart backgrounds' zonder slotje.

**Acceptatiecriteria**
- [ ] Avatar-tap togglet de balk.
- [ ] Theater-icoon op een ingeklapte balk opent geen thumbnails en navigeert niet naar instellingen.
- [ ] Thumbnails + tekst "vaste achtergronden" zijn alleen zichtbaar bij beroemde personen met uitgeklapte balk.

### 2.8 Wisselknop terug naar de laatste persoon (Dag-tab)
Nu is **Mezelf >** een eenrichtingsknop: na het verlaten van een persoon kom je alleen terug via de Inspiratie-tab. Voeg een snelle wisselmogelijkheid toe.

**Waar je een persoon kiest:** uitsluitend in de **Inspiratie-tab**, zoals nu. De Dag-tab is geen persoonskiezer.

**Gedrag op de Dag-tab**

| Situatie | Wat is zichtbaar |
|---|---|
| Een persoon is actief | Avatar, "Leef vandaag als …" en de knop **Mezelf >** (zoals nu). |
| Mezelf-modus, er is **eerder** een persoon actief geweest | Alleen de knop (pill) **\[Naam\] ↺**, rechts uitgelijnd boven de voortgangsbalk. Geen avatar, geen tekst "Leef vandaag als …". |
| Mezelf-modus, er is **nog nooit** een persoon actief geweest | Niets extra's zichtbaar. |

**Details**
- De "pill" is **dezelfde knopstijl** als de bestaande knop **Mezelf >** (volledig afgeronde uiteinden), alleen met een andere tekst. Het is geen nieuw element.
- Eén tap op **\[Naam\] ↺** activeert de **laatst actieve persoon** weer, zonder naar Inspiratie te gaan.
- De app **onthoudt de laatst actieve persoon**, ook na het afsluiten van de app.
- Wordt die persoon **verwijderd**, dan verdwijnt de knop tot je opnieuw iemand activeert in Inspiratie.
- **Animatie:** bij wisselen groeit de avatar met tekst uit of krimpt hij in tot de pill in **200–250 ms**. De lijst eronder verspringt niet abrupt.
- In Mezelf-modus is er **geen avatar** zichtbaar.

**Acceptatiecriteria**
- [ ] Zonder eerdere persoonsactivatie is er in Mezelf-modus geen extra regel of knop.
- [ ] Na activeren van een persoon in Inspiratie en terugschakelen naar Mezelf verschijnt de knop met de naam van die persoon.
- [ ] Tap op de knop zet die persoon weer actief; de balk met avatar en tekst verschijnt soepel.
- [ ] In Mezelf-modus staan geen avatar en geen tekst "Leef vandaag als …".
- [ ] De laatst actieve persoon blijft bewaard na het afsluiten van de app.
- [ ] Na verwijderen van die persoon verdwijnt de knop.
- [ ] Overgang duurt 200–250 ms en laat de lijst eronder niet verspringen.

---

## 3. Habits

### 3.1 Compactere habit-kaarten
- Verlaag de hoogte van de habit-kaarten.
- Plaats het **icoon naast de teksten** (habitnaam en doel), niet erboven.
- Maak het **icoon iets groter**.

**Acceptatiecriteria**
- [ ] Kaart is merkbaar lager dan voorheen.
- [ ] Icoon staat links naast naam en doel, verticaal gecentreerd.

### 3.2 "Alles uit" → "Alles aan" (habit bewerken)
- In **habit bewerken**: na het indrukken van **Alles uit** verandert de knop in **Alles aan**.
- Opnieuw drukken zet alles weer aan (toggle-gedrag).

**Acceptatiecriteria**
- [ ] Label wisselt mee met de huidige toestand van de selectie.

---

## 4. Maand-weergave

### 4.1 Kleur van de balkjes
- De **balkjes** krijgen de **kleur van de map** waarin de habit zit.
- De **kalender zelf** blijft **dezelfde kleur** houden (verandert niet mee).

### 4.2 Scherm springt niet omhoog bij map-knop
- Als je op een **map-button** drukt bij **Folders**, mag het scherm **niet ineens omhoog gaan** (scrollpositie blijft behouden).

### 4.3 Balk achter kopje "Mappen" verwijderen
- De **balk (kaart) achter het kopje "Mappen"** verdwijnt, zodat de **achtergrondfoto** beter zichtbaar is.

**Uitwerking zonder kaart**
1. **Kopje en knoppen direct op de achtergrond**
   - Het kopje "Mappen" blijft klein, maar iets zwaarder in gewicht, zodat het ook op een foto leesbaar blijft.
   - De mapknoppen (bijv. Vriendelijk, Creatief, Rust) krijgen een **halftransparante vulling in de kleur van de map** met een lichte blur erachter (frosted glass).
   - Bij veel mappen **horizontaal scrollen** in plaats van wrappen naar een tweede regel, zodat het blok laag blijft en de rest niet naar beneden schuift.
2. **Scheidingslijn verwijderen.** Zonder kaart heeft de lijn niets om te scheiden; wat witruimte tussen knoppen en legenda volstaat.
3. **Legenda achter een ⓘ-icoontje.** De legenda (Afgevinkt / Niet afgevinkt / Komend en "Afgerond in de accentkleur van de map") verdwijnt uit het zicht en wordt getoond na een tap op een klein **ⓘ** naast "Mappen". Alternatief: alles op één regel met kleinere tekst en een lichte tekstschaduw.
4. **Habit-kaarten.** De doorzichtigheid van de habit-kaarten blijft bepaald door de gebruiker via de instelling **Transparantie & achtergrond kaart** (zie 6.1). In deze weergave komt er geen aparte transparantie bij.
5. **Leesbaarheid op drukke foto's.** Mocht de tekst te onrustig worden, gebruik dan een zachte verloop-overgang (gradient) achter alleen de tekst in plaats van een balk.
6. **Legenda-paneel (na tik op ⓘ).** Een kaart in de kaartkleur onder de mapknoppen (licht: crèmewit met donkere tekst, donker: donkergrijs met lichte tekst). Inhoud: de drie vakjes (Afgevinkt gevuld, Niet afgevinkt omlijnd, Komend gestippeld) en de regel "Afgerond in de accentkleur van de map." Het paneel klapt in 200–250 ms open en dicht en duwt de habit-kaarten omlaag.
7. **Donkere modus.** Mapknoppen: vulling in de mapkleur (±25%), rand in dezelfde kleur (±45%), lichte tekst en een iets lichter bolletje. Zie ook de kleurset in 7.2.

**Acceptatiecriteria**
- [ ] Geen achtergrondbalk of kaart meer achter "Mappen".
- [ ] Achtergrondfoto is er duidelijk doorheen te zien.
- [ ] Mapknoppen zijn halftransparant in de mapkleur en blijven leesbaar op een foto.
- [ ] Geen scheidingslijn meer tussen mapknoppen en legenda.
- [ ] Legenda is bereikbaar via ⓘ en klapt soepel (200–250 ms) open en dicht.
- [ ] Bij veel mappen scrollt de rij horizontaal; er komt geen tweede regel.
- [ ] Doorzichtigheid van de habit-kaarten volgt alleen de bestaande transparantie-instelling.

---

## 5. Quote-balk

### 5.1 Sluit-animatie
- Bij sluiten moet de quote-balk **op dezelfde manier terug-animeren** als bij openen (spiegelbeeldige animatie).

### 5.2 Geen follow-through bounce
- De **follow-through bounce** is niet nodig bij het quote-balkje.
- Reden: de tekst wordt aan het eind van de animatie een beetje uitgerekt.

**Acceptatiecriteria**
- [ ] Openen en sluiten gebruiken dezelfde easing/duur, in omgekeerde richting.
- [ ] Geen overshoot of bounce; tekst wordt niet vervormd aan het einde.

---

## 6. Instellingen

### 6.1 Transparantie & achtergrond kaart
- Plaats de sectie **Transparantie & achtergrond kaart** **onder de kaart "Meldingen"**.
- Het **voorbeeld van hoe het eruit gaat zien in het dagoverzicht** wordt **verwijderd**.

> *Aanname:* "meldigen" wordt gelezen als **Meldingen**.

### 6.2 Dagkaart-hoogte bij wisselen tussen stijlen
- De **Dag-kaart** mag **niet korter of langer** worden aan de onderkant wanneer je wisselt van **Handgeschreven** naar **Standaard** (en omgekeerd).
- Hoogte blijft constant (vaste hoogte of minimale hoogte gebaseerd op de grootste variant).

### 6.3 Achtergrondafbeelding
- **Mogelijkheid voor een achtergrondafbeelding** (background image).
- **Vraag:** waarom staat er *"Cropped to phone shape"*? Er moet toch ook een **liggende (landscape) variant** zijn?
  - Voorstel: laat de gebruiker kiezen tussen **staand** en **liggend**, en pas de crop-preview daarop aan.
  - Voorstel: pas de tekst aan zodat die niet impliceert dat alleen een telefoonformaat mogelijk is.

**Acceptatiecriteria**
- [ ] Er is een staande én een liggende crop-optie.
- [ ] De crop-tekst klopt met de gekozen oriëntatie.

---

## 7. Ontwerpprincipes (alle tabs)

Uitgangspunt: één set regels voor Dag, Habits, Inspiratie en Maand, zodat de app overal gelijk aanvoelt. Begin met de Dag-tab, daarna Habits en Inspiratie.

### 7.1 Wanneer krijgt iets een kaart?
- **Wel een kaart:** inhoud die je aantikt of leest (habits, taken, de quote, de legenda na openen).
- **Geen kaart, direct op de achtergrond:** kopjes (Gepland, Ongepland, Taken, Gedaan, Mappen), filterrijen, de voortgangsbalk, de wisselknop en uitleg.
- Kopjes op de achtergrond krijgen een lichte tekstschaduw (lichte modus) of een zacht verloop erachter, zodat ze op elke foto leesbaar blijven.

### 7.2 Gedeelde bouwstenen en kleuren
- **Kaart:** één stijl; de transparantie wordt alleen bepaald via de instelling in 6.1.
- **Mapknoppen (chips):** overal dezelfde halfdoorzichtige vulling in de mapkleur.
- **Uitleg en secundaire info:** achter een ⓘ of inklapbaar.
- **Wisselknop (2.8):** zelfde pill-stijl als de knop "Mezelf >".

| Onderdeel | Licht | Donker |
|---|---|---|
| Kaart | `#FFFCF5` | `#23272D` |
| Label/pill | `#FFFCF5` (±90%), tekst `#2B2620` | `#333840`, tekst `#EEF1F4` |
| Tekst op kaart | `#2B2620` | `#EEF1F4` |
| Subtekst | `#4A443C` | `#AEB6C0` |
| Scheidingslijn in kaart | `#2B2620` (12%) | `#FFFFFF` (12%) |
| Lege cirkel (afvinken) | `#A89F8F` | `#6B7480` |
| Kopje op achtergrond | wit met tekstschaduw | `#EEF1F4` |

De donkere kleuren zijn bewust **neutraal grijsblauw**, niet bruin.

### 7.3 Toepassing op de Dag-tab
- Alleen de habits in "Gepland" en "Ongepland" staan in een kaart; de kopjes "Gepland", "Ongepland", "Taken" en "Gedaan" staan direct op de achtergrond.
- In Mezelf-modus na eerder een persoon: alleen de wisselknop (bijv. "Kant ↺"), zie 2.8.
- Habit-rijen: icoon links naast de tekst, tijd rechts, daarna de afvinkcirkel.

### 7.4 Testen
Test elke tab op een lichte, een donkere en een drukke foto, in lichte en in donkere modus (zes combinaties).

**Acceptatiecriteria**
- [ ] Kopjes en filterrijen staan in alle tabs zonder kaart op de achtergrond.
- [ ] Kaarten, chips en pills gebruiken in alle tabs dezelfde stijl en kleuren.
- [ ] Donkere modus gebruikt de neutrale grijsblauwe set uit 7.2.
- [ ] Tekst is leesbaar in alle zes testcombinaties.

---

## 8. Habits-tab

Bron: briefing `briefing-habits-tab2.md`, aangevuld met de ontwerpprincipes uit sectie 7. Geldt eerst voor de webversie; de Android-versie volgt na goedkeuring. Buiten scope: het Dagoverzicht en de tabs Inspiratie en Maand.

### 8.1 Doel
Habits toevoegen werkt net als rolmodellen toevoegen in de tab Inspiratie: typen, direct treffers zien en toevoegen met één tik of Enter. Er is **geen losse invoer "Nieuwe habit"** en **geen groene plus-knop** meer naast het veld. De habitkaart wordt duidelijker met een handvat om te slepen, een groter plus-icoon en een groter pijltje om mappen in en uit te klappen.

### 8.2 Wat niet verandert
- **Ongesorteerd:** grijs en doorzichtig, vastgezet bovenaan, niet versleepbaar. Dat is bewust.
- **De foto-achtergrond** van de tab Habits: niet vervangen, vervagen of vereenvoudigen.
- **Het filter-icoon** links in de zoekbalk.
- **Uitklap-, sorteer- en map-icoon** naast de zoekbalk, met de blauwe stip op het sorteer-icoon bij een actieve sortering.
- **De emoji** blijft, maar verhuist naar links van de titel (zie 8.6).
- **De mappen Thuis, Hoofd, Eten en Rust** met hun tellers, inclusief de grijze weergave van een lege map.
- **De lime-kleur van de mapnaam.**

### 8.3 Zoekrij
Eén invoerveld met daarnaast drie iconen:
1. **Invoerveld** (alle breedte behalve de iconen): filter-icoon links, placeholder **"Zoek of typ habit"**, microfoon rechts.
2. **Uitklap-icoon** (alles uit- of inklappen), tikvlak 36 × 44 px.
3. **Sorteer-icoon** met blauwe stip bij actieve sortering, tikvlak 36 × 44 px.
4. **Map-icoon** (nieuwe map), tikvlak 36 × 44 px.

Typen werkt daarnaast als zoeken in je eigen habits. De zoekveld-animatie uit 1.1 geldt ook hier.

### 8.4 Typen en toevoegen
1. **Typen opent een dropdown** direct onder het veld; die sluit als het veld leeg is.
2. **Treffers** komen uit je eigen habits en de ingebouwde bibliotheek.
3. **Vetgedrukte letters:** de getypte tekst staat vet in de titel. Matchen op het begin van woorden, ongevoelig voor hoofdletters en accenten.
4. **Per treffer rechts:**
   - Staat de habit al in je dagoverzicht of lijst: **"al in je lijst"** met een vinkje in `#5F7F98`; de rij is niet klikbaar.
   - Staat hij er nog niet in: een **groen plus-icoon**; tikken voegt toe.
5. **Geen treffer of een nieuwe habit:** onderaan een stippellijn-rij `Habit toevoegen: "<tekst>"`; tikken voegt de getypte tekst toe.
6. **Enter** voegt de eerste treffer toe die nog niet in de lijst staat; is die er niet, dan de getypte tekst.
7. **Nieuwe habits komen onderaan in Ongesorteerd**, waar ze later naar een map gesleept kunnen worden.
8. **Na toevoegen:** het veld wordt leeg, de focus blijft in het veld, de dropdown ververst en de nieuwe habit staat als "al in je lijst". Er springt niets (zie 2.1).
9. **Dubbele namen** (ongevoelig voor hoofdletters) maken geen tweede habit; er verschijnt "al in je lijst" in plaats van de stippellijn.
10. **Toegevoegd aan het dagoverzicht:** komt er `+ today` bij, dan staat alleen dat label in een subtiele lichtgroene pil, in dezelfde kleur als het lichtgroen van het actieve theater-icoon.
11. **Sluiten:** Escape wist het veld en sluit de dropdown. Tikken buiten de dropdown sluit hem; de tekst blijft staan.

### 8.5 Mappen
- **Ongesorteerd (de map zelf):** altijd bovenaan, niet versleepbaar, geen handvat, kleur en opmaak ongewijzigd. De ruimte van het handvat blijft vrij, zodat het mapicoon, de naam en het pijltje op één lijn staan met die van de versleepbare mappen.
- **Habits in Ongesorteerd:** wel een handvat, zodat ze naar een map gesleept kunnen worden.
- **Andere mappen:** een **handvat van zes stippen** links van de mapnaam (tikvlak 36 × 44 px, alleen het handvat sleept) en een **pijltje van 16 px** met een tikvlak van 44 px. Het pijltje wijst naar rechts als de map dicht is en draait 90 graden naar beneden als hij openstaat.
- Mapkoppen staan zonder kaart op de achtergrond (zie 7.1).

### 8.6 Habitkaarten
- **Volgorde van links naar rechts:** handvat, emoji, tekst, plus of vinkje.
- **Handvat:** zes stippen in `#A39E92`, 12 × 18 px, sleepgebied 36 × 44 px. Op alle habits, ook die in Ongesorteerd; alleen de map Ongesorteerd zelf heeft geen handvat.
- **Emoji:** een knop van 44 × 44 px met het icoon gecentreerd in een cirkel van 32 px, links van de titel. De regel met de emoji onder de omschrijving vervalt. Eén tik opent direct de icoonkiezer (dezelfde als in andere tabs); het icoon verandert pas als de gebruiker een emoji kiest, zonder aparte bevestigingsknop. Heeft een habit geen emoji, dan toont de kaart de smiley met plusje (zie 1.2).
- **Titel:** 15 px, 600. **Doel:** 13 px, grijs, onder de titel.
- **Planning:** direct onder de doeltekst, 12–13 px, één regel, weinig verticale marge, zodat de kaart laag blijft. Alleen ingeplande habits tonen een planning; ongeplande tonen niets.
  - Vaste dagen: tijd, middelpunt en dagen als twee letters, bijv. `09:00 · Mo · Tu`.
  - Eenmalig vandaag: de tijd met `+ today` in de lichtgroene pil.
- **Plus-icoon:** een **dunne lijn** (±1,5 px), groen, een cirkel van 32 px in een tikvlak van 44 px.
- **Ingepland:** zodra de habit aan de dagplanning wordt toegevoegd, verandert de plus-knop in een **rode min-knop** in dezelfde dunne stijl, op dezelfde plek en met hetzelfde tikvlak. Het label "Gepland" blijft als `aria-label`.

### 8.7 Filtermenu (via het filter-icoon)
- Bovenaan een zoekveld "Zoek categorie of map" (animatie uit 1.1).
- Daaronder **Alles** met een vinkje als dat actief is, dan de secties **CATEGORIEËN** en **MAPPEN** met kleine hoofdletter-labels.
- Categorieën zonder emoji tonen de **smiley met plusje** in plaats van het zaad-icoontje (zie 1.2).
- Rijen zijn minimaal 44 px hoog; de lijst scrolt binnen het menu; kaartstijl en kleuren uit 7.2.

### 8.8 Toegankelijkheid
- Het invoerveld heeft een `aria-label` ("Zoek of typ habit").
- De dropdown is een `listbox`, elke treffer een `option`. Pijltjes omhoog en omlaag verplaatsen de markering, Enter kiest, Escape sluit.
- Elk plus-icoon heeft een `aria-label` met de naam, bijv. "Wandelen 20 minuten toevoegen".
- Het handvat heeft `aria-label` "Verplaatsen" en werkt met het toetsenbord: Spatie pakt op, pijltjes verplaatsen.
- Het pijltje is een echte `button` met `aria-expanded`.
- Alle tikvlakken zijn minimaal 44 × 44 px.

### 8.9 Niet doen
- Geen wijziging aan Ongesorteerd, de lime-kleur, de foto-achtergrond, het filter-icoon en de emoji (behalve de verplaatsing naar links).
- Geen tweede invoerveld voor het toevoegen van habits naast het zoekveld.
- Geen sheet of apart scherm voor het toevoegen.
- Geen online zoeken; de bibliotheek zit in de app.

**Acceptatiecriteria**
- [ ] De zoekrij heeft één invoerveld met filter-icoon links en microfoon rechts; "Nieuwe habit" en de groene plus-knop zijn weg.
- [ ] Uitklap-, sorteer- en map-icoon staan rechts naast het veld met tikvlakken van 36 × 44 px.
- [ ] Typen opent een dropdown met treffers uit eigen habits en de bibliotheek; getypte letters staan vet.
- [ ] Treffers die al in de lijst staan tonen "al in je lijst" met vinkje en zijn niet klikbaar; nieuwe treffers tonen een dun groen plus-icoon van 32 px in een tikvlak van 44 px.
- [ ] De stippellijn `Habit toevoegen: "<tekst>"` voegt toe aan Ongesorteerd; Enter volgt de regels uit 8.4.
- [ ] Na toevoegen is het veld leeg, blijft de focus staan en ververst de dropdown; dubbele namen maken geen tweede habit.
- [ ] Het plus-icoon is een dunne lijn; na toevoegen aan de dagplanning wordt het een rode min-knop op dezelfde plek.
- [ ] Mappen (behalve Ongesorteerd) hebben een handvat van zes stippen; alleen het handvat sleept. Het pijltje is 16 px in een tikvlak van 44 px en draait 90 graden bij openen.
- [ ] De map Ongesorteerd is grijs, bovenaan vastgezet, zonder handvat en niet versleepbaar; de habits erin hebben wel een handvat en zijn naar andere mappen te slepen.
- [ ] Icoon en tekst van Ongesorteerd (kop en habits) staan op dezelfde lijn als die van de versleepbare mappen en hun habits.
- [ ] De emoji staat links van de titel in een cirkel van 32 px in een knop van 44 px; één tik opent de icoonkiezer.
- [ ] De planning staat onder de doeltekst op één regel; vaste dagen als `09:00 · Mo · Tu`, dagen altijd twee letters.
- [ ] Mapkoppen hebben geen kaart; de foto-achtergrond, de lime-kleur en het filter-icoon zijn ongewijzigd.
- [ ] Het filtermenu toont de smiley met plusje bij categorieën zonder emoji.
- [ ] Alle tikvlakken zijn minimaal 44 × 44 px.

---

## Open punten / aannames

| Punt | Aanname of vraag |
|---|---|
| "meldigen" in 6.1 | Gelezen als **Meldingen**. |
| Theater-icoon in 2.7 | "Niet gelijk naar de setting gebracht" betekent: de tap opent niet direct de instellingenpagina. Welke actie moet een tap dan wél doen als de balk ingeklapt is? |
| Liggende achtergrond in 6.3 | Moet de liggende variant een aparte afbeelding zijn of dezelfde afbeelding met een andere crop? |
| Zoekveld in 1.1 | "Schuift soepel naar boven": gaat het veld naar de bovenkant van het scherm of alleen een stukje omhoog (bijv. boven het toetsenbord)? |
| Planning in 8.6 | De briefing noemt de planning zowel onder de doeltekst als rechts naast de titel. Hier gekozen: **onder de doeltekst**. |
| Eenmalig vandaag in 8.6 | Voorbeelden verschillen (`21:00 · Today` en `09:00 + today`). Hier gekozen: **tijd met `+ today` in de lichtgroene pil**. |
| Mapkoppen in 8.5 | De briefing noemt geen kaart rond de mapkop. Hier gekozen: **geen kaart**, volgens 7.1. |

---

## Checklist (samenvatting)

- [ ] Zoekveld-animatie 200–250 ms, geen sprongen (overal)
- [ ] Zaad-icoon → smiley met plusje (zonder emoji)
- [ ] Veld blijft staan na toevoegen bij "Add a habit"
- [ ] Volledige naam bij "Live today as"
- [ ] Avatars beroemde personen binnen cirkel en niet langer ontbrekend
- [ ] "Myself" in systeemfont, "Live today as" cursief en groter
- [ ] Groene ring: alleen scale in/uit, geen opacity
- [ ] "{person} mode"-tekst links naast theater-icoon
- [ ] Persoonsbalk klapt uit bij tap op avatar
- [ ] Theater-icoon: geen thumbnails bij ingeklapt, geen directe navigatie
- [ ] Thumbnails + "vaste achtergronden" alleen bij uitgeklapte balk van beroemde personen
- [ ] Wisselknop naar laatst actieve persoon in Mezelf-modus (alleen als er eerder een persoon actief was)
- [ ] Habit-kaarten lager, icoon naast tekst en groter
- [ ] "Alles uit" ↔ "Alles aan" in habit bewerken
- [ ] Maandbalkjes in mapkleur, kalender ongewijzigd
- [ ] Map-knop in Folders veroorzaakt geen scrollsprong
- [ ] Balk achter "Mappen" weg
- [ ] Quote-balk sluit met dezelfde animatie, zonder follow-through bounce
- [ ] Transparantie & achtergrond kaart onder "Meldingen", voorbeeld verwijderd
- [ ] Dagkaart behoudt hoogte bij Handgeschreven ↔ Standaard
- [ ] Ontwerpprincipes (7) toegepast op alle tabs, licht en donker
- [ ] Habits-tab uitgewerkt volgens sectie 8
- [ ] Achtergrondafbeelding met staande én liggende variant
