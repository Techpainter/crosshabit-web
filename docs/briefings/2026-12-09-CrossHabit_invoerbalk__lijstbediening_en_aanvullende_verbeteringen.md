# CrossHabit: invoerbalk, lijstbediening en aanvullende verbeteringen

Live versie: https://tkelder.github.io/crosshabit-web/

Dit document vervangt de eerdere versie van `crosshabit-invoerveld.md`. Het bevat de invoerbalk, de rij met zoeken, sorteren en een nieuwe map, en de aanvullende verbeteringen die eerder in `crosshabit-aanvullende-verbeteringen.md` stonden. Het punt over de doelteksten staat ook in `crosshabit-doelteksten.md`.

---

## 1. Invoerbalk in plaats van knop met venster

**Nu:** In de tab Habits staat een kaart "Habits toevoegen". Daarop tikken opent een venster waarin je habits invoert. Daarna sluit je het venster met een kruisje. Meerdere habits toevoegen kost veel tussenstappen.

**Gewenst:** De kaart "Habits toevoegen" wordt een invoerbalk met de placeholder "Nieuwe habit" en een plusknop. Enter of de plusknop voegt de habit toe, het veld wordt leeg en blijft open voor de volgende.

**Eisen:**

- Enter voegt een habit toe, het veld wordt leeg en blijft geselecteerd.
- De plusknop doet hetzelfde als Enter.
- Lege invoer (alleen spaties) voegt niets toe en geeft geen foutmelding.
- Het venster "Add habits" en de bijbehorende knop verdwijnen, zodat er geen dubbele route meer is.
- Standaardwaarden blijven gelijk aan nu: uitvoerdagen, categorie, en geen tijd tot die is ingesteld.
- Gebruik `enterkeyhint="done"`, zodat de iPhone-toetsenbordknop "Done" toont.

**Dicteren:** De invoerbalk is een gewoon tekstveld, dus de systeemdicteerfunctie werkt daarin meteen op iOS en Mac. Zie punt 5 voor de eigen dicteerknop van de app.

**Klaar als:** Enter en de plusknop voegen een habit toe, het veld blijft leeg en geselecteerd, en het venster bestaat niet meer. Werkt in Safari (iOS en desktop), Firefox (desktop) en Chrome (desktop en Android).

---

## 2. Rij met zoeken, sorteren en nieuwe map

**Nu:** De zoekbalk, de sorteerknop en de knop nieuwe map staan al op één rij, onder de kaart "Habits toevoegen". De mapkop heet "Ongesorteerd" en toont het aantal habits rechts. Het mapicoon heeft nog geen label.

**Gewenst:** De rij staat direct onder de invoerbalk, in deze volgorde:

1. **Invoerbalk** bovenaan, met het plusje. Dit is de hoofdactie.
2. **Zoekrij**: de zoekbalk (filter-icoon, zoektekst, microfoon), daarnaast de knop sorteren en de knop nieuwe map.
3. **Mapkop** ("Ungesorteerd" met het aantal), daaronder de habits.

**Eisen:**

- Sorteren en nieuwe map staan niet op de invoerbalk. Die blijft één doel houden: een habit toevoegen.
- Het icoon van de nieuwe map krijgt een tooltip op desktop en een zichtbaar label op mobiel (bijvoorbeeld "Nieuwe map" onder het icoon of in een menu), omdat een map met plusje niet voor iedereen meteen duidelijk is.
- De sorteerknop opent een keuzelijst en sluit weer vanzelf na een keuze.
- De zoekbalk blijft apart en mag nooit een habit toevoegen.

**Klaar als:** De drie onderdelen staan in de genoemde volgorde op desktop en mobiel. De map- en sorteerknop zijn op mobiel herkenbaar zonder hover, en de zoekbalk voegt nooit iets toe.

---

## 3. Doel: het persoonlijke doelveld

**Nu:** Het veld "Doel" bevat een automatisch gegenereerde tekst, die vaak een moment beschrijft in plaats van een doel.

**Gewenst:** Elke habit krijgt een apart veld "Doel", waarin de gebruiker zelf opschrijft waarom hij of zij deze habit wil volhouden. Het gaat om de motivatie of het gewenste resultaat, niet om een beschrijving van de habit zelf, bij bekende personen

**Eisen:**

- Het doel wordt opgeslagen en blijft bewaard na het sluiten van de app.
- Het doel is zichtbaar in de habitdetails.
- Een leeg doel is toegestaan.
- De frequentie staat al onder de titel ("every day"), dus die hoort niet in de doeltekst.

**Voorbeelden:**

| habit | Doel |
| --- | --- |
| Write first thing in the morning | Get ideas on paper before the day fills up. |
| Go running or swimming | Build fitness and energy that carry through the whole day. |
| Listen to music in the afternoon | A calm pause that lets the afternoon slow down. |
| Go to bed at 21:00 | Wake up rested and ready for the morning. |

**Klaar als:** Een doel is in te vullen, aan te passen en terug te vinden in de habitdetails, en blijft na een refresh bewaard. De frequentie komt niet dubbel in beeld.

---

## 4. Categorieën controleren in Safari op iOS, Firefox en Chrome

**Nu:** Het is onduidelijk of de habitcategorieën in het scherm "Habit bewerken" goed werken in Safari op iOS.

**Gewenst:** Categorieën zijn volledig bruikbaar in Safari op iOS, en werken ook in Firefox en Chrome.

**Controleer:**

- Zijn alle categorieën zichtbaar?
- Kunnen categorieën worden geselecteerd en gewijzigd?
- Wordt de selectie correct opgeslagen, ook na het sluiten en opnieuw openen van de app?
- Los eventuele weergave- of functionaliteitsproblemen op.

**Klaar als:** Alle categorieën zijn zichtbaar en selecteerbaar, en de keuze blijft behouden in Safari op iOS, Firefox en Chrome.

---

## 5. Dicteerknop van de app in Safari

**Nu:** De eigen dicteerknop van de app werkt niet in Safari. Dicteren met het systeem (microfoon op het toetsenbord) werkt wel.

**Gewenst:** De dicteerknop van de app werkt in Safari op Mac en iPhone, en in Firefox en Chrome, of toont een duidelijke melding met de tekstinvoer als alternatief.

**Mogelijke oorzaken:**

