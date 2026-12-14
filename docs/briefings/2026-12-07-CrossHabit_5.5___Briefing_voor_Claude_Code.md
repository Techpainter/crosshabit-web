# CrossHabit 5.5 – Briefing voor Claude Code

*Geïntegreerde opdracht: bouwt voort op 5.4. Geen rebuild, wel een flinke verbeterronde.*

## 0. Werkwijze (lees dit eerst)

1. **Onderzoek eerst, bouw daarna.** Lees componentstructuur, datamodellen, opslag (habits, personen, library, mappen, categorieën, instellingen), hoe de dagplanning wordt opgebouwd, hoe standaardpersonen/-habits zijn gedefinieerd, en hoe meldingen/tijden worden verwerkt. Geef een korte samenvatting + planvoorstel voordat je code wijzigt.
2. **Bouw voort op wat er is.** Behoud beige stijl, afgeronde kaarten, typografie en alle functionaliteit die hieronder niet genoemd wordt.
3. **Je mag afwijken als je iets aantoonbaar beters weet**, maar meld elke afwijking met reden in het eindrapport. Twijfel je over de bedoeling? Kies de veiligste variant voor gebruikersdata, noteer de aanname, ga door.
4. **Gebruikersdata gaat voor alles.** Niets mag verloren gaan: voortgang, planningen, categorieën, mappen, eigen habits/personen, voorkeuren.
5. **Werk in fasen** (zie §5), commit per fase, test per fase én in combinatie.
6. **Geen kleine "rommelwijzigingen"**: hergebruik bestaande componenten, geen dubbele logica, geen hardcoded limieten.
7. Laat Claude Code na iedere fase niet alleen testen, maar ook controleren of bestaande functionaliteit nog werkt.

Bijvoorbeeld:
- Fase 1: migratiecontrole met bestaande gebruikersdata.
- Fase 2: controle op dubbele habits en foutieve koppelingen.
- Fase 3: controle op opslaan, heropenen en meldingen.
- Fase 4: visuele controle van alle vier combinaties van weergave en lettertype.
- Fase 5: controle van zoeken, sorteren en scrollpositie.
- Fase 6: controle van kleurconsistentie en animaties.
- Fase 7: volledige regressietest van alle vijf talen, donkere en lichte modus, verschillende schermformaten en bestaande gebruikersdata.

## 1. Beslissingen en tegenstrijdigheden (leidend boven de losse oude tekst)

De oorspronkelijke briefing is in lagen gegroeid. Dit zijn de definitieve keuzes:

| Onderwerp | Definitieve beslissing |
| --- | --- |
| Tekst- en icoongrootte | **Eén** instelling "Weergave dagplanning": **Compact** (standaard) of **Groot**. De losse instellingen "Icoongrootte" en "Tekstgrootte dagplanning" verdwijnen volledig uit UI én code. |
| Klik- en indrukanimaties | Geen standaard klikfeedback, indruk-, scale- of ripple-animaties in de hele app. Bewuste functionele animaties blijven toegestaan, waaronder de handgetekende cirkelanimatie (§3.8) en vloeiende menu- en lay-outovergangen (§3.9). |
| Cirkelanimatie | Vervangt de eerdere "tab wordt kort groter". Toevoegen aan de dagplanning vanuit de Habits-library → cirkel om **Dag**. Toevoegen aan de Habits-library vanuit een persoon → cirkel om de tab **Habits**. Het omcirkelde woord wordt tegelijk iets groter (§3.8). |
| Library ↔ persoon | Twee losse richtingen (zie §2): persoon → library, en library → persoon. Beide gebruiken ID's, nooit namen. |
| Onafhankelijkheid | Een link via ID dient alleen om te **herkennen**, nooit om te **synchroniseren**. |
| Toevoegen vanuit Personen | Voegt alleen toe aan de **Habits-library**, nooit automatisch aan de **dagplanning**. |
| Habitfont in Dag | **Handgeschreven** is de standaardkeuze (ook voor nieuwe installaties). **Boekstijl – Noto Serif** is de alternatieve keuze. Bestaande voorkeuren niet overschrijven. |
| Wat eerst Turquoise was mag nu #7895AC zijn, ook in knoppen die turquoise waren.|

