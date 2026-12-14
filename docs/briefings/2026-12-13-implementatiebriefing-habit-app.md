# Implementatiebriefing: habit-app (web)

Deze briefing geldt voor de webversie van de app. De balk "Leef vandaag als" staat apart beschreven in persona-balk-leef-vandaag-als-definitief.md.

## 0. Beslissingen vóór implementatie

Deze punten staan in de briefing met verschillende namen of plaatsen. Vul ze in voordat je de briefing naar Claude Code stuurt. Tot die tijd geldt het voorstel.

| Onderwerp | Voorstel | Vervangt |
|---|---|---|
| Label terugkeerknop op de Dag-tab (actieve persoonsmodus) | **Mezelf** | Mezelf, Mijn schema, Terug naar jezelf |
| Tekst van de persoonbalk op de Dag-tab | **Leef vandaag als…** + naam. Er is geen aparte activeringsknop meer in de kaart. | Live today as…, Vandaag actief |
| Activering van een persoon | Tikken op het theatericoon rechts in de kop van de persoon-kaart activeert de persoon, of zet de persoonsmodus uit. Geen aparte knop. | Knop "Leef vandaag als…" in de kaart (vervallen) |
| Icoon per persoon | Theatericoon (vector `ic_theater`), alleen op de persoon-kaart in de tab Personen | Vastgelegd |
| Lettertype quote en balk | DM Serif Display Italic (zelfde als de balk) | Playfair Display |
| Persoonsnaam in de persoonsmodus | Standaardpersonen: achternaam. Nieuwe personen: voornaam. | Vastgelegd |

## 1. Algemene uitgangspunten

- Behoud de huidige vormgeving en componentstructuur. Doe gerichte aanpassingen, geen volledige herontwerp.
- Onderzoek eerst de bestaande componenten, state, CSS en animaties voordat je iets wijzigt.
- Los de onderliggende oorzaak op. Voeg geen extra state, timers of CSS-overrides toe als de bestaande structuur het probleem kan oplossen.
- Gebruik bestaande design tokens en CSS-variabelen voor kleur, radius, spacing, font en timing.
- Controleer bij elke wijziging of andere schermen of functies niet worden geraakt.
- Animeer bij voorkeur `opacity` en `transform`. Respecteer `prefers-reduced-motion`.
- Voorkom layout-shifts. Reserveer ruimte voor knoppen, indicatoren en dynamische tekst voordat ze verschijnen.

## 2. Persoonsmodus en achtergrond

### 2.1 Namen in de persoonsmodus
- Standaardpersonen (de beroemde personen die al in de app zitten) tonen de **achternaam**, bijvoorbeeld "Darwin" of "Dalí".
- Nieuwe personen die de gebruiker zelf toevoegt tonen alleen de **voornaam**.
- Dit geldt overal waar de naam in de persoonsmodus staat, zoals de tekst "Leef vandaag als…" en de titel "{naam}'s modus".
- De naam hangt af van het soort persoon (standaard of nieuw), niet van hoe de naam is ingevoerd.

### 2.2 Vaste achtergrond
- De achtergrondplaat blijft vast staan. Hij beweegt niet mee bij slepen, scrollen of verschuiven van andere elementen.
- Zorg dat de instelling daadwerkelijk een vaste achtergrond oplevert, onafhankelijk van drag-and-drop of de positie van andere UI-elementen.

### 2.3 Instelling "Vaste achtergronden"
- Hernoem de instelling naar **"Vaste achtergronden"**.
- Maak de instelling iets kleiner, zodat hij niet te dicht op andere bedieningselementen komt.
- Maak de vier achtergrondthumbnails iets groter, zodat de wisseling aantrekkelijker wordt.
- Wanneer de thumbnails verschijnen, schuiven de overige elementen met een subtiele ease-in opzij.

