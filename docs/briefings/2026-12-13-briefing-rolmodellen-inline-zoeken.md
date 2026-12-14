# Briefing: rolmodellen toevoegen via inline zoekveld (tab Inspiratie)

**Geldt voor:** CrossHabit, tab Inspiratie. Eerst de webversie; de Android-versie volgt na goedkeuring.
**Referentie:** mockup "Rolmodel toevoegen" op het canvas, scherm 6 (Inline) en scherm 5 (Geen treffer).

---

## 1. Doel

Rolmodellen toevoegen werkt net als habits toevoegen: je typt in het zoekveld, je ziet direct de treffers, en je voegt ze toe met één tik of met Enter. Er komt geen formulier, geen sheet en geen apart scherm bij.

---

## 2. Vorige staat (wat er nu in de app staat)

Bovenaan de tab Inspiratie staat een uitgeklapt blok **"Nieuw rolmodel"** dat altijd zichtbaar is, ook als je alleen een rolmodel wilt bekijken:

- Een veld **Naam** met een zaadje-icoon als avatar, een microfoon-icoon en een placeholder "Naam".
- Een veld **Omschrijving** (de rol, bijvoorbeeld "Filosoof, 1724–1804") met een microfoon-icoon en een vinkje als bevestiging.
- Dit blok duwt de lijst met personen ongeveer een derde van het scherm naar beneden.

Daaronder staat de zoekbalk **"Zoek personen"** met een microfoon-icoon, en daarnaast twee iconen: een uitklap-icoon (alles uit- of inklappen) en een sorteer-icoon.

**Probleem:** het formulier is altijd in beeld, de naam en de rol worden los van elkaar ingevoerd, en de zoekbalk heeft niets met toevoegen te maken.

---

## 3. Nieuwe staat

### 3.1 Wat verdwijnt

- Het uitgeklapte blok "Nieuw rolmodel" met de velden Naam en Omschrijving, inclusief het zaadje-icoon, de microfoontjes en het vinkje. Verwijder de component en alle code die het aanstuurt.
- De plus-knop in de kopregel. Er komt geen vervanging voor terug. Toevoegen gebeurt altijd via het zoekveld.
- Het idee van een sheet of apart scherm voor het toevoegen. Dat wordt niet gebouwd.

### 3.2 Wat blijft

- De tabs (Dag, Habits, Inspiratie, Maand), de Vandaag-kop met ‹ en ›, en de instellingen- en citaat-iconen.
- De zoekbalk "Zoek personen" met microfoon-icoon, op de plek direct onder de tabs.
- Het uitklap-icoon en het sorteer-icoon naast de zoekbalk.
- De lijst met personenkaarten en het bewerken van een bestaand rolmodel vanuit de kaart.

### 3.3 Het zoekgedrag

1. **Typen opent een dropdown** direct onder het zoekveld, net als bij het toevoegen van habits. De dropdown sluit wanneer het veld leeg is.
2. **Treffers** komen uit twee bronnen: de ingebouwde lijst van bekende personen (de seed-laag) en de personen die de gebruiker zelf al heeft toegevoegd.
3. **Vetgedrukte letters:** de getypte tekst wordt in de naam vetgedrukt, zoals in de habits-dropdown. Matchen op voornaam, achternaam en alias, ongevoelig voor hoofdletters en accenten.
4. **Per treffer** staat de naam, de rol met jaartallen (grijs, 13 px) en rechts één van twee dingen:
   - Staat de persoon al in de lijst: tekst "al in je lijst" met een vinkje, in kleur `#5F7F98`. De rij is niet klikbaar.
   - Staat de persoon er nog niet in: een "+" in kleur `#5F7F98` (36 px tikgebied). Tikken voegt toe.
5. **Geen treffer, of gewoon een nieuw persoon:** onderaan de dropdown staat een stippellijn met de tekst `Rolmodel toevoegen: "<getypte tekst>"`. Tikken voegt de getypte naam toe als nieuw rolmodel.
6. **Dubbele namen:** typ je een naam die al in de lijst staat (ongevoelig voor hoofdletters), dan verschijnt de rij "al in je lijst" in plaats van de stippellijn. Er wordt geen dubbel rolmodel aangemaakt.

### 3.4 Enter

- Enter voegt de eerste rij toe die nog niet in de lijst staat. Dat is de eerste "+"-treffer.
- Staat er geen enkele toevoegbare treffer, dan voegt Enter de getypte naam toe als nieuw rolmodel (zelfde als de stippellijn).
- Staat er niets in de dropdown en is het veld leeg, dan doet Enter niets.

### 3.5 Na het toevoegen