| Onderdeel | Definitieve kleur |
|---|---|
| Geselecteerde tabbladen | Hindeloopen blauw `#7895AC` |
| Vinkjes bij habits in Dag | Hindeloopen blauw `#7895AC` |
| Nieuwe tijdstippen in Dag | Hindeloopen blauw `#7895AC` |
| Algemene turquoise knoppen | Hindeloopen blauw `#7895AC` |
| Plusjes bij personen (library) | Groen |
| Vinkjes bij personen (library) | Groen |
| Vinkjes in dropdownmenu's | Groen |
| Plusje in icon picker | Groen |
| Algemene toevoegknoppen | Donker beige |
| Algemene toevoegknoppen in donkere modus | Wit |
| Handgetekende cirkelanimaties | Groen |

**Prioriteitsregel:** deze kleurentabel is leidend. Een expliciete kleurtoewijzing in deze tabel gaat altijd vóór de algemene opdracht om turquoise te vervangen door Hindeloopen blauw. Niet alle plusjes worden dus blauw: de specifiek toegewezen groene en beige elementen behouden hun eigen kleur.

## 2. Kernprincipes datamodel (belangrijkste onderdeel)

**Drie soorten records, elk met eigen opslag en eigen instellingen:**

- **Library-habit** (tab Habits): eigen `id` (permanent uniek, nooit hergebruikt, nooit gewijzigd bij bewerken van naam, categorie, dagen, tijden, doel of icoon).
- **Persoon-habit** (tab Inspiratie): eigen `id`, plus optioneel `libraryHabitId` (de koppeling) en voor standaardhabits een `defaultId`.
- **Dagplanning-item**: afgeleid van de library-habit, maar los opgeslagen.

**Regels**

1. **Herkenning = ID, niet naam.** Twee habits met dezelfde naam zijn twee habits. Een naamwijziging maakt geen nieuwe habit.
2. **Persoon → library** (library-icoon met plusje):
   - `libraryHabitId` verwijst naar een bestaande library-habit → niets wijzigen, vinkje tonen.
   - Anders → nieuwe library-habit (nieuw ID) als **snapshot** van de persoon-habit; sla het nieuwe ID op in `libraryHabitId`.
   - Een bestaande library-habit wordt **nooit** overschreven, ook niet gedeeltelijk.
3. **Library → persoon** (knop "Habit toevoegen" bij een persoon): zoekresultaten tonen library-habits; is een habit via ID al bij die persoon aanwezig, toon dan de statusindicator in plaats van een toevoegactie. Niet dubbel toevoegen. Wijzigingen in de library werken nooit door naar de persoon. De statusindicator verschijnt wanneer het libraryHabitId van het persoon-habit overeenkomt met het ID van een bestaande library-habit. Gebruik hiervoor uitsluitend ID's; vergelijk nooit namen, inhoud of instellingen.
4. **Statusberekening**: het vinkje verschijnt alleen als de library-habit waar `libraryHabitId` naar wijst *nu bestaat*. Verwijderd uit library → de koppeling is dan verlopen → plusje komt terug en is weer klikbaar. Opnieuw toevoegen = nieuwe library-habit met nieuw ID op basis van de huidige persoon-gegevens; oude verwijderde instellingen komen niet terug.
5. **Verschillen zijn normaal.** Andere dagen, tijden, meldingen, omschrijving, icoon, categorie of map tussen beide versies verandert de status niet. Geen derde/waarschuwingsicoon.
6. **Known bug om te fixen**: habits die al in bestaande mappen zitten tonen na toevoegen bij een persoon nog steeds het plusje, ook als dagen/tijden gewijzigd zijn. Oorzaak waarschijnlijk matching op inhoud of naam. Los dit op via de ID-koppeling.
7. **Migratie (habits van vóór 5.4):** probeer een betrouwbare koppeling te leggen (bijv. via `defaultId`, of via exacte match op bron + naam wanneer die uniek is). Is de match niet eenduidig: **niet koppelen** en geen dubbele items maken. Liever een plusje te veel dan een verkeerde koppeling of verloren data.
8. Plusiconen die gebruikt worden voor het toevoegen van personen en voor het toevoegen van habits moeten een beetje donker beige zijn in licht modus en wit in donkere modus, zonder gekleurde cirkel erachter. De icon picker mag een groen gekleurd plusicoon hebben.