- Safari gebruikt `webkitSpeechRecognition`. Controleer of de code die prefix gebruikt.
- Safari staat spraakherkenning alleen toe als het starten direct volgt op een tik of klik. Start niet na een `await`, een timer of een ander event.
- Microfoontoestemming: op Mac onder Safari, website-instellingen, microfoon. Op iPhone onder Instellingen, Safari, Microfoon.
- Safari stopt vaak na één zin. Herstart de herkenning of toon de tekst die al is herkend.

**Klaar als:** De knop werkt in de genoemde browsers, of toont een melding met de tekstinvoer. Herkende tekst komt in het juiste invoerveld terecht.

---

## 6. Beige balk verwijderen uit de webversie

**Nu:** Bovenaan de webversie zit een beige balk van ongeveer een halve centimeter.

**Gewenst:** De beige balk is niet meer zichtbaar in de webversie.

**Eisen:**

- Controleer of de header en navigatie daarna netjes uitgelijnd blijven.
- Voorkom lege ruimte bovenaan de pagina.
- Controleer de weergave op desktop én op mobiel.

**Waarschijnlijke oorzaak:** een dubbel toegepaste safe-area-inset of een achtergrondkleur van `html` of `body`.

**Klaar als:** Er is geen beige balk meer zichtbaar, en de header en navigatie staan goed uitgelijnd op desktop en mobiel.

---

## 7. Voicefunctie werkt niet als chrome-app op iOS

**Nu:** Wanneer de webversie als chrome-app op een iOS-apparaat wordt gebruikt, werkt de voicefunctie niet.

**Gewenst:** De voicefunctie werkt ook in die situatie.

**Klaar als:** De voicefunctie werkt in de chrome-app op iOS, net als in Safari.

---

## 8. Testen en oplevering

- Test alle wijzigingen in Safari (iOS en desktop), Firefox (desktop) en Chrome (desktop en Android).
- Controleer dat de bestaande habitfunctionaliteit nog werkt.
- Functionaliteit en gebruikerservaring moeten op alle platformen zoveel mogelijk gelijk zijn.
- Iedere wijziging heeft een eigen "Klaar als", en die wordt afgevinkt voordat het punt als klaar geldt.

**Testlijst invoerbalk:**

- Voeg drie habits achter elkaar toe met alleen Enter. Alle drie staan in de lijst en het veld is steeds leeg.
- Voeg een habit toe met alleen spaties. Er gebeurt niets.
- Voeg een habit toe met de plusknop. Hetzelfde resultaat als Enter.
- Controleer dat de zoekbalk niet per ongeluk een habit toevoegt.
- Test op iPhone (Safari): de toetsenbordknop moet "Done" tonen en de habit toevoegen.

---

## 9. Knoppen: toevoegen aan Habits en op het daglijst

**Nu:** De knop "Add habits" opent een venster. Er is geen duidelijk onderscheid tussen een habit aanmaken en een habit op het daglijst zetten, en geen bevestiging.

**Gewenst:** Twee verschillende knoppen met elk een eigen betekenis:

1. **Invoerplus (bovenaan Habits):** voegt een nieuwe habit toe aan de bibliotheek Habits.
2. **Schakelaar op de habitkaart:** zet de habit op of van het daglijst.

### Invoerplus

- Invoerveld met placeholder "Nieuwe habit".
- Gevulde groene plus, 40 px, tikvlak minimaal 44 px. Aria-label: "Nieuwe habit toevoegen aan je Habit-bibliotheek".
- Enter in het veld en een tik op de plus doen hetzelfde.
- Het veld wordt direct leeg na toevoegen en blijft open voor de volgende naam.

### Animatie bij toevoegen