- Het rolmodel verschijnt in de lijst, onderaan, volgens de huidige sortering.
- Het zoekveld wordt leeg en blijft gefocust, zodat je direct de volgende kunt typen.
- De dropdown wordt ververst: de net toegevoegde persoon staat nu als "al in je lijst" met een vinkje.
- Bij een nieuw rolmodel: naam = de getypte tekst, rol = leeg, icoon = initialen op een neutrale achtergrond (`#E9E1D2`). Een lege rol krijgt in de kaart geen tekst; de gebruiker vult die later in via de kaart, zoals nu al kan.
- Een toegevoegd rolmodel krijgt rol en jaartallen mee uit de lijst.

### 3.6 Sluiten en annuleren

- **Escape** wist het zoekveld en sluit de dropdown.
- **Tikken buiten de dropdown** sluit de dropdown; de tekst blijft staan.
- Er is geen Annuleer-knop nodig, want er wordt niets opgeslagen voordat de gebruiker tikt of Enter drukt.

### 3.7 Ingebouwde lijst (seed-laag): aantal en samenstelling

**Eerste versie: 500 personen.** Dat is groot genoeg dat de meeste mensen die ze zoeken, een treffer krijgen, en klein genoeg om per taal goed na te lopen. Het aantal staat in één configuratiewaarde, zodat het later eenvoudig te wijzigen is.

Verdeling (richtlijn, geen harde eis):

| Categorie | Aantal |
|---|---|
| Wetenschap en techniek | 85 |
| Kunst, muziek en film | 100 |
| Literatuur, filosofie en denkers | 85 |
| Politiek, recht en maatschappij | 65 |
| Ondernemen en uitvinden | 50 |
| Sport | 50 |
| Religie, spiritualiteit en ethiek | 35 |
| Overig (zorg, onderwijs, bijzondere levensverhalen) | 30 |
| **Totaal** | **500** |

Daarnaast gelden deze regels:

- **Minstens 75 personen (15%) uit Nederland en Vlaanderen**, zodat de lijst ook aansluit bij de omgeving van de gebruiker.
- **Per persoon:** naam, geboorte- en sterfjaar (of "geboren [jaar]" voor levenden), een korte rol in alle vijf de talen van de app, en minimaal één alias (bijvoorbeeld achternaam of een bekende verkorte naam).
- **Alleen rollen die niet veranderen.** Geen actuele functies van levende personen; gebruik "geboren [jaar]" of een vaste rol zoals "schrijver".
- **Geen netwerk nodig.** De lijst zit in de app. Bijwerken gebeurt via een app-update, nooit via het internet.
- **Richtgetal opslag:** onder 250 KB voor alle 500 personen in vijf talen.

---

## 4. Stijl

| Onderdeel | Waarde |
|---|---|
| Focusrand van het zoekveld | 2 px, `#6F8FA3` |
| "+" en vinkje, "al in je lijst" | `#5F7F98` |
| Stippellijn van "Rolmodel toevoegen" | 1.5 px dashed, `#D8CFBD`, tekst `#2B2A27` |
| Dropdown | achtergrond `#FFFDF8`, rand 1 px `#DDD5C4`, radius 16 px, schaduw zacht |
| Naam in de dropdown | 16 px, vetgedrukte treffer |
| Rol in de dropdown | 13 px, `#6B665B` |

Gebruik de bestaande thema-variabelen voor achtergrond en tekst. Waar hierboven een hex staat, is dat de lichte modus. Controleer de donkere modus apart.

---

## 5. Toegankelijkheid

- Het zoekveld heeft een `aria-label` ("Zoek of typ een rolmodel").
- De dropdown is een `listbox`; elke rij is een `option`. Pijltjes omhoog en omlaag verplaatsen de markering, Enter kiest, Escape sluit.
- Elk "+"-knopje heeft een `aria-label` met de naam, bijvoorbeeld "Francis Darwin toevoegen".
- De stippellijn is een echte `button`, geen `div`.

---

## 6. Acceptatiecriteria

- [ ] Er staat geen formulier "Nieuw rolmodel" meer bovenaan de tab Inspiratie.
- [ ] Er is geen plus-knop in de kopregel.
- [ ] Typen in "Zoek personen" opent de dropdown met treffers uit de seed-laag én de eigen personen.
- [ ] De seed-laag bevat 500 personen, verdeeld volgens 3.7, met een rol in alle vijf de talen en minstens één alias per persoon.
- [ ] Personen die al in de lijst staan tonen "al in je lijst" met vinkje en zijn niet klikbaar.
- [ ] Tikken op "+" voegt het rolmodel toe met rol en jaartallen uit de lijst.
- [ ] Tikken op de stippellijn voegt de getypte naam toe als nieuw rolmodel met initialen als icoon.
- [ ] Enter volgt de regels uit 3.4.
- [ ] Na toevoegen: veld leeg, focus blijft, dropdown ververst.
- [ ] Een dubbele naam maakt geen tweede rolmodel aan.
- [ ] Escape en tikken buiten de dropdown werken zoals beschreven.
- [ ] De sorteer- en uitklap-iconen naast de zoekbalk werken als voorheen.
- [ ] Het bewerken van een bestaand rolmodel vanuit de kaart werkt als voorheen.

