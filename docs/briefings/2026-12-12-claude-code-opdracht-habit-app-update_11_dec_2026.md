# Opdracht: Habit-app update (webapp eerst, Android na goedkeuring)

## Werkwijze

1. **Verken eerst de codebase** (structuur, state/data-model, componenten voor Dag, Habits, Habit bewerken, Maand, Instellingen, toasts/meldingen). Verzin geen aannames over bestandsnamen.
2. **Implementeer alles in de webapp** volgens de lijst hieronder.
3. **Test** in Chrome én Firefox (zie checklist onderaan).
4. **Stop daarna en geef een korte samenvatting**: wat is aangepast, welke aannames je hebt gemaakt, wat open staat. **Wacht op mijn goedkeuring.**
5. **Pas na goedkeuring**: breng dezelfde wijzigingen over naar de Android-app (zie sectie "Fase 2").

> Waar iets dubbelzinnig is: kies de meest logische interpretatie, noteer die in je samenvatting en ga door. Vraag alleen iets vooraf bij het verwijderen van bestaande gebruikersdata (zie G1).

---

## Fase 1: Webapp

### A. Functionele bugs

| # | Probleem | Gewenst gedrag |
|---|----------|----------------|
| B1 | Weekdagen aanpassen in **Habit bewerken** wordt niet doorgevoerd in het habit-overzicht in **Habits**. | Eén bron van waarheid voor dagen/tijden. Overzicht toont direct de nieuwe waarden na opslaan. |
| B2 | Dagen en tijden onderin de habit-kaart in **Habits** kloppen niet na aanpassen. | Zelfde oorzaak als B1 waarschijnlijk: lost samen op. Kaart toont altijd de actuele dagen en tijden. |
| B3 | Habit verschijnt niet bij **Morgen** als je bij Habit bewerken een dag invult. | Habit verschijnt op elke geplande dag, inclusief morgen, op de juiste tijd. |
| B4 | In **Maand** is de toekomstplanning niet zichtbaar bij **Komend**. | Komend toont toekomstige habits/taken op basis van hun schema. |
| B5 | In- en uitklappen werkt pas na een tweede klik, ook als sommige habits of kalenders gesloten zijn. | Eén klik = direct in- of uitklappen, ongeacht de huidige staat van andere items. Controleer of de toggle-state per item los staat van een globale state. |
| B6 | Het rechterpijltje naast Vandaag / Morgen enz. beweegt mee bij klikken. | Pijltje blijft op vaste positie, ongeacht het label of de klik. |
| B7 | **Firefox**: bij navigeren van Vandaag naar Habits verspringt de pagina naar links. | Geen horizontale verspringing. Waarschijnlijk scrollbar-verschil: gebruik `scrollbar-gutter: stable` of consistente overflow op de root. |
| B8 | Nieuwe taak toevoegen, daarna tijd en dag kiezen (bv. Morgen): daarna is er geen optie om op te slaan. | Opslaan-knop blijft zichtbaar en werkt na het kiezen van tijd en dag. |
| B9 | Een gedane taak terugzetten naar gepland/ongepland laat de hele app verspringen. | Geen layout shift of scroll-sprong. Behoud scrollpositie en reserveer ruimte waar nodig. |
| B10 | Wijzig invulveld 'Habits zoeken naar 'Zoek habits' en zowel 'maand' als 'habits' tab.
| B11 | Wijzig Categorie iconen bij instellingen naar het zaadplantje als standaard icoon, als je erop klikt kun je iets anders kiezen. 
| B12 | Wijzig de categorie filter naast de zoekbalk voor habits en in de maand tab
| B13 | Zoekbalk voor habits zakt weer naar beneden als je iets zoekt.

### B. Gedrag