- De plus wordt bij toevoegen een groen vinkje in een cirkel van 44 px, op de plek van de 40 px knop.
- Het vinkje is handgeschreven: dezelfde vorm als het vinkje van het kleine boekjes-vink icoontje, van 26 px, streepdikte 4 px, ronde uiteinden. De streek wordt in ongeveer 300 ms getekend.
- De cirkel veert kort mee (scale 0.6, naar 1.08, naar 1).
- Zes lichtgroene streepjes (#9fc79f, 2,5 px) stralen radiaal uit vanuit het midden van de cirkel, in ongeveer 500 ms. Ze beginnen op het midden en eindigen los van het vinkje.
- Daarna keert de knop terug naar de groene plus, binnen ongeveer 500 ms.
- Zwart is gereserveerd voor "al toegevoegd" (zoals in Inspiration), niet voor de bevestiging.
- Bevestigingstekst voor schermlezers en het aria-live veld: "Toegevoegd aan Habits-bibliotheek".
- Bij `prefers-reduced-motion` blijven alleen het vinkje en de terugkeer naar de plus. De streepjes en de veer vallen weg.

### Schakelaar op de habitkaart

- Klein en omlijnd: 32 px, lijn van 1,5 px, geen gevulde achtergrond.
- **Niet op het daglijst:** groene plus. Aria-label en label: "Op daglijst zetten".
- **Op het daglijst:** rode min. Aria-label en label: "Van daglijst halen".
- De habit blijft in Habits staan, ook na "Van daglijst halen". Het woord "verwijderen" wordt niet gebruikt.
- De schakelaar haalt de habit uit het daglijst van alle dagen. Bevestiging: "Van je daglijst gehaald".

### Open punt

- De voortgang van eerder afgevinkte dagen blijft staan als een habit van het daglijst wordt gehaald.

**Klaar als:** De invoerplus voegt alleen toe aan Habits-bibliotheek, met de animatie en bevestiging zoals hierboven. De kaartschakelaar wisselt tussen groene plus en rode min, met de juiste labels. Beide knoppen zijn op mobiel zonder hover duidelijk.

---

## 10. Personen toevoegen (Inspiration-tab)

**Gewenst:** Personen toevoegen gebeurt in een uitklapbalk met twee velden: naam en rol. Het rolveld mag nog steeds 'Bijvoorbeeld: Componist' bevatten.

**Toetsenbordgedrag:**

- Enter in het naamveld springt naar het rolveld.
- Enter in het rolveld slaat de persoon op.
- Zonder naam gebeurt er niets bij Enter of de plus.
- Na opslaan is het naamveld leeg en open, klaar voor de volgende persoon.

**Kleur van de knop "Bevestigen":**

- Wanneer een invoerveld (naam of rol) geselecteerd is, heeft de knop "Bevestigen" de kleur #7895AC.
- Wanneer geen invoerveld geselecteerd is, heeft de knop een donker beige kleur, zoals hij nu is.
- De knop wisselt direct mee met de selectie, zonder vertraging of animatie.
- De tekstkleur op de knop blijft leesbaar in beide staten. Controleer het contrast van de tekst op #7895AC.

**habit binnen een persoon:** bij het 'Zoek of typ een habit' invoerveld dat zichtbaar is na indrukken van 'habit toevoegen, moet rechts het beige vinkje (rondjes icoon) ook geanimeerde radiaal naar buiten gaande streepjes hebben bij het toevoegen van een nieuwe habit aan een persoon.  

**Klaar als:** Personen zijn met Enter toe te voegen via het naam- en rolveld. De knop "Bevestigen" is #7895AC wanneer een invoerveld geselecteerd is, en donker beige wanneer niet.


---

## 12. Knop nieuwe persoon (icoon)

**Nu:** Het donkere plusje naast de zoekbalk in Inspiratie opent het formulier voor een nieuwe persoon. Dat is niet duidelijk genoeg, en de groene plus betekent in de rest van de app "direct toevoegen".

**Gewenst:** Vervang het plusje naast de zoekbalk door een gevulde beige cirkel met het icoon van een persoon met een plusje (Tabler `ti-user-plus`). Deze knop opent alleen het formulier met naam en rol en slaat niets op.

**Eisen:**

- Gevulde beige cirkel, 40 px, zonder omlijning.
- Icoon 20 px, in dezelfde donkere kleur als het sorteericoon ernaast.
- Dezelfde outline-stijl als de rest van de app.
- Aria-label: "Nieuwe persoon toevoegen".
- Een tik opent het formulier met naam en rol. Pas bij "Bevestigen" wordt de persoon opgeslagen.
- De knop heeft geen groene kleur, zodat hij niet verward wordt met de groene plus die direct toevoegt.

**Klaar als:** De knop naast de zoekbalk in Inspiratie is een gevulde beige cirkel met het persoon-plus-icoon. Een tik opent het formulier, en er wordt pas iets opgeslagen na "Bevestigen". Het contrast van het icoon is voldoende in lichte en donkere modus.


## 13. Habit binnen een persoon (Inspiration)

Gewenst:
Behoud het bestaande kleine libraryboekjes-icoon met plusje bij het toevoegen van een habit aan de habit-bilbiotheek.
Eisen:
-Behoud de bestaande vorm, animatie, grootte en kleur van het icoon.
-Vervang het icoon niet door de grote groene plusknop uit het tabblad Habits.
-Behoud de bestaande werking van het icoon.
-Het toevoegen van een bestaande of nieuwe habit aan een persoon mag niet worden verward met het toevoegen van een bestaande habit aan de habit-bibliotheek.
Klaar als:
Het kleine libraryboekjes-icoon met plusje behouden blijft en correct werkt. 

## 14. Inspiratiebibliotheek: correctie en uitbreiding

Implementatieopdracht voor Claude Code. Dit bestand bevat twee opdrachten die na elkaar uitgevoerd worden:

1. **Correctie historische planningen** – verwijder verzonnen tijdstippen en weekdagen.
2. **Uitbreiding inspiratiebibliotheek** – voeg nieuwe habits toe aan acht profielen, in een logische dagvolgorde.

---

## Algemene uitgangspunten

- Behoud alle bestaande habit- en Doel-teksten uit de vorige opdracht.
- Behoud de bestaande appstructuur en opslag.
- Verwijder alle verzonnen tijdstippen en weekdagen.
- Behoud uitsluitend tijden en dagen die historisch onderbouwd zijn.
- Verzin geen ontbrekende tijden om de planning compleet te maken.
- Gebruik voor niet-gedocumenteerde planningen lege dagen en een leeg tijdstip.
- Laat de gebruiker zelf een planning instellen wanneer historische informatie ontbreekt.
- Liever geen tijdstip dan een historisch onjuist tijdstip.

---

# Deel 5: Historisch onderbouwde planningen

## Benjamin Franklin

Zijn autobiografie bevat een eigen dagschema voor 24 uur. Hij beschreef dit als een plan voor zelfverbetering, dat hij niet altijd ononderbroken volhield.

### Ochtend

- Kies één voornemen als leidraad voor je dag (ma-zo, 06:00)

### Middag

- Lees iets dat je kennis vergroot (ma-zo, 12:00)
- Houd je inkomsten en uitgaven bij (ma-zo, 12:00)

### Avond

- Leg je spullen op hun plek (ma-zo, 18:00)
- Kijk 's avonds eerlijk terug op je dag (ma-zo, 21:00)
- Houd een vaste bedtijd aan (ma-zo, 22:00)

## Charles Darwin

De dagindeling van Darwin is beschreven door zijn zoon Francis. Er waren vaste wandelingen, geconcentreerde werkblokken, middagrust en avondontspanning.

### Ochtend

- Werk in ongestoorde blokken met volledige aandacht (ma-zo, 08:00)

### Middag

- Maak een wandeling over een vertrouwde route (ma-zo, 12:00)
- Neem 's middags rust (ma-zo, 15:00)

### Avond

- Speel 's avonds een spelletje met iemand (ma-zo)

> **Toelichting (ontwikkelaarscommentaar):** De wandeling om 12:00 verwijst naar zijn bekende rondje over de Sandwalk. Hij maakte daarnaast ook een korte wandeling rond 07:00 en een latere wandeling rond 16:00. De avondspelletjes vonden na de lichte avondmaaltijd plaats, maar hadden geen vast gedocumenteerd begintijdstip.

## Immanuel Kant

Zijn vaste dagritme omvatte vroeg opstaan, thee, filosofisch werk en een regelmatige wandeling.

### Begin van de dag

- Sta op een vast tijdstip op (ma-zo, 05:00)
- Begin de ochtend rustig met een kop thee (ma-zo, 05:00)

### Overdag

- Maak een wandeling op een vast tijdstip (ma-zo)

> **Let op:** De precieze tijd van Kants wandeling verschilt tussen historische beschrijvingen. Geef daarom geen vast tijdstip.
>
> De overige habits behouden geen vooraf ingevulde tijden.

## Haruki Murakami

Tijdens het schrijven van romans beschreef Murakami een bijzonder vaste routine. Hij stond om 04:00 op, schreef vijf tot zes uur en ging rond 21:00 slapen.

### Ochtend

- Begin de ochtend met schrijven (ma-zo, 04:00)

### Middag

- Ga hardlopen of zwemmen (ma-zo)
- Luister aandachtig naar muziek (ma-zo)
- Lees een paar pagina's literatuur (ma-zo)

### Avond

- Ga op een vast tijdstip naar bed (ma-zo, 21:00)

> **Toelichting (ontwikkelaarscommentaar):** De sport, literatuur en muziek vonden in de middag plaats. Er is geen vast kloktijdstip voor deze activiteiten opgegeven.
>
> Vermeld intern dat deze routine betrekking heeft op zijn intensieve schrijfperiodes, niet noodzakelijk op iedere levensfase.

## Ludwig van Beethoven

Beethoven stond vroeg op en werkte 's ochtends geconcentreerd aan zijn muziek. Hij maakte daarnaast wandelingen en bezocht koffiehuizen.

### Ochtend

- Bereid je ochtendkoffie met aandacht
- Noteer muzikale ideeën zodra ze opkomen
- Speel piano en oefen je muziek
- Bestudeer een muziekpartituur

### Overdag

- Maak een lange wandeling met een notitieboekje
- Luister aandachtig naar een muziekstuk

> **Toelichting:** Beethoven stond rond 05:00 op en begon daarna met werken. Er is onvoldoende grond om alle genoemde muziekactiviteiten afzonderlijk op dat tijdstip vast te leggen.
>
> Pas de habit eventueel aan naar:
>
> - **Habit:** Begin vroeg met componeren.
> - **Doel:** Mijn beste ideeën leg ik vast terwijl mijn hoofd nog fris is.
> - **Tijd:** 05:00

## Claude Monet

Monet bezocht zijn tuin 's ochtends vroeg en observeerde het veranderende licht.

### Ochtend

- Verzorg je tuin en planten (ma-zo)
- Kijk bewust naar het ochtendlicht (ma-zo)

### Overdag

- Schilder hetzelfde onderwerp onder verschillende lichtomstandigheden
- Schilder of schets buiten

> **Toelichting:** Monet maakte zijn ochtendronde vóór zonsopkomst. Een vaste kloktijd is niet geschikt, omdat zonsopkomst per seizoen verschilt. Vul dus geen kunstmatige tijd zoals 07:00 in.

## Mahatma Gandhi

Voor Gandhi bestaat een relatief goed gedocumenteerd dagschema in Sevagram Ashram.

### Vroege ochtend

- Begin met een moment van stilte (ma-zo, 04:20)

### Ochtend

- Doe iets praktisch met je handen (ma-zo, 07:00)
- Maak een rustige wandeling (ma-zo, 07:00)
- Help mee met praktische werkzaamheden in de keuken (ma-zo, 07:00)
- Neem bewust een periode van stilte (ma)

### Namiddag

- Spin katoen met aandacht (ma-zo, 16:30)

### Avond

- Maak een korte avondwandeling (ma-zo, 18:30)

> **Toelichting:** Gandhi hield zijn wekelijkse stilte op maandag. Geef deze habit daarom uitsluitend maandag als geselecteerde dag.

## Roald Dahl

Dahl beschreef zijn schrijfritme zelf. Hij werkte zeven dagen per week, met twee vaste schrijfblokken.

### Ochtend

- Slijp je potloden voordat je begint met schrijven (ma-zo)
- Werk op je eigen vaste, rustige plek (ma-zo, 10:00)
- Bescherm een ongestoord schrijfblok in de ochtend (ma-zo, 10:00)
- Schrijf een begin voor een nieuw verhaal (ma-zo, 10:00)

### Middag

- Neem 's middags een korte rustpauze (ma-zo)

### Namiddag

- Werk opnieuw aan je verhaal na de middagpauze (ma-zo, 16:00)

> **Toelichting:** Dahl werkte doorgaans van 10:00 tot 12:00 en van 16:00 tot 18:00. In andere beschrijvingen wordt voor de ochtend soms 10:30 genoemd. Gebruik 10:00 als standaardtijd.
>
> De middagpauze en het rustmoment hebben geen nauwkeurig vastgelegd begintijdstip.

## Franz Kafka

Kafka beschreef zijn eigen dagindeling in een brief aan Felice Bauer uit november 1912.

### Avond

- Doe lichte oefeningen bij een open raam (19:30)
- Maak een avondwandeling met een vriend (19:40)
- Schrijf wanneer het 's avonds stil is (22:30)

> **Toelichting:** Kafka beschreef tien minuten oefeningen, gevolgd door ongeveer een uur wandelen. Hij begon doorgaans rond 22:30 met schrijven, maar soms pas om 23:30.
>
> De brief vermeldt geen vaste weekdagen. Laat de dagen daarom ongekozen.

---

# Deel 2: Personen zonder betrouwbaar vast schema

Voor onderstaande personen blijven de habits en Doel-teksten behouden. Verwijder alle eerder ingevulde appvoorstellen voor dagen en tijden. Gebruik geen zelfbedachte standaardtijden.

- **Vincent van Gogh** – Alle habits behouden. Geen vooraf geselecteerde dagen of tijden.
- **Leonardo da Vinci** – Alle habits behouden. Geen vooraf geselecteerde dagen of tijden.
- **Albert Einstein** – Alle habits behouden. Geen vooraf geselecteerde dagen of tijden.
- **Nikola Tesla** – Alle habits behouden. Geen vooraf geselecteerde dagen of tijden.
- **Neil Armstrong** – Alle habits behouden. Geen vooraf geselecteerde dagen of tijden.
- **Salvador Dalí** – Alle habits behouden. Geen vooraf geselecteerde dagen of tijden.
  - Zijn dutje met de sleutel vond in de middag plaats, maar een vast kloktijdstip is niet betrouwbaar vastgesteld.
- **Charles Babbage** – Alle habits behouden. Geen vooraf geselecteerde dagen of tijden.

---

# Deel 3: Technische verwerking (correctie)

## Planning opschonen

Verwijder de eerder toegevoegde kunstmatige planning volledig.

Gebruik voor niet-gedocumenteerde planningen:

```json
{
  "days": [],
  "time": null
}
```

Gebruik geen willekeurige standaardwaarden.

## Historische herkomst

- Bewaar historische bronvermeldingen eventueel als **ontwikkelaarscommentaar** bij de betreffende inspiratieprofielen.
- Voeg geen historische bronlabels of toelichtingen toe aan de normale appinterface.

## Overname naar de eigen bibliotheek

Wanneer een gebruiker een inspiratiehabit toevoegt:

- Neem alleen daadwerkelijk ingevulde dagen over.
- Neem alleen een daadwerkelijk vastgesteld tijdstip over.
- Laat ontbrekende planningsgegevens leeg.
- Laat de gebruiker zelf dagen en tijden instellen.
- Neem de bijbehorende Doel-tekst volledig over.

## Belangrijkste eindcontrole

- [ ] Controleer dat er nergens in de inspiratiebibliotheek nog eerder verzonnen appvoorstellen als standaardplanning staan.

---

# Deel 4: Uitbreiding inspiratiebibliotheek (zonder vaste historische tijden)

## 1. Wat moet er gebeuren?

Pas de volgende inspiratieprofielen aan:

- Vincent van Gogh
- Claude Monet
- Leonardo da Vinci
- Albert Einstein
- Nikola Tesla
- Neil Armstrong
- Salvador Dalí
- Charles Babbage

Behoud alle bestaande profielen, habits en Doel-teksten uit de vorige opdracht. Voeg onderstaande aanvullende habits toe en herschik de volledige habitlijsten in een logische volgorde van een dag.

## 2. Belangrijke regels

- Iedere habit heeft een eigen Doel-tekst.
- Iedere Doel-tekst heeft maximaal 12 woorden.
- Schrijf in de ik-vorm, alsof de beroemde persoon zelf spreekt.
- Maak de teksten persoonlijk, herkenbaar en inspirerend.
- Behoud de eerder gemaakte teksten waar ze hieronder terugkomen.
- Voeg de nieuwe habits toe zonder bestaande habits te verwijderen.
- Gebruik dagdelen uitsluitend om de volgorde te bepalen.
- De dagdelen zijn geen historisch vastgestelde tijdstippen.
- Verzin geen dagen of kloktijden.
- Gebruik voor niet-gedocumenteerde gewoontes `days: []` en `time: null`.
- Gebruik geen automatisch ingestelde dagelijkse herhaling.
- Bestaande, daadwerkelijk historisch onderbouwde dagen mogen behouden blijven.

> **Belangrijk voor de presentatie:** de volgorde van de habits moet terugkomen in de opgeslagen lijst. De dagdeelkopjes hieronder zijn instructies voor de ordening, geen verplichte nieuwe interface-elementen.

---

## 3. Vincent van Gogh

**Karakter:** gevoelig, observerend, gedreven en nauw verbonden met de natuur, kunst en persoonlijke correspondentie.

De habits moeten vooral draaien om buiten schilderen, kleuren ontdekken, tekenen, persoonlijke expressie en contact met dierbaren.

### Begin van de dag

1. **Habit:** Kijk bewust naar het licht en de kleuren buiten.
   **Doel:** Licht en kleur laten de gewone wereld steeds anders eruitzien.
2. **Habit:** Maak buiten een schets of schilderstudie.
   **Doel:** Door te tekenen zie ik de wereld steeds scherper.
3. **Habit:** Draag een schetsboekje bij je.
   **Doel:** Indrukken schrijf ik op voordat ze vervagen.

### Overdag

4. **Habit:** Schilder naar directe waarneming.
   **Doel:** Ik schilder wat ik werkelijk zie en voel.
5. **Habit:** Maak voorbereidende studies voor een schilderij.
   **Doel:** Eerst uitwerken, dan pas het definitieve schilderij beginnen.
6. **Habit:** Observeer bewust de kleuren om je heen.
   **Doel:** Gewone kleuren zien alsof ik ze voor het eerst zie.
7. **Habit:** Bestudeer kunst van andere kunstenaars.
   **Doel:** Van andere schilders leer ik telkens iets nieuws.

### Namiddag

8. **Habit:** Maak een tekening van mensen of landschappen.
   **Doel:** Het dagelijks leven vang ik vast zoals ik het beleef.
9. **Habit:** Bekijk je werk en noteer verbeterpunten.
   **Doel:** Ook als mijn werk tekortschiet, blijf ik groeien.

### Avond

10. **Habit:** Schrijf een oprechte brief aan iemand die je dierbaar is.
    **Doel:** Mijn gevoelens deel ik met de mensen die ik liefheb.
11. **Habit:** Schrijf of teken wat je die dag heeft geraakt.
    **Doel:** Wat me raakt, zet ik om in beeld en woord.
12. **Habit:** Bewaar een bijzonder idee voor je volgende schilderij.
    **Doel:** Ik bewaar mijn beste ideeën voor het volgende doek.

---

## 4. Claude Monet

**Karakter:** geduldig, nauwkeurig, natuurliefhebber en gefascineerd door licht, kleur en verandering.

Zijn habits moeten de tuin, het observeren van de natuur en het schilderen van dezelfde onderwerpen op verschillende momenten centraal stellen.

### Begin van de dag

1. **Habit:** Verzorg je tuin en planten.
   **Doel:** Dicht bij de natuur blijven en haar veranderingen volgen.
2. **Habit:** Loop door je tuin en observeer wat veranderd is.
   **Doel:** Kleine veranderingen in mijn tuin geven me nieuwe ideeën.
3. **Habit:** Kijk bewust naar het veranderende ochtendlicht.
   **Doel:** Hetzelfde landschap ziet er elk moment weer anders uit.

### Overdag

4. **Habit:** Schilder of schets buiten.
   **Doel:** Ik schilder de natuur op de plek zelf, midden in het licht.
5. **Habit:** Schilder hetzelfde onderwerp onder verschillende lichtomstandigheden.
   **Doel:** Hoe licht, kleur en sfeer samenkomen, wil ik echt begrijpen.
6. **Habit:** Maak studieschetsen van bloemen en landschappen.
   **Doel:** Vluchtige indrukken vang ik snel, en mijn oog wordt scherper.
7. **Habit:** Observeer weerspiegelingen in water.
   **Doel:** Water is lastig, maar ik leer de subtiele kleuren vangen.

### Namiddag

8. **Habit:** Vergelijk meerdere schilderijen van hetzelfde onderwerp.
   **Doel:** Eén onderwerp, en toch elke keer een ander beeld.
9. **Habit:** Werk verder aan onafgemaakte schilderijen.
   **Doel:** Ik werk mijn waarnemingen verder uit, zonder details te verliezen.
10. **Habit:** Observeer hoe je tuin door de seizoenen verandert.
    **Doel:** Ik blijf de kleuren en het ritme van de seizoenen zien.

### Avond

11. **Habit:** Bekijk je schilderijen naast elkaar.
    **Doel:** Verschillen in licht en sfeer worden me steeds duidelijker.
12. **Habit:** Bedenk welk onderwerp je opnieuw wilt schilderen.
    **Doel:** Mijn nieuwsgierigheid leidt me naar nieuwe variaties.

---

## 5. Leonardo da Vinci

**Karakter:** onverzadigbaar nieuwsgierig, veelzijdig, experimenteel en geïnteresseerd in vrijwel alles.

Zijn habits moeten wetenschap, anatomie, tekenen, techniek, observatie en het verzamelen van kennis combineren.

### Begin van de dag

1. **Habit:** Draag een notitieboekje bij je.
   **Doel:** Ideeën die me te binnen schieten, schrijf ik meteen op.
2. **Habit:** Schrijf vragen op die je wilt onderzoeken.
   **Doel:** Ik blijf vragen stellen en zoek grondig naar antwoorden.
3. **Habit:** Bestudeer iets bijzonders uit de natuur.
   **Doel:** De natuur leert me telkens iets nieuws over de wereld.

### Overdag

4. **Habit:** Maak een schets van een voorwerp of mechanisme.
   **Doel:** Door te tekenen begrijp ik hoe dingen werken.
5. **Habit:** Onderzoek hoe een alledaags voorwerp in elkaar zit.
   **Doel:** Vorm, functie en beweging horen bij elkaar, dat wil ik doorgronden.
6. **Habit:** Maak een anatomische schets.
   **Doel:** Hoe het menselijk lichaam in elkaar zit, wil ik precies weten.
7. **Habit:** Bestudeer de beweging van water, lucht of vogels.
   **Doel:** Door goed te kijken vind ik de verborgen wetten van de natuur.
8. **Habit:** Experimenteer met een nieuwe techniek of materiaal.
   **Doel:** Met elk nieuw materiaal ontdek ik nieuwe mogelijkheden.

### Namiddag

9. **Habit:** Onderzoek een technisch probleem.
   **Doel:** Moeilijke vraagstukken ontrafel ik stap voor stap.
10. **Habit:** Leer iets buiten je eigen vakgebied.
    **Doel:** Kennis uit verschillende vakgebieden brengt me verrassende ideeën.
11. **Habit:** Maak een verzameling van interessante tekeningen en observaties.
    **Doel:** Mijn tekeningen en waarnemingen bewaar ik voor later verband.

### Avond

12. **Habit:** Orden je losse aantekeningen per onderwerp.
    **Doel:** Mijn ontdekkingen maak ik samen tot bruikbare kennis.
13. **Habit:** Lees een wetenschappelijke of filosofische tekst.
    **Doel:** Verdieping en nieuwsgierigheid houden elkaar gaande.

---

## 6. Albert Einstein

**Karakter:** speels, eigenzinnig, filosofisch, nieuwsgierig en muzikaal.

Zijn habits moeten natuurkunde, gedachte-experimenten, wandelen, muziek, zeilen en verwondering combineren.

### Begin van de dag

1. **Habit:** Denk na over een onbeantwoorde vraag.
   **Doel:** Mijn verwondering houd ik levend door onbeantwoorde vragen te blijven stellen.
2. **Habit:** Stel een vanzelfsprekend idee ter discussie.
   **Doel:** Niets neem ik zomaar aan, ik onderzoek het eerst.
3. **Habit:** Lees iets over wetenschap of filosofie.
   **Doel:** Nieuwe ideeën houden mijn denken in beweging.
4. **Habit:** Werk aan een ingewikkeld vraagstuk.
   **Doel:** Mijn nieuwsgierigheid brengt me voorbij de bestaande antwoorden.

### Overdag

5. **Habit:** Maak een gedachte-experiment.
   **Doel:** Met gedachte-experimenten onderzoek ik wat ik niet kan testen.
6. **Habit:** Maak een wandeling om na te denken.
   **Doel:** Tijdens het wandelen ontstaan vaak nieuwe verbanden in mijn gedachten.
7. **Habit:** Maak tijd voor een gesprek over grote vragen.
   **Doel:** Ik praat graag over grote vragen en ontdek zo nieuwe gezichtspunten.

### Namiddag

8. **Habit:** Ga zeilen wanneer de gelegenheid zich voordoet.
   **Doel:** Op het water voel ik vrijheid en laat ik mijn gedachten dwalen.
9. **Habit:** Besteed tijd aan een hobby zonder prestatiedoel.
   **Doel:** Ik speel gewoon, zonder dat alles een doel hoeft te hebben.
10. **Habit:** Denk na over een natuurkundig verschijnsel.
    **Doel:** Achter ingewikkelde verschijnselen schuilen vaak eenvoudige principes.

### Avond

11. **Habit:** Speel viool of improviseer op de piano.
    **Doel:** Muziek geeft me vrijheid, en die speelsheid wil ik houden.
12. **Habit:** Wissel gedachten uit met vrienden of collega's.
    **Doel:** Andere perspectieven van vrienden en collega's scherpen mijn ideeën aan.
13. **Habit:** Geef jezelf voldoende tijd om te slapen.
    **Doel:** Rust geeft mijn denken de ruimte om scherp te blijven.

---

## 7. Nikola Tesla

**Karakter:** visionair, perfectionistisch, technisch briljant, eigenzinnig en sterk op zichzelf gericht.

Zijn profiel moet vooral draaien om uitvindingen, technische verbeelding, experimenten, concentratie, zijn liefde voor duiven en lange wandelingen.

> **Let op:** Houd rekening met zijn ongebruikelijke persoonlijke ritme. Gebruik geen geforceerde ochtend- of avondtijden.

### Na het opstaan

1. **Habit:** Visualiseer een ontwerp voordat je eraan begint.
   **Doel:** Ik zie ontwerpen eerst helder voor me, en voorzie zo problemen.
2. **Habit:** Noteer technische ideeën en ingevingen.
   **Doel:** Ingevingen leg ik vast en werk ik zorgvuldig uit.
3. **Habit:** Bedenk hoe een machine eenvoudiger kan functioneren.
   **Doel:** Met zo weinig mogelijk verspilling los ik technische problemen op.

### Tijdens het werk

4. **Habit:** Richt je aandacht op één technisch vraagstuk.
   **Doel:** Eén vraagstuk doorgronden, zonder afleiding van buitenaf.
5. **Habit:** Maak een technische schets van een nieuw idee.
   **Doel:** Mijn gedachten vertaal ik naar heldere technische tekeningen.
6. **Habit:** Onderzoek hoe een elektrisch of mechanisch systeem werkt.
   **Doel:** Achter elke machine schuilt een natuurkundig principe dat ik wil kennen.
7. **Habit:** Experimenteer met een klein technisch idee.
   **Doel:** Kleine experimenten brengen mijn nieuwsgierigheid tot praktische ontdekkingen.
8. **Habit:** Controleer je berekeningen en technische tekeningen.
   **Doel:** Ik zoek fouten op voordat ze mijn uitvinding raken.

### Later op de dag

9. **Habit:** Bestudeer een nieuw technisch of wetenschappelijk onderwerp.
   **Doel:** Nieuwe kennis kan mijn uitvindingen weer een stap verder brengen.
10. **Habit:** Voer de vogels in het park.
    **Doel:** Ook het leven buiten mijn werkplaats verdient mijn aandacht.

### Einde van de dag

11. **Habit:** Maak een lange wandeling.
    **Doel:** Tijdens een lange wandeling dwalen mijn gedachten vanzelf verder.
12. **Habit:** Denk rustig na over een onopgelost probleem.
    **Doel:** Zonder steeds iets te doen, laat ik mijn ideeën rijpen.
13. **Habit:** Schrijf op waar je bij je volgende experiment verdergaat.
    **Doel:** Een duidelijke notitie helpt me het werk gericht voort te zetten.

---

## 8. Neil Armstrong

**Karakter:** nuchter, technisch, kalm, gedisciplineerd en betrouwbaar.

Zijn profiel moet het gevoel geven van een astronaut en testpiloot die zich voorbereidt op uitdagende missies.

> **Let op:** Maak hier geen bewering van dat Armstrong persoonlijk iedere onderstaande routine dagelijks uitvoerde. Het is een inspirerend profiel gebaseerd op zijn werk als testpiloot en astronaut.

### Begin van de dag

1. **Habit:** Maak een checklist voor belangrijke taken.
   **Doel:** Onder druk vertrouw ik op de voorbereiding die ik heb gedaan.
2. **Habit:** Controleer je materiaal voordat je begint.
   **Doel:** Goede voorbereiding voorkomt onnodige fouten.
3. **Habit:** Bestudeer het vluchtplan en de procedures.
   **Doel:** Ik begrijp elke stap voordat ik eraan begin.
4. **Habit:** Doe fysieke oefeningen om fit te blijven.
   **Doel:** Mijn lichaam moet klaar zijn voor veeleisende omstandigheden.

### Tijdens de training

5. **Habit:** Oefen het moeilijkste onderdeel opnieuw.
   **Doel:** Ook in moeilijke momenten blijf ik kalm en betrouwbaar.
6. **Habit:** Oefen een vluchtscenario in de simulator.
   **Doel:** Ook voor situaties die ik nog nooit meemaakte, wil ik klaarstaan.
7. **Habit:** Bestudeer de techniek achter je instrumenten.
   **Doel:** Routine alleen is niet genoeg; ik wil mijn vak echt begrijpen.
8. **Habit:** Herhaal procedures totdat ze vertrouwd aanvoelen.
   **Doel:** Ook onder druk handel ik zorgvuldig en beheerst.

### Later op de dag

9. **Habit:** Bespreek het vluchtplan met je team.
   **Doel:** Iedereen moet weten wat er van hem verwacht wordt.
10. **Habit:** Bespreek achteraf wat goed ging en beter kon.
    **Doel:** Van elke ervaring leer ik, zodat ik beter voorbereid ben.
11. **Habit:** Schrijf belangrijke lessen op uit je training.
    **Doel:** Waardevolle lessen bewaar ik voor de volgende uitdaging.

### Avond

12. **Habit:** Bestudeer een technisch onderwerp dat je nog niet beheerst.
    **Doel:** Mijn kennis groeit, en daarmee ook mijn grenzen.
13. **Habit:** Neem voldoende tijd om te herstellen.
    **Doel:** Goed rust nemen houdt me klaar voor wat komt.

---

## 9. Salvador Dalí

**Karakter:** excentriek, fantasierijk, theatraal, experimenteel en gefascineerd door dromen.

Zijn habits moeten surrealistische kunst, droombeelden, bijzondere voorwerpen, klassieke schildertechnieken en onverwachte combinaties bevatten.

### Na het wakker worden

1. **Habit:** Noteer beelden die je je uit je dromen herinnert.
   **Doel:** Mijn droomwereld leg ik vast voordat ze vervaagt.
2. **Habit:** Maak een snelle schets van een vreemd beeld.
   **Doel:** Mijn verbeelding laat ik direct zien, zonder alles uit te leggen.
3. **Habit:** Schrijf een vreemd of onlogisch idee op.
   **Doel:** Vreemde gedachten laat ik toe in plaats van ze weg te duwen.

### Creatieve werktijd

4. **Habit:** Bestudeer klassieke schildertechnieken.
   **Doel:** Klassieke techniek geeft mijn verbeelding de vrijheid die ze nodig heeft.
5. **Habit:** Bekijk een alledaags voorwerp vanuit een vreemde invalshoek.
   **Doel:** Vertrouwde dingen worden geheimzinnig als ik ze anders bekijk.
6. **Habit:** Verzamel vreemde beelden en inspiratie.
   **Doel:** Onverwachte combinaties prikkelen mijn verbeelding het meest.
7. **Habit:** Maak een collage van onverenigbare beelden.
   **Doel:** Door onverwachte dingen samen te brengen ontstaan nieuwe werelden.
8. **Habit:** Schilder een landschap alsof het uit een droom komt.
   **Doel:** Mijn innerlijke wereld toon ik graag aan anderen.

### Middag

9. **Habit:** Doe een kort dutje met een sleutel in je hand.
   **Doel:** Droombeelden grijp ik in mijn middagdutje, waar gewoon denken ontglipt.

### Namiddag

10. **Habit:** Maak een schets waarin droom en werkelijkheid samenkomen.
    **Doel:** Werkelijkheid vervormen en mijn verbeelding zichtbaar maken, dat is mijn werk.
11. **Habit:** Maak een tekening zonder voorafgaand plan.
    **Doel:** Zonder plan laat ik mezelf verrassen door mijn fantasie.

### Avond

12. **Habit:** Bekijk je schilderijen en zoek naar verborgen details.
    **Doel:** Steeds vind ik nieuwe betekenissen in mijn eigen beelden.
13. **Habit:** Bewaar een bijzondere gedachte voor een volgend kunstwerk.
    **Doel:** Mijn verbeelding neemt steeds nieuwe richtingen.

> **Let op:** Het dutje met de sleutel vond in de middag plaats, maar een vast kloktijdstip is niet betrouwbaar vastgesteld. Laat `time` leeg.

---

## 10. Charles Babbage

**Karakter:** analytisch, kritisch, uitvinder, wiskundige en liefhebber van intellectuele gesprekken.

Zijn profiel moet draaien om berekeningen, machines, efficiëntie, technische ontwerpen en ontmoetingen met andere denkers.

### Begin van de dag

1. **Habit:** Noteer een opvallende observatie uit je omgeving.
   **Doel:** Patronen vind ik in details die anderen over het hoofd zien.
2. **Habit:** Formuleer een wiskundig of technisch vraagstuk.
   **Doel:** Een nieuwsgierige vraag maak ik tot een concreet probleem.
3. **Habit:** Bekijk je eerdere berekeningen en aantekeningen.
   **Doel:** Ik bouw voort op mijn eerder werk en vergeet geen details.

### Technische werktijd

4. **Habit:** Verdeel een ingewikkeld probleem in kleine stappen.
   **Doel:** Grote problemen deel ik op in stappen die ik kan oplossen.
5. **Habit:** Werk aan een eigen uitvinding.
   **Doel:** Mijn ideeën werk ik uit tot iets dat werkelijk bestaat.
6. **Habit:** Teken een mechanisch ontwerp op papier.
   **Doel:** Technische ideeën krijgen bij mij een duidelijke, nauwkeurige vorm.
7. **Habit:** Controleer berekeningen en zoek naar fouten.
   **Doel:** Nauwkeurige berekeningen zijn voor mij onmisbaar.
8. **Habit:** Onderzoek hoe een apparaat of systeem werkt.
   **Doel:** Hoe systemen werken en hoe ik ze kan verbeteren, wil ik weten.
9. **Habit:** Test een technisch idee met een klein model.
   **Doel:** Een klein model laat zien of mijn ideeën ook werken.

### Namiddag

10. **Habit:** Leg je ontwerp of berekeningen uit aan iemand anders.
    **Doel:** Ik leg mijn ontwerp uit en laat het kritisch beoordelen.
11. **Habit:** Lees over een nieuwe wetenschappelijke ontwikkeling.
    **Doel:** Nieuwe wetenschap opent me telkens nieuwe mogelijkheden.
12. **Habit:** Werk je technische aantekeningen zorgvuldig bij.
    **Doel:** Ik houd mijn ontwerpen en berekeningen overzichtelijk bij.

### Avond

13. **Habit:** Nodig mensen uit voor een avond met goede gesprekken.
    **Doel:** Goede gesprekken scherpen mijn denken en brengen nieuwe inzichten.
14. **Habit:** Wissel ideeën uit met andere wetenschappers en uitvinders.
    **Doel:** Kennis delen brengt ons samen verder dan ik alleen kom.

---

# Deel 5: Technische instructies voor Claude Code

## A. Welke profielen aanpassen?

Werk de bestaande profielen bij voor:

- Vincent van Gogh
- Claude Monet
- Leonardo da Vinci
- Albert Einstein
- Nikola Tesla
- Neil Armstrong
- Salvador Dalí
- Charles Babbage

Laat de historisch onderbouwde planningen van de overige personen intact.

## B. Geen verzonnen dagen of tijden

Voor alle bovenstaande profielen geldt:

```json
{
  "days": [],
  "time": null
}
```

**Uitzondering:** de zaterdagse wetenschappelijke bijeenkomsten van Charles Babbage mogen historisch worden ingesteld op zaterdag, zonder kloktijd.

Gebruik de bestaande interne waarden en datastructuur van CrossHabit wanneer deze anders zijn weergegeven.

## C. De juiste volgorde behouden

- Plaats de habits in exact de volgorde waarin ze hierboven staan.
- De indeling in dagdelen is bedoeld om de dagelijkse flow te bepalen. Introduceer geen nieuw planningssysteem als dat niet nodig is.
- De gebruiker moet de habits later zelf kunnen ordenen, plannen en aanpassen.

## D. Geen verlies van bestaande functionaliteit

Behoud:

- Alle bestaande inspiratiepersonen.
- Alle eerder toegevoegde habits.
- De bijbehorende Doel-teksten.
- De bestaande meertaligheid.
- De bestaande categorieën en bibliotheekfunctionaliteit.
- De mogelijkheid om habits zonder tijdstip toe te voegen.

Wanneer gebruikers al een habit uit een van deze personen hebben overgenomen, mag het aanpassen van het inspiratieprofiel hun persoonlijke habit niet overschrijven.

## F. Habitgrootte aanpassen

Pas de grootte van de habitkaarten aan zodat alle tekst erop past.

- Gebruik een dynamische hoogte in plaats van een vaste hoogte, zodat lange teksten op meerdere regels doorlopen.
- Geef de habittekst en de Doel-tekst volledig weer, zonder afkappen met ellipsis (`...`) en zonder overlap met andere elementen.
- Laat tekst bij een smalle breedte (bijvoorbeeld een smartphone) over meerdere regels wrappen.
- Verklein de lettergrootte alleen als het anders niet past, en houd de tekst altijd leesbaar.
- Wijzig geen andere lay-outelementen en geen opgeslagen data.
- Test de weergave op een smal en een breed scherm.
- Habitnamen mogen kort blijven; maximaal 10 woorden, zodat de kaart niet te veel ruimte inneemt.
- De habittekst is de hoofdtekst van de kaart en is groter dan de Doel-tekst.

## E. Eindcontrole

- [ ] 1. Alle oorspronkelijke habits zijn behouden.
- [ ] 2. Alle aanvullende habits zijn toegevoegd.
- [ ] 3. De Doel-teksten bevatten maximaal 12 woorden.
- [ ] 4. De gewoontes staan in een logische volgorde.
- [ ] 5. Onbekende dagen en tijden zijn niet ingevuld.
- [ ] 6. Er zijn geen dubbele habits ontstaan.
- [ ] 7. De bestaande bibliotheek en gebruikersgegevens werken nog correct.
- [ ] 8. De habitkaarten tonen de volledige tekst zonder afkappen of overlap.

---

**Het gewenste resultaat:** ieder inspiratieprofiel krijgt een eigen karakter en een herkenbare dagelijkse flow. Ook zonder historische kloktijden moet het aantrekkelijk zijn om deze habits aan je eigen bibliotheek toe te voegen.