---

## 7. Niet doen

- Geen sheet, geen modal en geen apart scherm voor het toevoegen.
- Geen plus-knop in de kopregel, ook niet als lege-staat-knop.
- Geen online zoeken. Alle treffers komen uit de lokale lijst en de eigen personen.
- Geen verplichte rol: een rolmodel mag zonder rol worden opgeslagen.

---

## 8. Achtergronden per persoon en bijsnijden

**Referentie:** mockup "Leef vandaag als" op het canvas, schermen 1 tot en met 8 (persoonskaart ingeklapt en uitgeklapt, persoon bewerken, bijsnijden telefoon en computer).

### 8.1 Doel

Elke persoon kan vier eigen achtergronden krijgen: één per moment van de dag (Ochtend, Middag, Avond, Nacht). De gebruiker bepaalt zelf welk deel van de foto in het kader valt, per moment en per apparaat. Er wordt niets automatisch bijgesneden als de gebruiker dat niet heeft gekozen.

### 8.2 Persoonskaart: uitgeklapt, met schakelaar, achtergronden en habits

**Volgorde van boven naar beneden:**

1. **Header:** avatar, naam, rol. Rechts een statusicoon en een pijl.
2. **Schakelaar:** "Leef vandaag als [naam]", met een korte uitleg eronder.
3. **Achtergronden** (alleen als de schakelaar aan staat): de vier vakjes direct onder de schakelaar, met dezelfde linker inspringing als de habitkaarten.
4. **Habits:** het label "Habits", de habitkaarten en het zoekveld onderaan.

**Statusicoon.** Het theater-icoon is geen knop maar een statusindicator. Gevuld in groen als de persoon aan staat, omlijnd in grijs als hij uit staat. De bediening gebeurt alleen via de schakelaar, zodat het niet onduidelijk is wat het icoon doet. Het heeft een `aria-label` met de status.

**Pijl.** De pijl om in te klappen heeft een tikvlak van 44 px.

**Uit:** geen ring om de avatar, grijs statusicoon, geen achtergronden. De schakelaar staat uit met de tekst "Zet aan om je dag als [naam] te beleven". De habits staan direct onder de schakelaar.

**Aan:** groene ring om de avatar, groen gevulde statusicoon. De vier vakjes staan direct onder de schakelaar, elk met een label. Het huidige moment krijgt het label "· nu" en een groene ring. Onder de vakjes staat "Vergrendeld, wisselt mee met de tijd" met een slotje. Daarna komen de habits.
- **Geen achtergronden beschikbaar:** de schakelaar is uitgeschakeld (`aria-disabled`) met de tekst "Voor [naam] zijn nog geen achtergronden beschikbaar". Er verschijnt geen lege uitklap.
- Het masker-icoon en het woord "modus" vervallen. Het label is altijd "Leef vandaag als [naam]".
- Bij "geen achtergronden" verschijnen er geen vakjes, ook niet als de schakelaar uit staat.
- Het uitklappen laat de habits zien, ook als de schakelaar uit staat. De habitlijst begint dan direct onder de schakelaar.

### 8.3 Persoon bewerken: vier achtergrond-vakjes

- Het sheet is compact: Annuleer en Bewaar staan bovenin, Bewaar is groen en alleen actief als de naam is ingevuld.
- Naam en Rol staan als zichtbaar label boven het veld. Er zijn geen microfoon-iconen.
- Avatar: één regel met een "+"-cirkel of de foto, en één knop "Kies". Hint: vierkant, minimaal 512 × 512 px.
- Achtergronden: vier vakjes naast elkaar, Ochtend, Middag, Avond en Nacht. Elk vakje is optioneel en opent de bijsnijd-stap (8.4) na het kiezen van een foto. Er staat een hint: staand is het makkelijkst, minimaal 1080 px breed.
- Link "Eén foto voor alle momenten": kiest één foto en vult alle vier vakjes met dezelfde bron. Elk vakje krijgt daarna zijn eigen kader.
- Een leeg vakje valt terug op de standaardachtergrond van de app (volgorde: eigen persoon actief met foto, app-achtergrond uit Instellingen, standaard).