### 2.4 Avatar voor nieuwe personen
- De avatar kan alleen worden gekozen bij **nieuwe personen**. De beroemde personen hebben een vaste avatar.
- In het formulier van een nieuwe persoon staat een blok **"Avatar"**, direct boven het blok "Achtergrond", met dezelfde opbouw: label, miniatuur, uitleg en de knop "Kies foto". [VOORSTEL] Ze staan onder elkaar, niet naast elkaar, omdat de uitleg op een telefoon anders niet past.
- Het miniatuur is een cirkel van 64dp, zoals de avatar in de persoonbalk. Zonder keuze toont het de tekst "Geen avatar".
- Uitleg: "Vierkant, minimaal 512 × 512 px. Wordt rond bijgesneden."
- Bijsnijden: [VOORSTEL] automatisch gecentreerd op de foto. In een voorbeeld binnen de cirkel kan de gebruiker de foto verschuiven en zoomen.
- Bij Bevestigen wordt de avatar samen met de persoon opgeslagen. Bij Annuleren wordt er niets opgeslagen.
- Wijzigt de avatar van een persoon, dan wordt die direct bijgewerkt op het dagscherm, als die persoon op dat moment actief is. De persoonbalk op de Dag-tab leest de avatar uit het persoonsrecord en slaat geen eigen kopie op. Dat betekent dat een wijziging na Bevestigen meteen zichtbaar is, zonder de app opnieuw te starten. Gebruik dezelfde korte overgang van ongeveer 300ms als bij het wisselen van persoon.
- Een persoon zonder avatar toont in de persoon-kaart en de persoonbalk de initialen in een cirkel. [VOORSTEL]
- Bijkomende fix: in het blok Achtergrond wordt het label "Geen achtergrond" in het miniatuur afgesneden. Het miniatuur toont alleen "Geen" of het label past volledig. Hetzelfde geldt voor het nieuwe blok Avatar.

## 3. Persoon-kaart, persoonsmodus en bovenbalk

### 3.1 Bovenbalk
- Links: het woord **"Habits"**.
- Verder staan er geen knoppen in de bovenbalk.
- De bovenbalk verspringt nooit, ook niet bij het wisselen van persoon of modus.

### 3.2 Persoon-kaart en activeren
- Elke persoon-kaart heeft rechts in de kop, naast de uitklappijl, een **theatericoon**: vector `ic_theater`, 20dp, kleur BarText. Het staat alleen in de tab Personen, en nergens anders.
- Het icoon staat op alle personen, ook op personen die later zijn aangemaakt.
- **Tikken op het icoon activeert de persoon.** Nogmaals tikken zet de persoonsmodus uit. Er is geen aparte activeringsknop.
- Zodra de persoon actief is, wordt het icoon ingekleurd.
- Het icoon reserveert altijd dezelfde ruimte, zodat de kaart niet verspringt.

### 3.3 Rij met achtergronden in de kaart
- Zodra de persoon actief is, klapt er onder de kop van de kaart een rij open met vier achtergrondthumbnails als klein blokje, een slotje en de tekst **"Vaste achtergronden"**.
- De rij verschijnt met een zachte fade-in. De kaart groeit daarbij iets met een subtiele veer, en de inhoud eronder schuift met ease-in/ease-out mee omlaag.
- [VOORSTEL] Tikken op de rij opent de instellingen voor vaste achtergronden.
- Bij het deactiveren verdwijnt de rij met een fade, en klapt de kaart weer dicht.

### 3.4 Persoonsmodus op de Dag-tab
- Zodra een persoon actief is, verschijnt de persoonbalk op de Dag-tab (zie de balkspecificatie). Die balk toont de naam en de knop **"Mezelf"**.
- Tikken op "Mezelf" zet de persoonsmodus uit. Dat kan ook door het theatericoon van die persoon opnieuw aan te tikken.
- De achtergrond vervaagt meteen, niet pas na een seconde. Verwijder elementen pas na de visuele overgang, zodat ze niet onbedoeld klikbaar blijven.
- De bovenbalk en de kaart verspringen niet horizontaal of verticaal bij het wisselen van modus.

### 3.5 Today-knop
- Klik op **Today** om de kalender te openen. Klik nogmaals op **Today** om hem te sluiten.
- De kalender sluit echt. Voorkom een state-conflict of een niet-symmetrische toggle die hem open laat staan.
- Het sluiten en openen hebben dezelfde kwaliteit en voorspelbaarheid.