**G1. Todo's rollen door, geen archief meer**
- Todo's die op vandaag niet zijn afgevinkt, verschijnen automatisch op de volgende dag. De gebruiker verwijdert ze zelf.
- Verwijder het todo-archief volledig (UI, logica, navigatie).
- **Vraag eerst bevestiging** voordat je bestaande archiefdata verwijdert. Stel een migratie voor (bijv. onafgevinkte archief-items terugzetten als actieve todo's) en voer die pas uit na akkoord.

### C. UI

| # | Wijziging |
|---|-----------|
| U1 | **Habit-kaart in Habits**: het icoon staat links, naast de dagen en het tijdstip, onderin de balk. Doel: compactere balk. |
| U2 | Het **vinkje naast de omschrijving** is groen wanneer er tekst in het veld staat. |
| U3 | Het woord "Instellingen" verdwijnt uit de pagina **Instellingen** (de dubbele kop/titel). De navigatie-label mag blijven, tenzij het hetzelfde element is. Meld je interpretatie. |
| U4 | Het onderdeel **Dag** is één kaart. Geen visuele scheiding (lijn, achtergrond, extra lettertype-stijl) tussen de kaart en de kop "Dagplanning": de kop hoort in dezelfde kaart. |
| U5 | De donkerbeige **pil achter Vandaag** heeft een vaste minimumbreedte waar "Vandaag", "Morgen" én een datum als "zo 13 dec" in passen. De pil verandert dus niet van grootte bij wisselen. |
| U6 | De **categorie-chip met progressbar** staat opgelijnd met het filtericoon (zelfde hoogte en verticale uitlijning). |
| U7 | De border rond de knop van de dag van vandaag is zowel groen als zwart, zorg dat het een dikke groene border is met maar een kleur i.p.v. 2.
| U8 | De 'alles uit' button boven de weekdagen in habit bewerken zit te dicht op de zondag button, een klein beetje hoger graag.
| U9 | Op alle plekken waar cancel en confirm staat in hindeloopen blauwe tekst moet 'cancel' links staan en 'confirm' rechts. Bij habit bewerken moet cancel en confirm rechts opgelijnd zijn in het edit habit window.
| U10 | Wanneer iemand op de zoekbalk in een van de tabs tikt en naar beneden scrollt blijft de zoekbalk boven in het scherm staan. Zodra de user zelf naar beneden scrolt moet het zoekbalk niet meer boven blijven.
| U11 |De mogelijkheid tekst met spraak in te voeren moet weer toegevoegd worden aan 'Name' en 'Description' in New role model.
| U12 | Het toevoegen van personen, moet er op dezelfde manier uitzien zoals habits geanimeerd worden.
| U13 | Switchen van Day tab naar Habits tab moet de web app niet laten verspringen naar links of rechts.
| U14 | Het in en uitklappen van balkjes met de in en uitklapknop mag vloeiender, niet te abrupt.
| U15 | De tussenfade tussen twee quotes mag nog iets langzamer, zodat het echt een stukje bezinning wordt.


### D. Briefing: "Leef vandaag als.." bij een persoon in Inspiratie

Webapp eerst. Daarna stoppen en wachten op goedkeuring voor Android.

## Doel

Bij een persoon (rolmodel) in de tab **Inspiratie** kan ik met één tik het habit-schema van die persoon voor **vandaag** laten zien in het dagoverzicht, puur om het even uit te proberen. Mijn eigen schema is dan tijdelijk verborgen, en direct weer te zien met één tik. Dit is een tijdelijke probeer-modus: afvinkingen hierin worden alleen voor die probeer-dag onthouden en komen **niet** in mijn gewone habitgeschiedenis, Maand-weergave of statistieken terecht.

De habits van een persoon kan ik daarnaast via de bestaande, bewuste actie toevoegen aan mijn eigen **Habits-bibliotheek**. Een habit die eenmaal aan mijn bibliotheek is toegevoegd, is een eigen habit en krijgt vanaf dat moment een **afzonderlijke, normale voortgangsgeschiedenis**. Die bibliotheek-habit en de tijdelijke probeer-modus beïnvloeden elkaars afvinkingen niet.

## Werkwijze

1. Verken eerst de codebase: datamodel van personen en habits, hoe het dagoverzicht zijn lijst opbouwt, hoe afvinken (completions) wordt opgeslagen, de bestaande toast-component, en de persoonskaart in Inspiratie. Gebruik de bestaande conventies en tokens (kleuren, spacing, light/dark).
2. Implementeer in de webapp.
3. Test in Chrome én Firefox (zie checklist).
4. Geef een korte samenvatting met je aannames en **wacht op mijn goedkeuring** voordat je aan Android begint.

> Bij twijfel: kies de meest logische interpretatie, noteer die in je samenvatting en ga door.

---

## Kernregels (non-destructive)

1. **Eén losse waarde.** De feature bestaat uit precies één opgeslagen waarde:
   ```ts
   type DayOverride = {
     date: string;                          // lokale datum "YYYY-MM-DD", geen timestamp
     personId: string | null;               // null = eigen schema tonen
     done: Record<string, string[]>;        // personId → afgevinkte habitIds tijdens proberen
   } | null;
   ```
   Er wordt niets geschreven naar mijn eigen habits, schema's, tijden of todo's.
2. **Alleen live tonen, niets automatisch kopiëren.** De habits van de persoon worden live uit Inspiratie gelezen. Ze worden niet automatisch in mijn Habits-bibliotheek gezet. De bestaande actie om een habit bewust aan mijn bibliotheek toe te voegen blijft apart en ongewijzigd.
3. **Mijn eigen schema blijft intact.** Het wordt alleen niet getoond zolang een persoon actief wordt geprobeerd.
4. **Vanzelf verlopen.** De probeer-modus en de tijdelijke vinkjes gelden alleen voor de datum waarop ze zijn gezet. Morgen is alles weer normaal, zonder opruimactie.
5. **Terug naar mijn schema.** Zet `dayOverride.personId = null` en behoud `done` voor de rest van die dag. Mijn eigen schema is meteen weer zichtbaar. Zo kan ik later dezelfde dag opnieuw proberen en staan de tijdelijke vinkjes er nog.
6. **Tijdelijke vinkjes zijn geen completions.** Ze worden uitsluitend in `dayOverride.done` bijgehouden en schrijven niets naar de gewone afvinkgeschiedenis.
7. **Bibliotheek-habits volgen de normale voortgang.** Als ik een habit van een persoon bewust aan mijn Habits-bibliotheek toevoeg, wordt die als mijn eigen habit bijgehouden met de bestaande completion-opslag. Deze voortgang staat los van de vinkjes in de probeer-modus.
8. **Volledig verwijderbaar.** Het moet mogelijk zijn de feature later weg te halen door alleen dit ene veld en de UI te verwijderen.

---

## Afvinken: alleen tijdelijk binnen de probeer-modus

Afvinken tijdens het uitproberen wordt **niet** opgeslagen in de gewone `completions`-geschiedenis. Gebruik alleen het `done`-gedeelte van het ene `dayOverride`-record:

```ts
type DayOverride = {
  date: string;                          // "2026-12-11"
  personId: string | null;               // null = eigen schema tonen
  done: Record<string, string[]>;        // personId → afgevinkte habitIds
} | null;
```

- Bij het starten van de probeer-modus wordt het record voor de lokale datum aangemaakt of bijgewerkt.
- Een persoon-habit afvinken voegt alleen die habit-id toe aan `done[personId]`.
- Vinkjes zijn uniek per persoon en habit-id; gelijke habit-titels bij verschillende personen veroorzaken geen conflicten.
- **Terug naar mijn schema** zet `personId` op `null`, maar laat `done` staan. Later op dezelfde dag opnieuw die persoon proberen herstelt de tijdelijke vinkjes.
- Wisselen naar een andere persoon bewaart de vinkjes van de eerdere persoon in hetzelfde `done`-record.
- Bij een herlaadbeurt blijven de tijdelijke vinkjes voor die dag beschikbaar, maar ze worden nergens anders in de app als gewone voortgang getoond.
- Morgen vervalt het hele record vanzelf, inclusief de tijdelijke vinkjes.
- Progressbar en categorie-chip rekenen met de habits die op dat moment in het dagoverzicht staan en met hun tijdelijke `done`-status.
- Habits die bewust aan mijn eigen Habits-bibliotheek zijn toegevoegd, gebruiken de bestaande completion-opslag en normale voortgang. Die vinkjes zijn onafhankelijk van `dayOverride.done`.

---

## UI 1: de pil in de persoonskaart (Inspiratie)

**Plek:** op de regel met het label **"Habits"** in de uitgeklapte persoonskaart, rechts uitgelijnd. De kaart wordt daardoor niet hoger.

```
Benjamin Franklin                          ▴
Staatsman en uitvinder, 1706–1790
────────────────────────────────────────────
Habits                  [ 🎭 Leef vandaag als... ]
```

**Waarom niet in de kop:** daar zit het in-/uitklap-pijltje en een tik in de kop klapt de kaart open of dicht. Dat geeft misklikken.

**Icoon:** Material Symbols **`theater_comedy`** (outlined). Gebruik op het web een **inline SVG** van dit icoon (geen externe fontfile, zodat het offline als PWA en onder strikte CSP blijft werken). Gebruik dezelfde stroomdikte en maat als de andere iconen in de app.

**Staten**

| Staat | Uiterlijk | Tekst |
|-------|-----------|-------|
| Uit | Outline-pil in de beige tint van de kaarten, icoon + tekst | "Leef vandaag als..." |
| Aan | Gevulde pil in het blauwgrijs van de actieve tab, met vinkje | "Vandaag actief" |

- Gebruik bestaande kleurtokens zodat het in light én dark mode (themakleur `#1B1814`) klopt. Controleer contrast van de gevulde pil op beide thema's.
- **Vaste minimumbreedte**, zodat de pil niet van grootte verandert bij wisselen van tekst. Geen layout shift (zie eerdere les bij B9).
- Visueel compact (ca. 32–36 px hoog), maar **tikgebied minimaal 44×44 px** (Android: 48×48 dp).
- Tikken op de pil klapt de kaart **niet** in of uit (stop propagation).
- Heeft een persoon **geen habits**, dan wordt de pil niet getoond (of is uitgeschakeld).
- Werkt voor ingebouwde personen én zelf aangemaakte rolmodellen.

**Gedrag**

- **Aan zetten:** zet `dayOverride = { date: vandaag, personId }`. Was er al een andere persoon actief, dan vervangt deze keuze die (maximaal één tegelijk). Bij de vorige persoon gaat de pil automatisch terug naar "Leef vandaag als...".
- **Uit zetten:** nogmaals tikken op dezelfde pil zet `dayOverride = null`.
- **Altijd de echte vandaag:** de pil werkt op de werkelijke datum van vandaag, ook als ik in de kop van de app naar een andere dag genavigeerd heb.
- **Bestaande knoppen ongemoeid:** het per-habit-indicatortje "In Habits" en de bestaande "toevoegen"-acties werken exact zoals nu. Een habit toevoegen aan mijn Habits is een bewuste, aparte actie en valt buiten deze modus.

**Indicator als de kaart is ingeklapt**

Zet een pulserende groene ring rond het icoon van de actieve persoon. Zo zie ik in een ingeklapte en uitgeklapte lijst meteen welke persoon actief is. Zet rechts van de persoon balk een klein tekstje: '{persoon} modus', verticaal gecentreerd in het balkje en rechts opgelijnd naast de naam en rol. 

---

## UI 2: statusbalk in het dagoverzicht

Zolang de override actief is, staat bovenaan de **Dag**-kaart (sticky) een compacte balk:

```
🎭  Leef vandaag als {persoon}            [ Mijn schema ↩ ]
```

- Eén tik op **"Mijn schema"** zet `dayOverride = null`. Geen bevestigingsdialoog, want er gaat niets verloren.
- Het label zegt waar ik heen ga, niet wat ik annuleer.
- Lichte accentkleur zodat duidelijk is dat ik niet in mijn eigen schema zit.
- Dit is een permanente statusindicator, geen melding, en valt dus niet onder het "geen meldingen bovenin"-besluit. Past de balk niet netjes in de **Dag**-kaart, doe dan een chip in de kaartkop met hetzelfde knopje.
- De balk verdwijnt met een zachte fade zodra de override is gewist.

---

## Dagoverzicht-gedrag tijdens de override

- Het dagoverzicht toont de habits van de persoon, op hun eigen tijdstip (bijv. 06:00, 12:00).
- Toon alle habits van de persoon, **ongeacht hun weekdag-schema** (het gaat om uitproberen). Habits zonder tijdstip komen in "ongepland".
- Persoon-habits zijn **alleen af te vinken**, niet te bewerken of te verwijderen vanuit het dagoverzicht.
- **Todo's** blijven zichtbaar en rollen door zoals in de vorige update afgesproken. Persoon-habits rollen niet door.
- **Maand**, **Komend** en statistieken blijven mijn eigen schema en gewone completion-geschiedenis tonen. Tijdelijke afvinkingen uit de probeer-modus verschijnen daar nergens en beïnvloeden mijn eigen habit-statistieken niet.
- Wissel tussen de twee weergaven met dezelfde animatie als eerder afgesproken: **zacht naar achteren met cross dissolve**, ease-out bij het weggaan en ease-in bij het landen (200–300 ms), geen scale-up. Respecteer `prefers-reduced-motion`.

---

## Feedback (toast)

Gebruik de **bestaande onderste toast-component** (dezelfde stijl en positie als *"Habit toegevoegd aan je Habits-bibliotheek."*). Bestaat die in deze versie nog niet gedeeld, maak er dan één gedeelde component van. Geen meldingen bovenin, geen veeranimatie.

- Bij aan: "Vandaag leef je als {persoon}." met actie **Ongedaan maken**.
- Ongedaan maken zet de **vorige toestand** terug (dus ook de vorige persoon, als ik vanuit een andere persoon wisselde).
- Bij uit: "Terug naar je eigen schema."

---

## Randgevallen

- **Middernacht:** de app kan als PWA de hele nacht open staan. Vergelijk `dayOverride.date` met de actuele lokale datum bij elke render én bij `visibilitychange`/focus, zodat de override na middernacht niet blijft hangen.
- **Persoon verwijderd** terwijl de override actief is, of persoon bestaat niet meer bij laden: wis de override stilletjes en toon mijn eigen schema.
- **Opslag:** bewaar `dayOverride` op dezelfde plek en op dezelfde manier als de rest van de app-state. Valideer bij laden (kapotte of oude waarde = negeren). Controleer ook dat `done` een geldig object met arrays van habit-id's is.
- **Geen layout shift:** wisselen van modus, pil-tekst of kaart in-/uitklappen mag de pagina niet laten verspringen. Controleer dit expliciet in **Firefox** (geen horizontale sprong door scrollbar-wijziging).
- **Unieke ids:** tijdelijke vinkjes worden gescheiden gehouden per `personId` en habit-id. Gebruik hiervoor de bestaande stabiele habit-id's van de persoon; voeg geen `personId` of `title` toe aan gewone completions voor deze feature.

---

## Toegankelijkheid (web)

- De pil is een echte `<button>` met `aria-pressed` (aan/uit) en een `aria-label` zoals "Leef vandaag als {persoon}" of "Leef vandaag niet meer als {persoon}".
- Het icoon zelf is decoratief (`aria-hidden="true"`), omdat de tekst al naast het icoon staat.
- De statusbalk gebruikt `role="status"` zodat wisselen van modus wordt voorgelezen.
- Focusring zichtbaar in beide thema's.

---

## Testchecklist (webapp)

- [ ] Pil staat rechts op de "Habits"-regel in de uitgeklapte persoonskaart en klapt de kaart niet in/uit
- [ ] Tik op pil: dagoverzicht toont de habits van de persoon op hun tijden, mijn eigen schema is verborgen
- [ ] Toast onderin met "Ongedaan maken"; ongedaan maken herstelt de vorige toestand (ook de vorige persoon)
- [ ] Statusbalk in Dag toont de persoon; "Mijn schema" brengt me direct terug
- [ ] Nogmaals tikken op de pil zet het uit
- [ ] Persoon wisselen: vorige pil gaat uit, maximaal één actief
- [ ] Afvinken van persoon-habits blijft alleen binnen de probeer-modus bewaard na terugzetten, wisselen en herladen op dezelfde dag
- [ ] Tijdelijke vinkjes verschijnen niet in Completions, Maand, Komend of statistieken
- [ ] Mijn eigen afvinkingen blijven staan en zijn weer zichtbaar na terugzetten
- [ ] Een habit die bewust aan mijn Habits-bibliotheek wordt toegevoegd, krijgt normale eigen voortgang, los van de probeer-vinkjes
- [ ] Niets in mijn eigen Habits-bibliotheek, schema's, gewone completions of todo's is automatisch gewijzigd
- [ ] Morgen (of na middernacht met de app open) is de override weg
- [ ] Persoon verwijderen met actieve override: geen crash, eigen schema zichtbaar
- [ ] Ingeklapte kaart toont de pulserende groene ring rond het icoon van de actieve persoon
- [ ] Light en dark mode: contrast en kleuren kloppen
- [ ] Firefox: geen verspringen links/rechts bij wisselen van tab of modus
- [ ] Animatie: zacht naar achteren, geen scale-up, `prefers-reduced-motion` gerespecteerd
- [ ] Toetsenbord en screenreader: pil bedienbaar, `aria-pressed` klopt

---

## Einde Fase 1

Geef een samenvatting van de wijzigingen en je aannames en **wacht op mijn goedkeuring** voordat je aan Fase 2 begint.

---

## Fase 2: Android (pas na goedkeuring)

Stel eerst vast of de Android-app **native** (Compose of XML) of een **webwrapper** (Capacitor, WebView, PWA) is. Is het een webwrapper, dan werkt de webimplementatie grotendeels direct; controleer dan alleen tikgebieden (48 dp), safe areas en de toast.

Bij een native app:

- Gebruik dezelfde datastructuur voor `dayOverride` (`date`, `personId | null`, `done`) en dezelfde afleiding van het dagoverzicht. Schrijf tijdelijke probeer-vinkjes niet naar gewone completions. Habits die bewust aan de eigen bibliotheek zijn toegevoegd blijven de bestaande completion-opslag gebruiken.
- **Icoon:** Material Symbols `theater_comedy` als vector drawable, of `Icons.Outlined.TheaterComedy` als de Material Icons-set al in het project zit. Voeg niet de hele extended-set toe als dat de appgrootte opblaast.
- **Pil:** `FilterChip`/`AssistChip` of eigen pil, rechts op de "Habits"-regel. Tikgebied minimaal 48×48 dp. Vaste minimumbreedte tegen layout shift.
- **Toast:** Snackbar onderin, met actie "Ongedaan maken", zelfde stijl als de Habits-bibliotheek-melding.
- **Animatie:** zacht naar achteren + cross dissolve, ease-out/ease-in, geen scale-up.
- **Toegankelijkheid (vertaling van aria):**
  - `aria-label` wordt `Modifier.semantics { contentDescription = "Leef vandaag als {persoon}" }`
  - `aria-pressed` wordt `stateDescription` ("Actief vandaag" / "Niet actief") of `Role.Switch`
  - Icoon zelf krijgt `contentDescription = null` (het label staat al op de knop)
  - Statusbalk krijgt `liveRegion = Polite`
  - Een tooltip bestaat alleen bij lang indrukken, dus laat de tekst "Leef vandaag als..." altijd zichtbaar naast het icoon staan
- **Opslag:** zelfde plek als de rest van de app-state (DataStore/Room). Valideer bij laden en vergelijk de datum bij `onResume`.
- **Herinneringen/notificaties:** pas in deze versie **niets** aan. Mijn eigen herinneringen blijven gewoon werken (non-destructive). Noteer in je samenvatting dat dit een bewuste keuze is.
- Sluit af met een samenvatting en een korte testlijst voor Android.






### E. Gecombineerd categorie- en mappenfilter in Habits en Maand

## Doel

Breid de bestaande filterfunctie in de tabs **Habits** en **Maand** uit, zodat gebruikers hun habits kunnen filteren op zowel categorieën als mappen.

De huidige selector ondersteunt deze gecombineerde filterfunctionaliteit nog niet. De huidige werking moet daarom worden uitgebreid: gebruikers moeten meerdere categorieën én meerdere mappen tegelijkertijd kunnen selecteren.

Behoud de bestaande vormgeving en positionering van het filtericoon en gebruik de aangeleverde screenshot als visuele referentie.

## 1. Openen van het filtermenu

Wanneer de gebruiker op het bestaande filtericoon drukt in de tab Habits of Maand, verschijnt een dropdownmenu.

- Het menu verschijnt als een zwevend venster, vergelijkbaar met de huidige selector.
- Het menu wordt uitgelijnd met het bestaande filterveld.
- Gebruik dezelfde afgeronde hoeken, lichte achtergrond, typografie, kleuren en subtiele rand als de rest van de app.
- **Gebruik geen schaduw**: de bestaande visuele stijl van de selector is vlak en rustig.
- Bij veel categorieën of mappen moet de lijst intern scrollbaar zijn.
- Het menu sluit wanneer de gebruiker erbuiten klikt of opnieuw op het filtericoon drukt.

## 2. Opbouw van het filtermenu

Verdeel het menu in duidelijk gescheiden onderdelen.

### Alles

- Staat bovenaan.
- Wanneer geselecteerd, worden alle categorie- en mapfilters uitgeschakeld.
- Toon een groen vinkje wanneer Alles actief is.

### Categorieën

- Toon alle bestaande categorieën van de gebruiker.
- Behoud de bijbehorende emoji's of pictogrammen.
- Gebruikers kunnen meerdere categorieën tegelijkertijd selecteren.
- Elke geselecteerde categorie krijgt een zichtbaar vinkje.

### Mappen

- Toon alle bestaande mappen van de gebruiker.
- Gebruik een herkenbaar mappictogram.
- Gebruikers kunnen meerdere mappen tegelijkertijd selecteren.
- Elke geselecteerde map krijgt een zichtbaar vinkje.


## 3. Filterwerking en combinaties

Maak meervoudige selectie mogelijk. Dit is een uitbreiding ten opzichte van de huidige selector, die deze gecombineerde werking nog niet heeft.

De filterlogica moet als volgt werken:

- Binnen categorieën geldt **OF**: bijvoorbeeld Gezondheid OF Werk.
- Binnen mappen geldt eveneens **OF**: bijvoorbeeld Ochtendroutine OF Avondroutine.
- Tussen categorieën en mappen geldt **EN**.

**Voorbeeld:**

De gebruiker selecteert:
- Categorie: Gezondheid en Creativiteit.
- Map: Ochtendroutine.

Toon dan uitsluitend habits die in de categorie Gezondheid OF Creativiteit vallen **EN** in de map Ochtendroutine staan.

Wanneer geen categorie is geselecteerd, worden alle categorieën meegenomen. Hetzelfde geldt voor mappen.

Wanneer een gebruiker een selectie maakt of verwijdert, wordt de filter direct bijgewerkt. Het menu blijft daarbij open, zodat meerdere selecties achter elkaar gemaakt kunnen worden.

## 4. Filterteller op het filtericoon

Voeg een klein rond bolletje met een cijfer toe aan het bestaande filtericoon.

- Het bolletje verschijnt rechtsboven op of direct naast het filtericoon.
- Het bolletje toont het totale aantal actieve filters.
- Iedere geselecteerde categorie telt als één actief filter.
- Iedere geselecteerde map telt eveneens als één actief filter.
- Bijvoorbeeld: twee geselecteerde categorieën en één geselecteerde map tonen het cijfer **3**.
- Wanneer er geen filters actief zijn, verdwijnt het bolletje volledig.
- De teller wordt direct bijgewerkt wanneer de gebruiker filters toevoegt of verwijdert.
- Gebruik een klein, subtiel en goed leesbaar bolletje dat past bij de bestaande interface.

## 5. Gedrag in Habits en Maand

Gebruik hetzelfde filtermenu en dezelfde filterlogica in beide tabs.

- De geselecteerde filters blijven behouden wanneer de gebruiker tussen Habits en Maand wisselt.
- In Habits worden de zichtbare habits gefilterd.
- In Maand wordt de maandweergave gefilterd op basis van dezelfde selectie.
- De filterteller blijft in beide tabs overeenkomen met het aantal actieve filters.
- Wanneer de gebruiker Alles selecteert, worden alle actieve filters gewist en verdwijnt de teller.

## 6. Belangrijke ontwerpuitgangspunten

- Behoud het bestaande filtericoon en de huidige interface.
- Breid de huidige selector uit; maak geen tweede filterknop.
- Gebruik één gecombineerd filtermenu.
- Houd categorieën en mappen binnen het menu duidelijk van elkaar gescheiden.
- Maak meervoudige selectie mogelijk, in tegenstelling tot de huidige selector.
- Gebruik vinkjes om geselecteerde categorieën en mappen herkenbaar te maken.
- Gebruik een klein cijferbolletje op het filtericoon om het aantal actieve filters aan te geven.
- Vermijd grote knoppen of onnodige extra schermen.
- Zorg dat het menu ook goed werkt wanneer een gebruiker veel categorieën en mappen heeft.

**Belangrijk:** het filtermenu moet aanvoelen als een uitbreiding van de bestaande interface, niet als een compleet nieuw onderdeel van de app. De bestaande visuele stijl en gebruikservaring moeten behouden blijven, terwijl de filterfunctionaliteit wordt uitgebreid. Gebruik dus geen schaduw in het dropdownmenu.






### F. Animaties en meldingen

**A1. Dagoverzicht-animatie (en bij personen toevoegen)**
- Verwijder het "naar voren" schalen (scale up / zoom-in).
- Nieuw: het scherm beweegt alleen **zacht naar achteren** (lichte scale-down, bv. 1 → ~0.97) met een **cross dissolve** (opacity).
- **Ease-out** tijdens het weggaan, **ease-in** wanneer het element op zijn plek landt.
- Richtlijn: 200–300 ms. Respecteer `prefers-reduced-motion`.
- Pas hetzelfde principe toe op **Personen toevoegen**.

**A2. Melding bij persoon**
- Verwijder de melding bovenin: *"Persoon staat bovenaan. Voeg habits toe in de kaart."*
- Vervang door: **"Voeg habits toe aan {persoon}."** (met de echte naam).
- Toon die **onderin beeld** als toast, in dezelfde stijl en positie als *"Habit toegevoegd aan je Habits-bibliotheek."*

**A3. Alle meldingen onderin**
- Meldingen die nu bovenin verschijnen met een veerbeweging (spring) komen voortaan **onderin bij het dagoverzicht**, via dezelfde toast-component als *"Habit toegevoegd aan je Habits-bibliotheek."*
- Gebruik één gedeelde toast-component. Verwijder de oude bovenste melding en de veeranimatie.

---

### G. Alles wat versleepbaar is moet makkelijker versleepbaar zijn in de webapp, niet pas na 1 seconde.
Ook lukt het loslaten van een persoon op een nieuwe plek niet binnen firefox op een mac.




### H. Briefing: achtergrond kiezen in het bewerkscherm van een persoon (5.4.13)

## Doel
In het bewerkscherm van een persoon (openen na het aanmaken, bijvoorbeeld om de naam te wijzigen) kan de gebruiker een eigen achtergrondfoto kiezen, wijzigen of verwijderen. De foto wordt op dezelfde manier getoond als de standaardachtergrond van een meegeleverde persoon: op de tabbladen Vandaag, Habits, Inspiratie en Maand, zolang de modus van die persoon aan staat, in lichte én donkere modus.

Deze briefing bouwt voort op briefing 5.4.12. De opslag, de verwerking en de regels voor transparante kaarten gelden hier ook. De kiezer uit 5.4.12 wordt hergebruikt; er wordt geen tweede kiezer gebouwd.

## Volgorde
Web eerst. Android pas na goedkeuring van de webversie.

## Stap 0
1. Zoek het bewerkscherm van een persoon (velden Naam en Omschrijving) en hoe het wordt opgeslagen. Noteer de sleutels van alle teksten.
2. Controleer of het persoon-ID stabiel is (zie 5.4.12, Stap 0, punt 7). Zo niet, stoppen en melden.
3. Controleer of de achtergrondkiezer uit 5.4.12 bestaat. Die component hergebruiken, niet opnieuw bouwen.
4. Controleer of het bewerkscherm scrollbaar is. Dat is nodig voor het toetsenbord (zie Toetsenbord).
Lever de bevindingen mee, vóór de eerste wijziging.

## Standaardachtergronden in een zip
- De standaardafbeeldingen worden geleverd in `Background images persons.zip`. Het zip bevat één JPG per persoon, bijvoorbeeld `AlbertEinstein.jpg` en `BenjaminFranklin.jpg`.
- Bij het bouwen van de app wordt het zip uitgepakt naar `assets/backgrounds/`. De bestanden worden niet hernoemd.
- **Naamkoppeling (vervangt de normalisatie uit 5.4.12):** de app vergelijkt de naam van de persoon met de bestandsnaam na normalisatie. Normalisatie: kleine letters, zonder spaties, koppeltekens en accenten. Daardoor vinden `BenjaminFranklin.jpg`, `Benjamin Franklin.jpg` en `benjamin-franklin.jpg` dezelfde persoon.
- Ontbreekt een bestand voor een persoon: de standaardachtergrond verschijnt niet, er is geen fout.
- Een bestand in het zip zonder bijbehorende persoon wordt genegeerd.
- **Inhoud:** de afbeeldingen tonen geen echte personen (zie 5.4.12). Een portret van een beroemd persoon mag dus niet. Gebruik landschappen, abstracte beelden of thematische beelden die de persoon oproepen.
- **Grootte:** per persoon twee bestanden, JPEG kwaliteit 80:
  - `{naam}.jpg` voor telefoons: 1440 × 3200 px, ongeveer 500 KB.
  - `{naam}-tablet.jpg` voor tablets liggend: 2560 × 1600 px, ongeveer 430 KB. Dit is alleen nodig als de telefoonafbeelding op een tablet te zacht wordt. Zonder deze variant wordt de telefoonafbeelding op een liggende tablet van 2560 px breed opgerekt.
  - Bij 50 personen met beide varianten komt het zip op ongeveer 45 MB.
- De app kiest de variant op basis van het scherm: liggend en breder dan 900 px gebruikt `-tablet`, anders `{naam}.jpg`. Ontbreekt de tabletvariant, dan wordt de telefoonafbeelding gebruikt.
- Op een computer in de browser (liggend, breder dan 900 px) wordt ook `-tablet` gebruikt. Op een 4K- of retina-scherm kan die iets zacht zijn. Dat valt weg doordat de afbeelding licht en weinig detail heeft, en de kaarten liggen erop.
- **Bronbestand:** bewaar het originele bestand (2680 × 6016 px, 14 MB) buiten de app, als master. Alle varianten worden daarvan afgeleid.

## Plaatsing
Het bewerken gebeurt inline in de persoonskaart, net als nu: er is geen dialoog. De rij "Achtergrond" komt **onder het veld Description en boven de knoppen Confirm en Cancel**. Het veld heet overal "Description" (label `person_description_label`), ook in het bewerken. De opslag blijft het bestaande veld `role`, dus er is geen schemawijziging. Er komt geen apart tabblad en geen apart scherm.

```
Name          [ Benjamin Franklin                 ]
Description   [ Statesman and inventor, 1706–1790 ]

Achtergrond   [miniatuur]  Eigen foto
              [Change]  [Remove]

              [Cancel]           [Confirm]
```

- Links: een miniatuur van 40 × 88 dp (web: 40 × 88 px), dezelfde verhouding van 9:20 als de achtergrond zelf.
- Rechts van de miniatuur: een korte status ("Eigen foto", "Standaard" of "Geen achtergrond"), daaronder de aanbeveling (`person_background_hint`) in dezelfde stijl als de bestaande hulptekst onder het zoekveld, bijvoorbeeld "Press, hold and drag onto a folder...". Daarna de knoppen.
- De aanbeveling blijft zichtbaar als er al een foto is, zodat de gebruiker weet wat hij bij een wijziging moet kiezen. Op een smal scherm (360 dp) mag de tekst twee regels beslaan.
- Tikken op de miniatuur opent dezelfde kiezer als "Wijzig".
- "Verwijder" is alleen zichtbaar als er een eigen foto is.

## Statussen van de rij

| Situatie | Miniatuur | Status | Knoppen |
|---|---|---|---|
| Geen eigen foto, meegeleverde afbeelding bestaat | standaardafbeelding | "Standaard" | Kies foto |
| Geen eigen foto, geen meegeleverde afbeelding | leeg vak met de tekst "Geen achtergrond" | "Geen achtergrond" | Kies foto |
| Eigen foto | eigen foto | "Eigen foto" | Wijzig, Verwijder |

## Gedrag
- Een eigen foto heeft voorrang op de meegeleverde afbeelding van dezelfde persoon.
- Een meegeleverde (standaard)persoon mag een eigen foto krijgen. "Kies foto" vervangt dan de standaardafbeelding voor die persoon. "Verwijder" zet de standaardafbeelding weer terug.
- De keuze wordt pas definitief bij "Opslaan" van het bewerkscherm. "Annuleren" slaat niets op: een nieuw gekozen foto wordt weggegooid.
- Verwijderen vraagt altijd om bevestiging met `person_background_removed_confirm`.
- Een naamwijziging raakt de foto niet. De foto is gekoppeld aan het ID (zie 5.4.12).
- Een persoon verwijderen verwijdert ook de eigen foto (zie 5.4.12).
- De achtergrond wordt alleen getoond als de modus van deze persoon aan staat, net als bij meegeleverde personen. Het bewerkscherm zelf toont de miniatuur altijd, ook als de modus uit staat.

## Herstel standaardinhoud en opnieuw beginnen

**Herstel standaardinhoud** (briefing 8, Instellingen > Herstellen):
- Herstelt de standaardpersonen en -habits naar de oorspronkelijke versie. Dat geldt nu ook voor de achtergronden.
- Een eigen foto bij een standaardpersoon wordt verwijderd. Het bestand in `backgrounds/` van die persoon wordt gewist, zodat de oorspronkelijke standaardafbeelding weer verschijnt.
- Eigen personen (die de gebruiker zelf heeft aangemaakt) en hun eigen foto's blijven ongewijzigd.
- De standaardafbeeldingen in `assets/backgrounds/` zijn nooit overschreven, dus die hoeven niet te worden hersteld. Ze komen vanzelf terug zodra de eigen foto weg is.
- De dialoog noemt dat expliciet, zodat de gebruiker het weet voordat hij bevestigt.

**Opnieuw beginnen** (briefing 8):
- Verwijdert alles, inclusief alle eigen achtergronden in `backgrounds/`.
- De dialoog noemt "eigen achtergrondfoto's" in de lijst van wat wordt verwijderd.

**Stappen:**
1. Bij Herstel standaardinhoud: lijst de ID's op van alle standaardpersonen. Verwijder `backgrounds/{id}.jpg` voor die ID's. Laat andere bestanden staan.
2. Bij Opnieuw beginnen: verwijder de hele map `backgrounds/`.
3. Controleer dat een eigen persoon met een eigen foto na Herstel standaardinhoud zijn foto houdt.

## Voorbeeld en thema
- De miniatuur toont de afbeelding met de donkere laag in donkere modus, en met de lichte laag in lichte modus. Wat je ziet in het bewerkscherm is wat je krijgt op Vandaag.
- De contrasteisen uit 5.4.12 gelden ook voor de miniatuur: de status-tekst naast de miniatuur haalt 4,5:1, gemeten op de kaart van het bewerkscherm.

## Toetsenbord
- Het bewerkscherm is scrollbaar.
- Met het toetsenbord open blijven de knop "Opslaan" en het veld dat je invult zichtbaar. De rij Achtergrond scrolt mee.
- Dit hangt samen met de open backlog-punt over het vinkje boven het toetsenbord. Die wordt hier niet opgelost, maar mag niet erger worden.

## Teksten
- `person_background_row`: "Achtergrond" / "Background"
- `person_background_status_own`: "Eigen foto" / "Own photo"
- `person_background_status_default`: "Standaard" / "Default"
- `person_background_status_none`: "Geen achtergrond" / "No background"
- `person_background_hint`: "Portrait, at least 1080 × 2400 px. Cropped to phone shape." / "Staand, minimaal 1080 × 2400 px. Wordt bijgesneden op telefoonformaat."
  - De app staat in het Engels op de screenshots, dus de Engelse tekst is leidend. Dezelfde zin in het Nederlands en andere talen volgt de vertaalbestanden.
- `person_background_change`: "Wijzig" / "Change"
- `person_background_pick`: "Kies foto" / "Choose photo" (bestaat al uit 5.4.12)
- `person_background_delete`: "Verwijder" / "Remove"
- `person_background_removed_confirm`: "Achtergrond verwijderen?" / "Remove background?" (bestaat al uit 5.4.12)
- `person_background_thumb_description`: "Achtergrond van %1$s" / "Background of %1$s"

## Teksten die vervallen
Geen. De teksten uit 5.4.12 die hier worden gebruikt, blijven staan.

## Tekst die wijzigt
- `reset_standard_body` (briefing 8, Herstel standaardinhoud). Voeg aan de bestaande tekst toe: "Eigen achtergrondfoto's bij standaardpersonen worden verwijderd en vervangen door de oorspronkelijke afbeelding." / "Your own background photos for default people are removed and replaced by the original image."
- `reset_all_body` (briefing 8, Opnieuw beginnen). Voeg toe: "Ook alle eigen achtergrondfoto's worden verwijderd." / "All your own background photos are removed too."

## Tests
1. De persoonskaart in bewerkmodus toont de rij Achtergrond onder het veld Description en boven Confirm en Cancel. Het label van dat veld is "Description", ook in het bewerken.
2. Persoon zonder achtergrond: status "Geen achtergrond", knop "Kies foto", geen "Verwijder".
3. Foto kiezen en opslaan: de miniatuur toont de foto, en met de modus aan verschijnt de achtergrond op Vandaag.
4. Naam wijzigen nadat de foto is gekozen: de achtergrond blijft zichtbaar en het bestand verandert niet.
5. "Verwijder" met bevestiging: de foto is weg. Bij een meegeleverde persoon verschijnt weer de standaardafbeelding. Bij een andere persoon verschijnt "Geen achtergrond".
6. "Annuleren" na het kiezen van een nieuwe foto: er wordt niets opgeslagen.
7. Meegeleverde persoon: een eigen foto vervangt de standaardafbeelding. "Verwijder" zet de standaardafbeelding terug.
8. Donkere modus: miniatuur en achtergrond op Vandaag tonen dezelfde donkere laag, en de statustekst haalt 4,5:1.
9. Lichte modus: miniatuur en achtergrond tonen dezelfde lichte laag, en de statustekst haalt 4,5:1.
10. Met het toetsenbord open: "Opslaan" blijft bereikbaar en de rij Achtergrond scrolt mee.
11. Scherm van 360 × 640 px: de rij past zonder afsnijden en het bewerkscherm is scrollbaar.
12. TalkBack: de miniatuur wordt voorgelezen als "Achtergrond van [naam]", en de knoppen zijn bereikbaar.
13. Modus van de persoon uit: geen achtergrond op de tabbladen, wel de miniatuur in het bewerkscherm.
14. Standaardpersoon met eigen foto, Herstel standaardinhoud: de eigen foto is weg en de standaardafbeelding is terug, zonder dat die opnieuw hoeft te worden gedownload of gekopieerd.
15. Eigen persoon met eigen foto, Herstel standaardinhoud: de foto blijft staan.
16. Opnieuw beginnen: de map `backgrounds/` is leeg, en de standaardafbeeldingen in `assets/backgrounds/` zijn onveranderd.




# Briefing Months changes, App background images, time of day for background images, transparacy settings.

The Android app follows only after the web version is approved and online.

This briefing covers three changes:

1. More space for the Month calendar, with a clear black border on today
2. A background image per person, set by the user
3. Time-of-day background images for famous people, locked in the person card

---

## 1. Month calendar: more space and a clear "today" marker

### Current situation
In the Month tab, each habit shows a calendar grid of 7 columns (Mo–Su) and 4–6 rows. The cells are small and the grid is tight inside the habit card. On a phone, the numbers and the dashed "upcoming" outlines are cramped.

### Required changes
- Give the calendar the full inner width of the habit card, with less side padding.
- Make the day cells larger and give them equal width and height, so the grid stays square-ish on all screen sizes.
- Increase the gap between cells slightly so the dashed "upcoming" outlines do not touch.
- Increase the day number font size to fit the larger cells. Keep the weekday header (Mo, Tu, We, Th, Fr, Sa, Su) aligned with the columns.
- Keep the row height consistent across habits, so cards do not jump in height when the month changes.
- Keep the existing states unchanged:
  - Ticked off: filled colored cell (bold number)
  - Not ticked off: outlined cell
  - Upcoming: dashed outline
  - Days before the habit was planned: faded number

### Today marker
- Today gets a **black border** (2 px, solid) around its cell, in light mode.
- In dark mode, use a white border with the same thickness, so today stays clearly visible.
- The border must be visible whether today is ticked off or not. Ticked-off today keeps its fill color and also gets the border.
- Today's border replaces the current green outline. Remove the green outline completely.
- Do not change the border for other days.

### Acceptance criteria
- On a 375 px wide phone screen, the calendar uses the full card width and no cell text is cut off.
- Today is recognizable at a glance in both light and dark mode.
- Month navigation (‹ ›) still works and the grid resizes correctly for months with 4, 5, and 6 rows.

---

## 2. App background image (set by the user)

### Purpose
The user can set a background image that changes the background of the **whole app** (all tabs and screens: Day, Habits, Inspiration, Month, and the people list).

### Entry point
- The dashed image icon in the person card stays as the entry point. Tapping it opens the image picker.
- The image chosen there becomes the background of the whole app.
- Do not move this control to Instellingen.

### Behavior
- Choose a photo from the device (file picker on web; gallery/camera on Android later).
- Show a small line of text under the picker (or right after a photo is chosen), in the app's secondary text style:
  - Suggested wording (EN): "Tip: photos under 3 MB work best. Larger photos are resized automatically."
  - The 3 MB value is a proposal. Keep it in one constant so it is easy to change.
  - Photos over the hard limit (suggested: 20 MB) are rejected with a short message, and the user can pick another photo.
- Show a crop view for a phone-screen aspect ratio. The user can pan and zoom.
- Before saving, show a small preview on the edit screen, so the user can see how the image looks behind text:
  - A mini screen (about one-third of the edit screen width) with the chosen image as background.
  - Sample text on top: a title line, a short line of body text, and one habit row, in the same colors and fonts as the app.
  - The same scrim that the app uses, so the preview matches the real result.
  - The preview updates live while the user pans or zooms the crop.
  - A light/dark mode switch on the preview (or follow the app's current mode) so both looks can be checked.
- The user can then tap Save or Cancel. Nothing changes until Save.
- After saving, the image is the background behind all tabs and screens.
- Cards, habit rows, and text keep their own solid or semi-transparent backgrounds, so lists stay readable. A soft scrim (semi-transparent layer) sits over the image in light and dark mode.
- A "Remove background" option returns the app to its default background.

### Storage and size
- Downscale the image before storing (longest side about 1080 px, JPEG quality around 80%).
- Store the image on the device only, as one app-wide setting.
- Keep the existing data-size limits in mind. Do not store the full-resolution original.

### Acceptance criteria
- Setting, replacing, and removing the background works without a page reload.
- Text and habit rows stay readable over every background in light and dark mode.
- The preview on the edit screen matches the saved result, and Cancel leaves the current background unchanged.
- Changing the background does not change any person, habit, or calendar data.
- The background is kept after a page reload.

---

## 3. Famous people: four time-of-day background images

### Purpose
Famous people in the library (for example Benjamin Franklin) show a background that matches the time of day. Each famous person has four images:

| Slot | Default time window (device local time) |
|------|------------------------------------------|
| Morning | 05:00 – 11:59 |
| Afternoon | 12:00 – 16:59 |
| Evening | 17:00 – 20:59 |
| Night | 21:00 – 04:59 |

These windows are proposed defaults. Confirm them before implementation, and keep them in one constant so they are easy to change.

### When the images are visible
- The famous person's images are shown only while "Leef vandaag als…" is active for that person.
- When the user switches back to "Your own schedule" on the Day list, the background cross-dissolves away (fades out, about 2–3 seconds) and the app returns to its normal background.

### Behavior
- The app picks the slot from the device's local time.
- When the slot changes, the background cross-dissolves to the next image slowly, about 2–3 seconds, with an ease-in-out curve.
- The check runs when the app opens and then once per minute while the app is in the foreground. It stops when the app is in the background.
- The change happens only at the slot boundary. There is no change while the person card is open for a longer time. (Keep it simple: a boundary is a boundary.)
- Use two stacked image layers and animate the opacity of the top layer, so the transition is smooth and does not flash.
- If the user has the system setting "reduce motion" on, skip the dissolve and switch instantly.

### Locked state
- Famous people's backgrounds are **locked**. The user cannot upload or change them.
- The person card shows the four-image thumbnail (2×2 grid) with a small lock icon next to it, as in the current design.
- The thumbnail and lock icon appear only while "Leef vandaag als…" is active for that person. When the user switches back to "Your own schedule", they disappear.
- The image button for user-added images does not appear on famous-people cards.
- The thumbnail shows all four slots, so the user can see what they will get, but tapping it does nothing to change the image.

### Where the four images come from
- The four images are part of the app's content (seed layer), so they ship with the app and are not uploaded by the user.
- File names: `famous/<person-id>/morning.jpg`, `afternoon.jpg`, `evening.jpg`, `night.jpg`.
- Keep the same aspect ratio and size rules as user images.

### Acceptance criteria
- At the correct local time, the matching slot is shown.
- The dissolve between slots is slow and smooth, with no flicker.
- The lock icon is visible and no upload control appears for famous people.
- The famous person's images appear as the background only while "Leef vandaag als…" is active for that person.

---

## Open questions to confirm before implementation
1. Are the time windows in section 3 correct?
2. When the user chooses "reset to default" in Gegevensbeheer, should the custom app background be removed too? (Suggested: yes, with a confirmation.)
3. Should the Month calendar's black today border also apply to the Day tab's date label, or only to the Month calendar?
4. When "Leef vandaag als…" is active for a famous person and the user has also set their own app background, which background shows?
5. Is the app background one setting for the whole app, or should it change per person? This briefing assumes one setting for the whole app.




# Briefing: Transparantie & achtergrondinstellingen

## Doel
Voeg onder **Settings → Appearance** een nieuwe instellingenkaart toe waarmee de gebruiker de transparantie van UI-elementen en achtergrondafbeeldingen kan aanpassen. 

De functie moet gebruikers meer controle geven over de uitstraling van de habit-app, vooral wanneer zij persoonlijke of persoonsgebonden achtergrondafbeeldingen gebruiken.

---

## 1. Nieuwe instellingenkaart
Voeg onder **Appearance** een kaart toe met de volgende specificaties:
* **Titel:** Transparantie & achtergrond
* **Subtitel (optioneel):** Personaliseer de uitstraling van je app.

De kaart bevat twee afzonderlijke instellingen, een live voorbeeldweergave en een knop om de standaardwaarden te herstellen.

---

## 2. Transparantie van UI-elementen
* **Label:** Kaarten en balkjes
* **Omschrijving:** Pas de transparantie van de interface aan.
* **Instelling:**
  * Slider van `0%` tot `60%`.
  * Stappen van `5%`.
  * Toon het actuele percentage naast de slider.
  * Pas de instelling direct toe zonder dat de gebruiker hoeft op te slaan.

### Scope van de instelling
Deze instelling beïnvloedt de achtergrondvlakken van relevante UI-elementen, zoals:
* Habit-kaarten.
* Navigatiebalken.
* Tabbladen en andere relevante balkjes.
* Andere bestaande UI-elementen die gebruikmaken van dezelfde transparantie-instelling.

*Opmerking: De bestaande vormgeving, kleuren, afgeronde hoeken en eventuele borders moeten behouden blijven.*

---

## 3. Transparantie van achtergrondafbeeldingen
* **Label:** Achtergrondafbeelding
* **Omschrijving:** Pas de zichtbaarheid van de achtergrondafbeelding aan.
* **Instelling:**
  * Slider van `0%` tot `100%`.
  * Stappen van `5%`.
  * Toon het actuele percentage naast de slider.
  * Pas de instelling direct toe.

### Interpretatie
* `0%` = achtergrondafbeelding volledig onzichtbaar.
* `100%` = achtergrondafbeelding volledig zichtbaar.
* Tussenliggende waarden bepalen de zichtbaarheid van de afbeelding.

*Opmerking: De instelling moet gelden voor alle achtergrondafbeeldingen in de app, waaronder persoonsgebonden achtergronden.*

---

## 4. Uitbreidingen op de instellingenkaart

### A. Live voorbeeldweergave
* Voeg een compacte preview toe waarin de gebruiker direct het effect van beide transparantie-instellingen kan zien.
* Toon in de preview een achtergrondafbeelding met daaroverheen enkele representatieve habit-kaarten en balkjes.
* Wanneer de gebruiker een van de sliders aanpast, moet de preview onmiddellijk veranderen.
* Laat zowel de transparantie van kaarten en balkjes als de zichtbaarheid van de achtergrondafbeelding zien.
* Gebruik dezelfde instellingen en styling als de daadwerkelijke app-interface.
* Houd de preview compact en passend bij de bestaande vormgeving.

### B. Knop 'Herstel standaardwaarden'
* Voeg onderaan de instellingenkaart een knop **Herstel standaardwaarden** toe.
* Bij klikken worden beide sliders teruggezet naar hun oorspronkelijke standaardwaarden.
* De preview en de daadwerkelijke interface worden onmiddellijk bijgewerkt.
* De herstelde waarden worden automatisch opgeslagen.
* Gebruik de bestaande standaardwaarden van het project. Als deze nog niet bestaan, definieer ze centraal. 

De standaardwaarden van background-images transparantheid is: 20%

---

## 5. Technische implementatie & aandachtspunten
* **Architectuur:** Gebruik bestaande architectuur, styling en componenten. Voeg geen onnodige nieuwe dependencies toe.
* **State Management:** 
  * Gebruik één centrale instelling voor de transparantie van UI-elementen en één centrale instelling voor de zichtbaarheid van achtergrondafbeeldingen.
  * Gebruik dezelfde centrale state voor de sliders, preview en daadwerkelijke interface.
  * Voorkom dubbele instellingen of afzonderlijke hardcoded waarden.
  * Laat beide instellingen onafhankelijk van elkaar functioneren.
* **Opslag & Platformen:** 
  * Sla de instellingen persistent op, zodat ze behouden blijven na het sluiten en opnieuw openen van de app.
  * Zorg dat instellingen en functies correct werken in zowel de webapp als de mobiele app.
  * Zorg dat wijzigingen direct zichtbaar zijn.

> **Belangrijk:** Gebruik geen CSS `opacity` op volledige kaarten of containers wanneer hierdoor tekst, iconen en andere inhoud ook transparant worden. Pas de transparantie uitsluitend toe op de achtergrondvlakken van de betreffende elementen. Voor achtergrondafbeeldingen moet de zichtbaarheid onafhankelijk van de inhoud en interface worden geregeld.

---

## 6. Vormgeving
* Gebruik de bestaande stijl van **Settings → Appearance**.
* De nieuwe kaart moet visueel aansluiten op de huidige instellingenkaarten.
* Behoud de bestaande beige en blauwgrijze kleuren, typografie, spacing en afgeronde hoeken.
* Gebruik geen extra schaduwen wanneer die niet bij de bestaande stijl passen.
* Houd de kaart overzichtelijk en compact.

---

## 7. Acceptatiecriteria
- [ ] De nieuwe kaart staat onder **Appearance**.
- [ ] Beide sliders werken onafhankelijk van elkaar.
- [ ] De transparantie wordt direct toegepast op zowel de live preview als de daadwerkelijke interface.
- [ ] De actuele percentages zijn duidelijk zichtbaar naast de sliders.
- [ ] De live preview toont representatieve elementen en reageert onmiddellijk op wijzigingen.
- [ ] De knop *Herstel standaardwaarden* reset beide sliders, werkt de UI en preview direct bij, en slaat deze waarden op.
- [ ] De instellingen blijven bewaard na het opnieuw opstarten van de app (web en mobiel).
- [ ] De achtergrondafbeelding blijft zichtbaar achter de UI.
- [ ] Tekst, iconen en knoppen blijven te allen tijde goed leesbaar.
- [ ] De bestaande vormgeving en functionaliteit blijven volledig intact.

---

## Werkwijze
Voer eerst een inspectie uit van de bestaande Appearance-settings, UI-componenten en state management. Implementeer vervolgens de wijziging en uitbreidingen passend bij de huidige architectuur. Vermijd onnodige refactors.






## Testchecklist (webapp)

- [ ] Weekdagen aanpassen in Habit bewerken: Habits-overzicht toont direct de juiste dagen en tijden (B1, B2)
- [ ] Habit met dag = morgen verschijnt bij Morgen (B3)
- [ ] Maand → Komend toont toekomstige items (B4)
- [ ] In-/uitklappen werkt met één klik, ook bij een mix van open en gesloten items (B5)
- [ ] Pijltje naast Vandaag/Morgen blijft staan (B6)
- [ ] **Firefox**: Vandaag → Habits zonder verspringen (B7)
- [ ] Nieuwe taak + tijd + dag (Morgen) → opslaan mogelijk en werkt (B8)
- [ ] Taak terug naar gepland/ongepland: geen layout shift (B9)
- [ ] Onafgevinkte todo's staan de volgende dag weer in de lijst; geen archief meer (G1)
- [ ] Habit-icoon links, kaart compacter; vinkje groen (U1, U2)
- [ ] Instellingen-pagina zonder dubbel woord (U3)
- [ ] Dag is één kaart (U4)
- [ ] Datumpil heeft vaste breedte (U5)
- [ ] Categorie-chip opgelijnd met filtericoon (U6)
- [ ] Animatie Dagoverzicht en Personen toevoegen: zacht naar achteren, geen scale-up (A1)
- [ ] Alle meldingen verschijnen onderin, inclusief "Voeg habits toe aan {persoon}." (A2, A3)

---

## Einde Fase 1

Geef een samenvatting van de wijzigingen en eventuele aannames, en **wacht op mijn goedkeuring** voordat je aan Fase 2 begint.

---

## Fase 2: Android-app (pas na goedkeuring)

Breng de wijzigingen uit Fase 1 over naar de Android-app.

- Verken eerst de Android-codebase en vergelijk met de webapp.
- Gebruik waar mogelijk dezelfde logica en dezelfde bron van waarheid voor dagen/tijden, schema's en todo-doorrol.
- Vertaal UI-wijzigingen naar de platform-eigen equivalenten:
  - Toast onderin → Snackbar of eigen onderste melding, dezelfde stijl als de Habits-bibliotheek-melding.
  - Animatie: zacht naar achteren + cross dissolve met ease-out/ease-in, geen scale-up. Geldt ook voor Personen toevoegen.
- **Niet van toepassing op Android** (alleen controleren of er een equivalent probleem is): B7 (Firefox-verspringing).
- Controleer expliciet B5 (één klik in-/uitklappen), B8 (opslaan na tijd en dag), B9 (geen layout-sprong) en G1 (todo's rollen door, geen archief).
- Sluit af met een samenvatting en een korte testlijst voor de Android-app.