**Technische suggestie:** schrijf een kleine, geïsoleerde module (`habitLinks` o.i.d.) met de functies:

- `getLibraryStatus(personHabit)`
- `addToLibrary(personHabit)`
- `addToPerson(libraryHabit, person)`

Alle UI-componenten roepen uitsluitend deze functies aan. Zo blijft de koppelingslogica op één plek en wordt dubbele of afwijkende logica voorkomen.

9. **Centrale logica:** alle UI-componenten gebruiken uitsluitend de centrale `habitLinks`-module voor het toevoegen en controleren van koppelingen.

10. **Koppeling bij library → persoon:** wanneer een library-habit aan een persoon wordt toegevoegd, moet het nieuwe persoon-habit-record het ID van de oorspronkelijke library-habit opslaan in `libraryHabitId`. Zo kan het systeem later herkennen van welke library-habit dit persoon-habit afkomstig is.

11. **Eigen identiteit:** een dagplanning-item houdt een eigen identiteit en eigen opgeslagen gegevens.
Een bestaand dagplanning-item behoudt zijn eigen opgeslagen gegevens, instellingen en voortgang, ook wanneer de oorspronkelijke library-habit wordt gewijzigd of verwijderd. Alleen een bewuste gebruikersactie mag deze gegevens wijzigen of verwijderen.

12. **Geen onbedoelde synchronisatie:** wijzigingen in de library mogen nooit ongemerkt bestaande dagplanning- of voortgangsgegevens overschrijven.

13. **Gegevensbescherming:** bij verwijderen, opnieuw toevoegen of migreren moeten bestaande gegevens behouden blijven, tenzij de gebruiker zelf expliciet iets verwijdert.
## 3. Werkpakketten

### 3.1 Standaardinhoud en Herstel standaardinhoud