## 4. Quote-veld

### 4.1 Inhoud en stijl
- Maak de quote iets groter, met meer ruimte rond de tekst.
- Gebruik het vastgestelde quote-lettertype (zie sectie 0). Bundel het lokaal; voeg geen externe download toe zonder dat dit is goedgekeurd.
- Geef het vlak afgeronde hoeken aan beide zijden. De linkerzijde eindigt niet rechthoekig.
- Verwijder de blauwe kleurstrook of balk bij het quote-vlak. Verwijder het blauwe streepje links volledig (de `border-left`, ook als die nog als rand of schaduw achterblijft). Zet de radius op alle vier de hoeken, bijvoorbeeld 12px, zodat de linkerkant ook rond is.

### 4.2 Animatie openen
Het vlak verschijnt als een klein ballonnetje dat in één vloeiende beweging opblaast en op zijn plek valt.

- Het vlak begint compact (kleinere schaal) en zet zich in een korte beweging uit naar volledige grootte.
- Een subtiele overshoot met lichte follow-through: het vlak beweegt heel even voorbij de eindpositie en veert terug. Geen overdreven bounce.
- De beweging is snappy en responsief, niet langzaam.
- De quote-tekst fade-in kort nadat het vlak begint te verschijnen, zodat de tekst niet vervormt.

### 4.3 Animatie sluiten
- De quote-tekst fade-out eerst.
- Daarna trekt het vlak zich snel en soepel terug naar de compacte vorm. Gebruik een ease-in.
- Het sluiten spoelt de openingsanimatie niet abrupt terug.

### 4.4 Technische regels
- Gebruik `transform` en `opacity` waar mogelijk. Animeer hoogte alleen als dat nodig is, zonder dat de inhoud springt.
- Respecteer `prefers-reduced-motion`. Bied dan een minder bewegende variant, of een directe weergave.
- Pas de ballonanimatie alleen toe als die stabiel werkt binnen de bestaande componentstructuur. Veroorzaakt hij layoutverschuiving, clipping, toegankelijkheidsproblemen of browser-renderingbugs, kies dan voor een eenvoudige fade met schaal- of hoogtetransitie.
- Het openen en sluiten zijn altijd betrouwbaar, ook bij snel herhaald klikken en lange quotes.

## 5. Meldingen en fades

- Meldingen onderin fade-in en fade-out langzamer en rustiger.
- Een afgeronde habit of taak fade niet vrijwel meteen weg. Geef voldoende zichtbare tijd om de afgeronde status te herkennen.
- De fade blijft consistent met de overige zachte overgangen in de app.
- Verwijder elementen pas na de visuele overgang. Een fade mag de klikbaarheid of toegankelijkheid niet onbedoeld veranderen.

## 6. Afgeronde habits en legenda

- Een afgeronde habit krijgt de accentkleur van de map waarin hij staat. De afvinkkleur is dus niet standaard blauw.
- Wanneer een habit naar een andere map gaat, komt de kleur mee met de nieuwe map.
- Algemene interface-elementen, actieve tabs en navigatie gebruiken de bestaande blauwgrijze accentkleur. Die staat los van de kleur van afgeronde habits.
- Pas de legenda aan. Vermeld niet meer dat afgeronde habits altijd blauw zijn.
- Legendatekst: **"Afgerond — in de accentkleur van de map."**
- Gebruik eventueel een neutraal vinkje of een klein voorbeeld met meerdere kleuren. Geen enkele mapkleur wordt als universeel voorgesteld.
- Zorg voor voldoende contrast en een herkenbare afgeronde status, ook bij lichte mapkleuren. Gebruik zo nodig een rand, een vinkje of een subtiele vormverandering naast de kleur.
- Alles wat de mapkleur gebruikt, moet meeveranderen met de transparantie-instelling. Die instelling werkt op al die elementen tegelijk.

## 7. Zoeken, filteren en scrollen