### 8.4 Bijsnijden: de gebruiker bepaalt het kader

**Foto-eisen.** Er is geen verplichte verhouding: liggend, staand of breedbeeld mag allemaal. Minimale breedte is 1080 px. Kleinere foto's worden wel toegestaan, met de waarschuwing "Deze foto is te klein voor scherp beeld".

**Kader per apparaat.**

- **Telefoon:** één staand kader in verhouding 9:20. Altijd zichtbaar, zonder schakelaar.
- **Tablet en computer:** een schakelaar "Telefoon | Computer" bovenaan. Op Computer staat een breedbeeld-kader in verhouding 16:9 over dezelfde foto. Het voorbeeld is breedbeeld.
- **Breakpoint:** de schakelaar verschijnt vanaf een schermbreedte van 768 px. Daaronder zie je alleen het telefoonkader. Bij het draaien van een tablet verandert de schakelaar mee; een eerder gekozen kader blijft bewaard.
- **Standaardtabblad bij openen:** Telefoon.

**Bediening.**

- Sleep het kader om het deel te kiezen. Op een computer kan ook met het muiswiel of de zoomregelaar worden ingezoomd (1.0 tot 3.0).
- Knop "Midden": zet het kader terug in het midden met zoom 1.0.
- Knop "Andere foto": opent de bestandskiezer.
- Op een computer kan een bestand direct op een moment-vakje worden gesleept, zonder de kiezer.
- Toetsenbord: pijltjes verplaatsen het kader 1 px, Shift met pijltjes 10 px, + en - zoomen.

**Voorbeeld.** Elk tabblad heeft een kleine preview van het resultaat: het telefoonvoorbeeld staand, het computervoorbeeld breed.

### 8.5 Bestaande foto's

- **Telefoonkader:** blijft zoals het is. Nieuwe foto's krijgen een telefoonkader op dezelfde manier.
- **Computerkader:** is nog niet gekozen. Tot de gebruiker er één keer op "Gebruik" heeft getikt in het tabblad Computer, toont de computer een automatisch midden-kader. In het tabblad Computer staat dan een melding: "Kies het deel voor breedbeeld".
- Er wordt nooit iets automatisch overschreven of opnieuw bijgesneden zonder dat de gebruiker er iets mee doet.

### 8.6 Opslag

- De originele foto wordt bewaard, zodat het kader later opnieuw gekozen kan worden.
- Per persoon en per moment worden twee uitsnedes opgeslagen als relatieve waarden tussen 0 en 1: `{ moment, bron, telefoon: { x, y, zoom }, computer: { x, y, zoom } }`.
- Er wordt geen bijgesneden kopie van de foto opgeslagen; de weergave gebruikt de uitsnede.
- Opslag is offline; er is geen netwerk nodig.

### 8.7 Acceptatiecriteria

- [ ] Persoonskaart: uit, aan en geen-achtergronden tonen de juiste staten (ring, statusicoon, thumbnails en schakelaar).
- [ ] Uitgeklapt toont in deze volgorde: header, schakelaar, achtergronden (alleen bij aan), habits en zoekveld.
- [ ] Het statusicoon is niet klikbaar; de schakelaar is de enige bediening voor "Leef vandaag als".
- [ ] De pijl om in te klappen heeft een tikvlak van 44 px.
- [ ] Het bewerk-sheet toont vier optionele vakjes; "Eén foto voor alle momenten" vult alle vier met dezelfde bron.
- [ ] Een lege slot valt terug op de standaardachtergrond.
- [ ] Telefoon toont alleen het staande kader; geen schakelaar.
- [ ] Vanaf 768 px verschijnt de schakelaar Telefoon | Computer; daaronder niet.
- [ ] Het breedbeeld-kader is 16:9 en blijft binnen de foto.
- [ ] Sleep, zoom, "Midden" en de toetsenbordbediening werken.
- [ ] Een kleinere foto dan 1080 px breed krijgt een waarschuwing, maar wordt wel opgeslagen.
- [ ] De originele foto blijft bewaard; er is geen bijgesneden kopie.
- [ ] Bestaande foto's houden hun telefoonkader; het computerkader krijgt de melding tot de gebruiker het kiest.

### 8.8 Niet doen

- Geen automatische detectie van gezichten of onderwerpen om het kader te kiezen.
- Geen bijsnijden of vervagen van de achtergrond zonder dat de gebruiker het kader heeft gezet.
- Geen aparte instelling voor het breedbeeld-kader in Instellingen; het hoort bij het bewerken van de persoon.