- Standaardpersonen/-habits worden als **onveranderlijke seed-definitie** in code bewaard (met stabiele `defaultId`'s), niet als kopie die verloren kan gaan. Gebruikerswijzigingen en verwijderingen zitten in een aparte laag (overrides + "verwijderd"-markeringen).
- Knop **Herstel standaardinhoud** helemaal onderaan Instellingen, rustige secundaire stijl, met bevestigingsvenster dat uitlegt: standaard personen/habits worden teruggezet; eigen inhoud en voortgang blijven.
- Herstelt naam, omschrijving, **icoon** en overige gegevens, plus verwijderde standaarditems.
- Verwijdert of reset **niets** anders: eigen items, voortgang, planningen, categorieën, mappen, andere instellingen.
- Een herstelde standaardhabit krijgt hetzelfde `defaultId` terug, zodat bestaande koppelingen blijven kloppen.

### 3.2 Iconen op habits

- **Icon picker** in Habit bewerken/aanmaken: alleen een klein icoon in een klikbaar rondje, direct links naast het naamveld (geen label of extra tekst). Een tik opent **hetzelfde emoji-venster** dat al bestaat voor het wijzigen van het icoon van een persoon. Het gekozen icoon is zichtbaar in het rondje; er is een duidelijke optie **"Geen icoon"**.
- Het icoon is onderdeel van de opgeslagen habitdata (per habit).
- **Alle standaardhabits bij alle standaardpersonen krijgen een inhoudelijk passend, verschillend icoon** in de seed-data (dus niet alleen visueel bij het renderen). Controleer ze één voor één; geen algemeen standaardicoon. Geef in het rapport een lijst habit → icoon zodat ik dat kan beoordelen.
- Zelf aangemaakte habits starten zonder icoon.
- Bij geen icoon: in Dag niets tonen en **geen lege ruimte reserveren**.

### 3.3 Weergave dagplanning (Compact / Groot)

- Instellingen > Weergave: "Weergave dagplanning" met alleen **Compact** (standaard voor nieuwe gebruikers) en **Groot**. Maak duidelijk dat dit alleen de tab Dag raakt.
- Eén set schaaltokens bepaalt tegelijk: tekstgrootte, icoongrootte, rijhoogte/padding, tijden en omschrijvingen, en **ook de hoogte van het balkje/de rij zelf** (in Compact kleiner dan in Groot).
- **Compact** = meer habits op het scherm, nog prettig leesbaar. **Groot** = bescheiden, comfortabele vergroting, niet extreem; verticale ruimte alleen vergroten voor zover nodig. Beoordeel het resultaat echt visueel.
- Dit geldt voor habits én to-do's, **inclusief de sectie zonder tijdstip (unscheduled)**. Bug uit 5.4: kleine icoongrootte + grote tekst liet unscheduled-iconen groot. Door de samenvoeging mag dit niet meer kunnen; controleer dat alle Dag-onderdelen dezelfde tokens gebruiken.
- Teksten mogen niet afgekapt worden en kaarten niet breken; meerregelige namen blijven netjes uitgelijnd.
- **Migratie van oude voorkeuren:** oude tekstgrootte "groot" → Groot, anders → Compact. De oude icoongrootte-waarde wordt genegeerd en verwijderd. Nieuwe gebruikers: Compact.
- Andere tabbladen blijven onaangetast.
- De weergave dagplanning moet niet onnodig veel ruimte innemen.

### 3.4 Habitrij in Dag en Habits (layout)

- Icoon links van de naam: alleen het icoon, geen cirkel/rand/achtergrond, consistente korte afstand.
- **Naam + icoon verticaal gecentreerd** in het habitblokje en daarmee op één lijn met de vinkknop.
- **Klein, niet-klikbaar icoontje onderin de habit** in de habitbalk in de tab Habits (linksonderin, naast tijd en datum), zodat je snel ziet wat voor habit het is. In Dag blijft alleen het icoon naast de naam. *Aanname:* het icoontje is puur visueel, klein en rustig van kleur, en neemt geen ruimte in als er geen icoon is gekozen.

### 3.5 Lettertype in Dag

- Instellingen > Weergave: **Handgeschreven** (standaard bij nieuwe installaties; het huidige handgeschreven lettertype dat al in de app zit) en **Boekstijl – Noto Serif** (klassieke, rustige boekuitstraling) als alternatief.
- Toon bij beide opties een **live voorbeeld** met hetzelfde woord (via i18n: *Wandelen* in het Nederlands, *Walking* in het Engels, enz.) op dezelfde tekstgrootte, met subtiele #7895AC kleurige markering bij de geselecteerde optie.
- Het moet niet onnodig veel ruimte innemen in de instellingen.
- Alleen toepassen op habit- en to-do-**namen** in Dag. Tijden, iconen, menu's en rest houden hun lettertype.
- Noto Serif lokaal meeleveren (geen downloads) en glyph-dekking controleren voor NL/EN/DE/FR/ES (accenten, ß, ñ, ¿ ¡). Werkt met Compact én Groot, wijziging direct zichtbaar zonder herstart, voorkeur opgeslagen. **Bestaande voorkeur niet overschrijven** bij update; wie het handgeschreven lettertype al had, behoudt dat.
-Stel Handgeschreven alleen als standaard in voor nieuwe installaties. Bij bestaande installaties moet een eerder opgeslagen fontvoorkeur behouden blijven. Als er geen expliciete voorkeur bestaat, behoud dan het huidige zichtbare gedrag en gebruik niet automatisch een nieuwe standaard die de bestaande weergave verandert.

### 3.5b Introductietekst in Dag

"Tik op een kop om de groep in te klappen" wordt alleen getoond tijdens de eerste 5 app-openingen (de teller wordt opgeslagen) en verdwijnt daarna automatisch en blijvend (**niet** gekoppeld aan afvinken). Status opslaan; niet opnieuw tonen. Bestaande gebruikers: meteen verbergen.

### 3.6 Knoppen, plusjes en het library-icoon

- Knop "Nieuwe habits" → **"Habits toevoegen"** (plusicoon behouden, grootte/vorm toetsen aan de rest van de app).
- Plus altijd aan de rechterkant van een toevoegactie. Grote tekstknop voor de hoofdactie; ronde donker beige plusknop voor kleine acties naast zoekbalk/sectie. Onderscheid de drie acties: nieuwe habit aanmaken / persoon of inspiratie toevoegen / bestaande habit aan dagplanning toevoegen. Uitlijning van zoekvelden, filters en toevoegknoppen gelijk trekken over tabs, maar niet forceren op exact dezelfde afmetingen.
- **Library-icoon (boekenstapeltje) bij personen:** behoud het bestaande icoon, maar het kleine plusje en het vinkje in de kleur groen, positie en afmetingen; alleen het kleine teken wisselt.
  - Plusje (groen): volledig klikbaar, voegt toe aan library. Toon kort *"Habit toegevoegd aan je Habits-bibliotheek."* Toon de handgetekende groene cirkel (§3.8) om de tab Habits.
  - Vinkje (zelfde groen, rustiger weergegeven): **puur statusindicator**; geen click-handler, geen hover/ripple/animatie, geen melding, niet focusbaar als knop (voor toegankelijkheid een label "Al in je Habits-bibliotheek").
  - Plus en vinkje op dezelfde plek en **een tikje groter dan nu**; het icoon mag niet verspringen bij statuswissel.
- Bestaat de habit al, dan geen foutmelding (zoals "Breien was already in habits") en geen dubbel item.

### 3.7 Tab Maand

- **Filtericoon** links binnen het zoekveld (onderdeel van het veld, zoektekst houdt ruimte).
- **Sorteeroptie toevoegen**, net als in de andere tabs, inclusief *handmatig*.
- **Bug:** bij handmatige sortering werkt slepen via lang indrukken niet. Repareer (long-press + drag, scrollconflict, haptic indien al elders gebruikt).
- Bij zoeken in Maand blijven de kalenders **ingeklapt**.
- Kalenderdagen: **geen** klikanimatie; direct statuswissel.
- Actieve dag zonder afgevinkte habit: iets donkerder beige. Afgevinkte dagen behouden hun huidige weergave; andere dagen blijven zoals ze zijn.

### 3.8 Animaties

**Overal verwijderen:** indruk-/scale-/ripple-animaties op knoppen, dagen aanvinken en kalenders. Zoek dit centraal (gedeelde button-component, globale stijlen, ripple-configuratie) i.p.v. per scherm. Dit geldt alleen voor indruk-feedback: menu's, uitklappen en layoutwijzigingen horen juist vloeiend over te gaan (zie §3.9).

**Handgetekende cirkel om "Dag" in de tabbalk**

| Onderdeel | Eis |
| --- | --- |
| Vorm | licht onregelmatige, elegante ovaal om het woord (SVG-pad met stroke-dashoffset) |
| Kleur / lijn | dezelfde groene kleur als plus button in habits; ca. 2 px; geen vulling |
| Tekenen | 400–450 ms, één vloeiende penstreek |
| Zichtbaar | ca. 300 ms |
| Vervagen | 200–250 ms (totaal ca. 1 s) |
| Woord "Dag"/"Day" | tegelijk iets groter, daarna terug |
| Trigger | **alleen** als een habit écht aan de dagplanning wordt toegevoegd vanuit de Habits-library (cirkel om Dag), en bij toevoegen aan de Habits-library vanuit een persoon (cirkel om Habits); **niet** bij gewone navigatie |
| Responsief | past om de tekst bij elke schermbreedte en elke taal (Dag/Day/Tag/Jour/Día): meet de tekstbreedte, geen vaste pixels |
| Verminderde beweging | respecteer Android "animaties verwijderen": dan geen tekenanimatie, hooguit een korte statische fade |
| Snel achter elkaar | nieuwe trigger herstart of negeert netjes; geen opstapeling |

*Twee triggers, twee doelen:* toevoegen aan de dagplanning vanuit de Habits-library → cirkel om het woord **Dag** in de tabbalk. Toevoegen aan de Habits-library vanuit een persoon (tik op het library-plusicoon in Inspiratie) → cirkel om de tab **Habits**. Beide gebruiken dezelfde timing, kleur en regels hierboven; het omcirkelde woord wordt tegelijk iets groter en keert daarna terug.

### 3.9 Habit bewerken

- Titel "Edit habit"/"Habit bewerken" **verwijderen** (alle talen) voor meer ruimte.
- **Geen tijdstip-limiet** meer (nu 5). Geen hardcoded maximum in UI of opslag. Tijden blijven bewerkbaar, verwijderbaar en correct opgeslagen; layout past mee. Let op prestaties en overzicht bij veel tijden. Meldingen/herinneringen moeten blijven werken; houd rekening met Android-limieten op het aantal geplande alarmen (plan bijvoorbeeld een rollend venster in plaats van alles vooruit).
- Optie "Zonder tijdstip, geen melding" uit de weergave halen (gedrag blijft: geen tijd = geen melding).
- **Categorie- en mapknoppen** iets kleiner en altijd zichtbaar, niet onder de opslagknop. Aanbevolen aanpak: scrollbaar contentgebied + vaste voettekst met Opslaan, zodat niets eronder kan verdwijnen. Bij zeer veel tijden mag de inhoud logisch scrollen.
- **Menu's (categorie/map)** moeten vloeiend openen en sluiten zonder dat het scherm springt of menu's worden afgekapt. Geen enkele wijziging mag plotseling in één frame (±1 ms) gebeuren: ook het kiezen van een categorie of map, inclusief "Ongesorteerd", verloopt soepel. Hoogte, positie, opacity en de getoonde selectie in het veld wisselen via korte, natuurlijke overgangen (ca. 150–250 ms, ease-out), zonder dat omliggende onderdelen plotseling verschuiven. Bij verminderde beweging volstaat een zeer korte fade. Los de oorzaak op (gemeten ruimte, ankerpositie, layout-shifts door conditionele hoogte), niet alleen met een animatie.
- **Kleurkiezer bij mappen**: links van het mapnaamveld, in dezelfde rij, naam houdt voldoende ruimte, zelfde hoogte en uitlijning als andere velden.
- **Bij een persoon-habit** in Habit bewerken: de mapkiezer staat standaard op de map van dezelfde (gekoppelde) habit in Habits. Dit is alleen een **voorselectie**, geen synchronisatie.

### 3.10 Inspiratie

- **Sorteren op achternaam** (hoofdletter- en accentongevoelig, locale-bewust). De zichtbare naam wijzigt nooit. Aanpak: afgeleide `sortKey` (niet opslaan in de weergavenaam); standaardpersonen krijgen desnoods een expliciete `sortKey`; voor zelf aangemaakte namen een heuristiek die tussenvoegsels (van, van der, de, von, da, di, del, de la…), achtervoegsels (Jr., III) en enkele namen (Plato, Cleopatra) correct afhandelt. Standaard: tussenvoegsels tellen niet mee ("Gogh, Vincent van" onder G); leg de keuze vast.
- **Schermverspringing:** zoeken naar een persoon → persoon openen → habit aan library toevoegen laat de lijst springen. Zoek de structurele oorzaak (waarschijnlijk her-mounten of her-initialiseren van de lijst door state-wijziging, instabiele `key`s, herberekende filter/sort, of herstel van scrollpositie). Gewenst: scrollpositie, zoekopdracht, geselecteerde persoon en open sectie blijven exact behouden; alleen het icoon wisselt.
- Toevoegen vanuit Personen komt **niet** automatisch in de dagplanning.

### 3.11 Meertaligheid (i18n)

- Talen: Engels, Nederlands, Duits, Frans, Spaans. Standaard volgt de Android-taal; handmatige keuze in Instellingen heeft voorrang en wordt opgeslagen. Terugval: Engels.
- Alle zichtbare tekst naar centrale vertaalbestanden, inclusief meldingen, foutmeldingen, bevestigingsvensters, introductieteksten, dynamische teksten (habitnaam, aantallen) en **meervoudsvormen**. Lokale datum-, tijd- en getalnotatie.
- Geen automatische vertaling; vaste, gecontroleerde vertalingen. Eén vaste term per begrip.
- Een taal pas tonen als officieel ondersteund als hij **volledig** is.
- Ontwerp zodat een zesde taal later alleen een extra bestand is.
- *Aanbevolen aanpak:* doe de i18n-structuur **eerst** (fase 1), dan komen alle nieuwe teksten van deze briefing meteen in de vijf talen terecht en hoef je niet achteraf te ontdubbelen. Schrijf een controle (script of test) die ontbrekende sleutels per taal detecteert, en test met de langste talen (DE/FR) op kleine schermen.
- Standaardpersonen en -habits (namen, omschrijvingen) horen ook in de vertaling; zorg dat dit niet botst met `defaultId` en sortering.
- Maak een dropdownmenu in instellingen voor de taalkeuze op dezelfde manier als de sorterings selectie, de vinkjes in alle dropdown menu's moeten groen blijven.

## 4. Opslag en migratie (5.4 → 5.5)

Niet-limitatief; bepaal de exacte invulling na je onderzoek:

- Habit: `icon` (optioneel), permanent `id`, `libraryHabitId` (persoon-habit), `defaultId` (seed).
- Instellingen: `dayView: compact | large` (vervangt tekst- en icoongrootte), `dayFont: serif | handwritten`, `language`, `introDismissed`/gebruiksteller.
- Standaardlaag: seed + overrides + verwijderd-lijst.
- Migraties moeten **idempotent** zijn, achterwaarts veilig (bij fout niets verliezen) en getest met een gevulde 5.4-dataset (met eigen habits, gewijzigde standaardhabits, verwijderde standaarditems, habits in mappen, gelijknamige habits).

## 5. Uitvoeringsvolgorde

1. **Fundament:** onderzoek, i18n-structuur, datamodel/ID's/migraties, seed-laag.
2. **Data-logica:** library↔persoon koppeling en statuslogica, Herstel standaardinhoud, standaardiconen.
3. **Habit bewerken:** icon picker, onbeperkte tijden, layout/menu's/knoppen, mapkleurkiezer.
4. **Dag:** Weergave Compact/Groot, rijlayout, lettertype, introtekst, klein icoon.
5. **Maand en Inspiratie:** zoeken/filter/sorteren/drag, kalender, achternaam-sortering, scrollbug.
6. **Polish:** animaties verwijderen, cirkelanimatie, knop- en plusconsistentie.
7. **Eindtest** in alle vijf talen en op verschillende schermformaten.


## 6. Kleurwijziging – Hindeloopen blauw

- Gebruik `--accent-color: #7895AC` als centrale accentkleur voor Hindeloopen blauw.
- Gebruik afzonderlijke centrale kleurvariabelen voor Hindeloopen blauw, groen en de algemene toevoegknoppen.
- Groen wordt uitsluitend gebruikt voor de expliciet groen toegewezen elementen uit de kleurentabel en de cirkelanimatie.
- Algemene toevoegknoppen zijn donker beige in lichte modus en wit in donkere modus.
- Overschrijf nooit expliciet toegewezen kleuren uit de kleurentabel in §1.
- Controleer de kleurconsistentie in zowel lichte als donkere modus.
- Zoek naar hardcoded turquoise waarden in stylesheets, componenten, SVG's en eventuele themabestanden.
- Vervang de oude turquoise accenten waar van toepassing door Hindeloopen blauw, zonder de bestaande vormgeving, afmetingen of functionaliteit te veranderen.

Het resultaat moet visueel hetzelfde blijven als de bestaande app, met als belangrijkste verschil dat de turquoise accenten zijn vervangen door Hindeloopen blauw.


## 7. Testscenario's (minimaal)

**Library ↔ persoon**

1. Maak een library-habit, voeg die aan een persoon toe, wijzig dagen/tijden bij de persoon. Bestaande library-habit blijft onaangeroerd.
2. Voeg vanuit de persoon toe aan library, een habit die al bestaat: geen dubbel, geen foutmelding, vinkje getoond.
3. Pas daarna de library-habit aan (naam, categorie, dagen, tijden, doel, icoon): persoon-versie ongewijzigd, vinkje blijft.
4. Verwijder de library-habit: persoon-habit blijft, plusje terug en klikbaar. Opnieuw toevoegen maakt nieuw ID op basis van huidige persoon-data.
5. Vinkje moet groen gekleurd zijn, net als het plusje: niet klikbaar, geen hover/klik/ripple/melding.
6. **Twee verschillende habits met dezelfde naam** worden niet als dezelfde behandeld.
7. Habit in een bestaande map, opnieuw toegevoegd bij een persoon met gewijzigde dagen/tijden: vinkje, geen plusje.
8. Status klopt na herstart van de app. Toevoegen vanuit Personen verschijnt **niet** in Dag.
9. Migratie van een 5.4-dataset: niets verloren, geen valse koppelingen.

**Herstel en iconen**

10. Pas een standaardpersoon aan, verwijder een standaardhabit, maak eigen persoon/habit, herstel: standaard terug (incl. iconen), eigen data en voortgang intact.
11. Nieuwe installatie: alle standaardhabits hebben verschillende, passende iconen. Icoon wijzigen/verwijderen werkt; in Dag geen leeg gat bij geen icoon.

**Dag**

12. Compact en Groot, elk met Noto Serif en Handgeschreven (4 combinaties), ook unscheduled-sectie en to-do's: verhoudingen kloppen, niets afgekapt, Compact toont merkbaar meer, Groot niet overdreven, balkje schaalt mee.
13. Naam+icoon verticaal in lijn met vinkknop; meerregelige namen netjes; in de tab Habits staat linksonderin naast tijd en datum een klein, niet-klikbaar icoontje. Vinkje moet #7895AC gekleurd zijn in de 'Dag' habits, net als een nieuw ingestelde tijd.
14. Andere tabs onaangetast door deze instelling. Introtekst verdwijnt blijvend.

**Bewerken, Maand, Inspiratie**

15. Meer dan 5 tijden toevoegen/bewerken/verwijderen , alles blijft bewaard, meldingen werken.
16. Categorie-/mapknoppen blijven zichtbaar; menu's openen/sluiten en selectiewissels (ook Ongesorteerd) verlopen soepel, zonder abrupte of 1-frame-sprongen.
17. Maand: filter in zoekveld, sorteren incl. handmatig slepen, zoeken laat kalenders ingeklapt, donkerdere actieve dag, geen klikanimatie.
18. Inspiratie: zoeken → persoon openen → toevoegen aan library: scroll/zoekterm/selectie/open sectie blijven. Sortering op achternaam (incl. tussenvoegsels, enkele namen).
19. Cirkelanimatie: om Dag bij toevoegen aan de dagplanning, om Habits bij toevoegen aan de library vanuit een persoon; geen bij navigatie; werkt met verminderde beweging; past bij elke taal en schermbreedte; snel opeenvolgend toevoegen blijft rustig.

**Talen**

20. Alle vijf talen: elk scherm, instellingen, bevestigingen, meldingen, dynamische teksten/meervouden. Geen NL/EN-restanten. Taal blijft bewaard na herstart; automatische detectie en handmatige voorrang getest. DE/FR zonder afkappen.
21. Controleer kleuren in donkere modus.


## 8. Oplevering

Geef na afloop:

1. Overzicht van geïmplementeerde wijzigingen.
2. Wijzigingen in datamodel/opslag (incl. migraties).
3. Uitgevoerde tests en resultaten.
4. Wat nog niet (volledig) klaar is.
5. Aandachtspunten voor bestaande gebruikersdata.
6. Lijst van afwijkingen van deze briefing met motivatie, en je gemaakte aannames.
7. Tabel habit → icoon voor alle standaardhabits.

## 9. Open vragen en aannames

- **A. Introtekst:** vastgesteld op de eerste 5 app-openingen; telling en status opslaan.
- **B. Icon picker:** de laatste opmerking sprak van "naast de naam 'habit bewerken'". Aanname: het rondje staat links naast het **naamveld** van de habit, omdat de titel "Habit bewerken" verdwijnt. Meld het als je een andere plek logischer vindt.
- **C. Achternaam-conventie:** tussenvoegsels negeren in sortering (aanname); leg het in code vast.
- **D. Standaardfont-voorbeeld:** het voorbeeldwoord is gelokaliseerd (*Wandelen*/*Walking*/…), in beide opties identiek.
- **E. Overal:** bij onduidelijkheid de variant kiezen die gebruikersdata het best beschermt, en dat noteren.