### 7.1 Zoekbalk en filter
- De achtergrond achter "Zoek habits" is niet zichtbaar.
- Het gekleurde vlak onder "Zoek habits" en "Ongesorteerd" verdwijnt.
- De tekst "Totaal X keer afgevinkt, over Y dagen." staat onder de zoekbalk, zonder uitleg over het percentage.
- De zoekbalk is alleen sticky als dat expliciet de bedoeling is. Controleer dit in Firefox op macOS. Daar blijft het veld "Search people" nu bovenaan hangen, ook als de gebruiker naar beneden scrolt. Dat moet stoppen.
- Controleer ook andere browsers op ongewenste sticky elementen, overflow en scrollcontainers.
- Het filtericoon in Dag gebruikt dezelfde selector als in Habits, dus met categorieën en mappen, en met hetzelfde uiterlijk.

### 7.2 Scrollgedrag
Het uitgangspunt: een interface mag openen zonder de gebruiker uit zijn huidige context te halen. Pas wanneer de gebruiker daadwerkelijk iets invoert of ermee werkt, verplaats je de weergave, en alleen als dat nodig is.

| Actie | Gedrag |
|---|---|
| Filtericoon openen | Scrollpositie behouden |
| Zoekveld openen | Niet direct naar boven scrollen |
| Beginnen met typen | Zoekveld rustig in beeld brengen |
| Instellingen openen | Geen onverwachte scrollsprong |
| Habit toevoegen of bewerken | Huidige positie behouden |
| Kalender openen | Geen onnodige scrollbeweging |
| Quote openen | Alleen het quote-element animeren, niet de hele pagina |
| Modal met toetsenbord | Modal aanpassen aan het viewport, zonder dat inhoud of knoppen verdwijnen |

- Bij het openen van het zoekveld blijft de scrollpositie behouden. Bij het typen mag de pagina alleen scrollen als het veld anders niet goed zichtbaar is.
- Op mobiel houdt het zoekveld rekening met de browserbalk en het virtuele toetsenbord. Het zoekveld verdwijnt nooit achter de browserinterface.
- Bij het toevoegen van een habit aan personen blijft de zoekbalk op dezelfde plek, ook nadat de gebruiker erop heeft getikt. Hij zit niet zo hoog dat hij onder de browserbalk komt op een telefoon.

### 7.3 Inspiratie
- In het scherm Inspiratie verschuiven de velden "Naam" en "Omschrijving" naar beneden zodra de zoekbalk verschijnt of wordt gebruikt. Los dit op.
- Onderzoek de oorzaak: dynamische hoogte, conditional rendering, margin of padding, flex- of grid-wijzigingen, focus- of toetsenbordeffecten, of een veranderende scrollcontainer.
- Houd de positie van "Naam" en "Omschrijving" stabiel. Reserveer zo nodig vooraf ruimte voor de zoekbalk, of plaats hem in een vaste overlay.
- Test ook het sluiten van de zoekbalk en verschillende schermbreedtes.

## 8. Mappen

- Nieuwe mappen verschijnen direct onder "Ongesorteerd", zodat de gebruiker niet naar beneden hoeft te scrollen.
- Behoud de bestaande sortering en drag-and-drop voor de overige mappen.
- De volgorde verandert niet onverwacht.

## 9. Instellingen en schermstabiliteit

- De knop "Reset app" blijft boven het toetsenbord staan.
- Maak de inhoud van het Instellingen-venster compacter, zodat ook "Alles wissen en opnieuw beginnen" boven het toetsenbord zichtbaar blijft.
- Verplaats het gedeelte "Categorieën" in Instellingen naar onder "Opruimen".
- Het scherm mag niet verspringen bij "Eigen personen exporteren" of bij andere knoppen in Instellingen.
- Controleer of focus, toetsenbordopening, modal- of dialoogafmetingen, scrollpositie of state-updates de layout onbedoeld opnieuw laten berekenen.
- Gebruik waar nodig een stabiele dialoghoogte, een interne scrollcontainer en veilige viewport-eenheden, zonder inhoud af te snijden.

## 10. Kleuren en tekst

- De kopjes van "Herstellen" onderaan Instellingen worden **zwart** in plaats van rood.
- De invulvelden zijn in de donkere modus in de hele app lichter, zodat je ziet dat er een invulveld is.
- Gebruik de hoge foto's voor telefoons wanneer het scherm hoog is.
- Controleer alle labels, tooltips en toegankelijkheidsnamen op de oude tekst, zodat de nieuwe labels overal gelijk zijn.

## 11. Overige visuele fixes

- De pulserende groene ring om het icoon komt iets dichter op het icoon en raakt de randen van de kaart niet.
- De uitfade van actief naar niet-actief gaat langzamer. De knop fade even langzaam in en uit als de achtergrond bij "vandaag actief".
- Bij het tikken op de uitklapknop verspringt de rest van de pagina niet. [ONDUIDELIJK: bedoel je de knop om een habitgroep uit te klappen? Beschrijf de knop precies.]
- Wanneer de gebruiker van tab wisselt, verspringt de inhoud niet omlaag. [ONDUIDELIJK: bedoel je de tabs Dag, Habits, Inspiratie en Maand?]
- [ONDUIDELIJK] "Als er ergens geen spatie staat tussen een woord en 'Alleen vandaag'": waar staat dit precies? Geef de plek op, dan kan het worden gecorrigeerd.
- De gekleurde achtergrondbalken onder Today, de quote-knop, de settings-knop en de knop Search habits worden verwijderd. Zorg dat de balk "Leef vandaag als" hiervan niet wordt meegenomen. Die balk blijft bestaan.

## 12. Firefox op macOS: verdwijnende streepjes

- De geanimeerde streepjes blijven in Firefox op macOS kort zichtbaar nadat ze zouden moeten verdwijnen.
- Los dit op, zodat de streepjes na de animatie volledig verdwijnen en geen restpixels, ghosting of vertraagde opacity overblijven.
- Controleer: `opacity` en `visibility`, transform en compositing, `animation-fill-mode`, achtergebleven pseudo-elementen of DOM-elementen, en hardware-acceleratie.
- Gebruik geen onnodige `will-change` of permanente transform-laag als die renderingproblemen veroorzaakt.
- Test in Firefox op macOS. Controleer Chromium en WebKit op regressies.

## 13. Testscenario's

1. Today openen en met een tweede klik sluiten. De kalender sluit echt.
2. Een habit afvinken. De kleur komt van de map.
3. Een habit naar een andere map verplaatsen. De afvinkkleur volgt de nieuwe map.
4. Het theatericoon van een persoon aantikken om te activeren. Controleer dat het icoon is ingekleurd, dat de rij met thumbnails verschijnt, en dat de persoonbalk op de Dag-tab verschijnt. Terugkeren met "Mezelf" op de Dag-tab, en controleer dat de balk met een fade verdwijnt.
5. De achtergrond vastzetten en items verslepen. De achtergrond blijft staan.
6. Het quote-veld openen en sluiten. Controleer de ballonanimatie en de fade van de tekst. Test ook snel herhaald klikken.
7. Een nieuwe map aanmaken. Hij verschijnt direct onder "Ongesorteerd".
8. Instellingen gebruiken zonder scroll- of layoutverspringing.
9. Een plusje gebruiken bij het toevoegen van een habit aan personen. Het beeld verspringt niet.
10. "Search people" bekijken en scrollen in Firefox op macOS. Het veld blijft niet hangen.
11. De streepjesanimatie laten verdwijnen in Firefox op macOS.
12. Controleer dat de gekleurde achtergrondbalken onder Today, quote, settings, Search habits en Ongesorteerd niet meer zichtbaar zijn, en dat de balk "Leef vandaag als" wel blijft.
13. Inspiratie: de velden "Naam" en "Omschrijving" blijven stil staan bij het openen van de zoekbalk.
14. Controleer op reduced motion en op toetsenbordbediening.

## 14. Werkwijze

- Voer de wijzigingen door in de bestaande code en behoud de huidige visuele stijl.
- Maak geen nieuwe schermen en herstructureer niets, tenzij dat technisch echt nodig is.
- Benoem na implementatie welke onderdelen zijn aangepast.
- Benoem welke tests daadwerkelijk zijn uitgevoerd.
- Claim geen browserfix als die niet in de betreffende browser is getest.
