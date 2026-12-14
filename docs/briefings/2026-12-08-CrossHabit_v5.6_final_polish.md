# CrossHabit v5.6 — Final Polish

> Opdracht voor Claude Code: haal de laatste schoonheidsfoutjes uit de Android-app **CrossHabit** en lever daarmee de definitieve **versie 5.6** op.

---

## 0. Werkwijze voor Claude Code

1. **Verken eerst de codebase.** Zoek de relevante schermen, composables/views, string-resources en het theme/typografie-bestand voordat je iets wijzigt.
2. **Werk per sectie** (A t/m H hieronder). Commit na elke sectie met een duidelijke message, bijv. `fix(maand): kalenders standaard zichtbaar`.
3. **Houd je aan bestaande patronen** (naamgeving, architectuur, themakleuren). Geen nieuwe libraries tenzij echt nodig.
4. **Alle teksten via string-resources** (NL + andere ondersteunde talen). Geen hardcoded strings.
5. **Verhoog de versie naar 5.6** (versionName; verhoog ook versionCode).
6. Loop aan het eind de **testchecklist (sectie 10)** door en meld wat je getest hebt en wat niet.
7. Staat er iets onduidelijk of dubbelzinnig in dit document? Kies de meest logische interpretatie, noteer die in je samenvatting en ga door (zie sectie 11 voor bekende aannames).

---

## 1. Overzicht per onderdeel

| # | Onderdeel | Aantal punten |
|---|-----------|---------------|
| A | Habit bewerken & Day (dagplanning) | 3 |
| B | Maand (kalenders, zoeken, iconen) | 6 |
| C | Inspiratie & Habits-tab | 4 |
| D | Typografie & weergave (compact/groot) | 4 |
| E | To do's | 2 |
| F | Settings (map-kleur, reset, taal) | 5 |
| G | Meldingen/toasts (globaal) | 5 |
| H | Tips-melding (groep uitklappen) | 1 |

---

## A. Habit bewerken & Day

### A1. Onbeperkt aantal tijden in "Habit bewerken"
- **Probleem:** Vanaf 9 toegevoegde tijden stopt de lijst ineens; er kunnen er niet meer bij.
- **Gewenst:** De tijdenlijst moet **scrollbaar** zijn en een willekeurig aantal tijden aankunnen.
- **Klaar als:** 20+ tijden toevoegen werkt, je kunt door de hele lijst scrollen en opslaan/bewerken/verwijderen blijft werken op elke positie.

### A2. Tijdswijziging na middernacht → volgende dag (Day)
- **Probleem:** Wijzig je in "Day" de tijd van een habit naar een tijdstip **na middernacht**, dan blijft de habit op de huidige dag staan.
- **Gewenst:** De habit komt op de **volgende dag** te staan.
- **Klaar als:** Tijd wijzigen naar bijv. 00:30 verplaatst de habit naar morgen.

### A3. Melding "1 uur uitstellen" rond middernacht → volgende dag
- **Probleem:** Wordt een habit-melding **1 uur uitgesteld** en valt de nieuwe tijd na middernacht (bijv. 23:40 + 1 uur), dan komt de habit op vandaag te staan.
- **Gewenst:** De habit komt op de **volgende dag** te staan.
- **Tip:** Gebruik bij A2 en A3 dezelfde datum/tijd-logica (één helperfunctie). Let op datumwissel, schrikkeldagen en tijdzone/zomertijd.
- **Klaar als:** Uitstellen om 23:30, 23:59 en 00:10 geeft telkens de juiste dag.

---

## B. Maand

### B1. Kalenders standaard zichtbaar
- **Probleem:** Zolang er nog geen habits zijn afgevinkt, zijn de kalenders **ingeklapt** (zeker bij eerste gebruik van de app).
- **Gewenst:** Kalenders zijn in "Maand" **altijd zichtbaar**, ook zonder afgevinkte habits.

### B2. Kalenders tijdelijk uitklappen bij zoeken
- **Gewenst:** Zodra de gebruiker zoekt, worden kalenders **tijdelijk uitgeklapt** (zodat zoekresultaten zichtbaar zijn). Na het wissen van de zoekopdracht keert de oorspronkelijke in-/uitklapstatus terug.

### B3. Zoekbalk + maandnaam terug naar boven
- **Probleem:** Als je in Maand zoekt, naar beneden scrolt en daarna weer op het zoekveld tikt, staat de zoekbalk niet meer bovenaan.
- **Gewenst:** Tik op het zoekveld → de lijst scrollt **vloeiend terug naar boven**, zodat **zoekbalk én maandnaam** weer bovenaan staan.

### B4. Categorie kiezen behoudt zoekbalk + maand bovenaan
- **Probleem:** Een categorie selecteren in het zoekveld van Maand laat de zoekbalk en maandnaam wegscrollen/verdwijnen.
- **Gewenst:** Na het kiezen van een categorie blijven **zoekbalk en maandnaam bovenaan** staan.
- **Tip:** B3 en B4 hangen samen; los het bij voorkeur met één scroll-/sticky-oplossing op.

### B5. Habit-icoon naast habitnaam
- **Gewenst:** Naast de habitnaam in Maand staat het **icoontje van die habit**. 

### B6. Zoekopdracht en weergave
- Controleer dat B1–B5 samen goed werken (zoeken + categorie + scrollen + uitklappen) zonder flikkeren of sprongen.

---

## C. Inspiratie & Habits-tab

### C1. Meerdere personen tegelijk uitklappen (Inspiratie)
- **Probleem:** Er kan maar **één** persoon tegelijk uitgeklapt zijn.
- **Gewenst:** Meerdere personen kunnen **tegelijk** uitgeklapt zijn; elk klapt onafhankelijk in/uit.

### C2. Melding "habit verwijderd uit personen" = 3 seconden
- **Gewenst:** Deze melding blijft precies **3 seconden** in beeld (zie ook sectie G).

### C3. Boekenstapel-icoon: groter vinkje, geen cirkel
- **Gewenst:** Wanneer een habit is toegevoegd aan **Habits**, toont het boekenstapel-icoon een **iets groter vinkje zonder cirkel eromheen in dezelfde kleur als het boekenicoon**.
- De **plus-knop onder het boekenstapel-icoon** mag ook **iets groter** worden. Houd de aanraakdoelen ≥ 48dp.

### C4. Taalbug: mapnaam blijft in oude taal (regressie sinds 5.5)
- **Probleem:** Habits uit de tab **Habits** worden aan de dagplanning toegevoegd in taal A. Wisselt de gebruiker daarna naar taal B, dan **blijft de mapnaam in taal A**.
- **Gewenst:** Mapnamen van standaard-/meegeleverde mappen volgen altijd de **huidige taal**.
- **Onderzoek:** Kijk wat er in 5.5 is veranderd (waarschijnlijk wordt de vertaalde naam opgeslagen in plaats van een sleutel/ID). Sla bij standaardmappen een **stabiele key** op en vertaal pas bij weergave. Door de gebruiker zelf hernoemde mappen blijven ongewijzigd.
- **Klaar als:** Toevoegen in NL → taal naar EN → mapnaam is Engels, en andersom.

---

## D. Typografie & weergave (compact / groot)

### D1. Noto Serif ("boekstijl") vervangen door het bestaande app-lettertype
- Het **boekstijl-lettertype (Noto Serif)** wordt in versie 5.6 **vervangen door het lettertype dat de rest van de app en de andere tabbladen al gebruikt**.
- **Voeg geen nieuw fontbestand toe.** Zoek in het theme/typografiebestand en in `res/font/` welk lettertype de rest van de app gebruikt voor gewone tekst (controleer dit in de code) en hergebruik **exact dezelfde font family en gewichten**.
- Verwijder daarna alle verwijzingen naar **Noto Serif** (theme, keuzelogica, instellingen, previews) en het ongebruikte fontbestand uit het project.
- **Bestaande gebruikers:** wie eerder voor het boekstijl-lettertype koos, krijgt automatisch het nieuwe app-lettertype (geen crash, geen lege keuze). Migreer de opgeslagen instelling indien nodig.
- **Klaar als:** er in de hele app nog maar twee lettertypen kiesbaar zijn (het app-lettertype en het handschrift) en nergens meer een serif-lettertype verschijnt.

### D2. Visueel gelijke grootte bij handschrift en app-lettertype
- **Probleem:** Bij wisselen tussen **compact** en **groot** lijken het app-lettertype (dat Noto Serif vervangt) en het handschriftfont niet even groot.
- **Gewenst:** Beide fonts lijken **visueel even groot** (let op x-hoogte, niet alleen sp-waarde).
  - Handschrift mag in **groot**-modus **iets groter** worden.
  - Het app-lettertype moet daar **in verhouding** ongeveer even groot uitkomen als het handschrift.
- **Aanpak:** Definieer per font een **schaalfactor** op één centrale plek in het theme en gebruik die overal.

### D3. Knoppen "Lettertype dagwandeling"
- **Probleem:** De tekst past niet altijd in de knop; knoppen zijn verschillend van grootte.
- **Gewenst:**
  - Tekst past **altijd binnen de knop** (bij alle talen, compact én groot).
  - De knop voor het gewone lettertype is **even groot** als de knop voor het handgeschreven lettertype, en andersom (bijv. gelijke breedte via `weight(1f)` en dezelfde hoogte).
  - Het woord **"boekstijl"** verdwijnt uit het label.

### D4. Controleer alle schermen op consistentie
- Loop na D1–D3 alle schermen langs in compact en groot: geen afgekapte tekst, geen overlap.

---

## E. To do's

### E1. Tekstgrootte to-dolijst = habittekst
- **Probleem:** De tekst in de to-dolijst is niet altijd even groot als de habittekst.
- **Gewenst:** To-dotekst gebruikt **dezelfde grootte/stijl** als de habittekst op dat moment.

### E2. To do's volgen compact/groot
- **Probleem:** De tekstgrootte van "To do's" past niet altijd mee bij wisselen tussen compact en groot.
- **Gewenst:** Direct en altijd mee-schalend, in beide richtingen (compact → groot én groot → compact), zonder app-herstart.
- Geldt voor de kop, de lijsttekst en eventuele invoerveld/placeholder.

### E3. Hindeloopen-blauwe "+"-knop voor to do's toevoegen
- **Gewenst:** Rond de blauwe **+**-knop komt **geen cirkel**.
- **Ingeklapt:** Wanneer de to-dolijst (taken) **ingeklapt** is, moet het **cirkeltje** toch zichtbaar blijven. (Zie interpretatie in sectie 11.)

---

## F. Settings

### F1. Map-/folderkleur: 19 pastelkleuren
- **Gewenst:** Bij "folderkleur wijzigen" kan de gebruiker kiezen uit **19 pastelkleuren**.
- Maak een nette, overzichtelijke kleurkiezer (raster) waarin de huidige kleur is gemarkeerd. Kleuren moeten goed leesbaar zijn met de tekst erbovenop, in licht én donker thema.
- Bestaande gekozen kleuren van gebruikers mogen niet kapotgaan.

### F2. Kop "Standaard inhoud" → "Herstel en reset"
- Hernoem de kop **"Standaard inhoud"** naar **"Herstel en reset"** (in alle talen).

### F3. Nieuwe knop: "Reset to default"
- **Plaats:** Onderaan de settings, **onder** de knop "Herstel standaardinhoud".
- **Functie:** Zet **alles** terug naar de staat van de app bij het **allereerste gebruik** (instellingen, thema, lettertype, mappen, habits, to do's, enz.).
- **Bevestiging:** Verplichte waarschuwingsdialoog **vóór** het uitvoeren:
  - Bovenaan een **geel waarschuwingsbordje met uitroepteken** (⚠️-stijl; gebruik een passend vector-icoon, geen emoji).
  - Duidelijke uitleg wat er gebeurt en dat het **niet ongedaan gemaakt** kan worden.
  - Knoppen: **Annuleren** (standaard/veilig) en **Resetten** (visueel als destructief gemarkeerd).
- Na bevestiging: voer de reset uit, toon een korte bevestigingsmelding en start op het beginscherm zoals bij eerste gebruik (inclusief eventuele onboarding/tips, zie H1).

### F4. Tekst "Herstel standaardinhoud"-melding
- **Gewenst:** Verwijder de woorden **"je Habits"** uit de tekst van de melding/dialoog bij "standaardinhoud herstellen"; dat staat er al op een andere manier in.
- Controleer dat de zin daarna grammaticaal klopt (in alle talen).

### F5. Taalbug
- Zie **C4** (mapnaam blijft in oude taal).

---

## G. Meldingen / toasts (globaal)

Maak **één centrale meldingscomponent** (of pas de bestaande aan) zodat alle meldingen zich hetzelfde gedragen.

### G1. Algemeen gedrag voor álle meldingen
- Meldingen **faden in** en **faden uit**.
- Verdwijnen **vloeiend**; de interface eronder/eromheen maakt **soepel weer ruimte** (geen plotselinge sprong). Gebruik hetzelfde veerachtige gevoel als de **quote-knop** die terugveert na indrukken/inklappen.
- Geldt voor meldingen zoals toegevoegd, verwijderd, hersteld, enz.

### G2. Duur per melding

| Melding | Duur |
|---------|------|
| Regenboogmodus aan/uit | **2 seconden** |
| Habit verwijderd uit personen | **3 seconden** |
| Toegevoegd aan habitbibliotheek | **3 seconden** |
| Overige meldingen | **3 seconden** |

### G3. Regenboogmodus-melding
- **Aanzetten:** melding **infade**, layout maakt vloeiend ruimte.
- **Uitzetten:** melding **wegfade**, layout schuift vloeiend terug naar de plek waar de melding zat.
- Zichtbaar: **2 seconden**.

### G4. Melding "toegevoegd aan habitbibliotheek"
- Duur **3 seconden** en **ronder hoekjes** (grotere corner radius, consistent met andere afgeronde elementen in de app).
- Alle meldingen die onderin zichtbaar zijn moeten iets rondere hoekjes krijgen.

### G5. Technische tips
- Gebruik bijv. `AnimatedVisibility` met `fadeIn() + expandVertically()` / `fadeOut() + shrinkVertically()` (Compose) of een gelijkwaardige animatie als de app geen Compose gebruikt.
- Annuleer een lopende timer als er een nieuwe melding komt, zodat meldingen niet over elkaar heen vallen of te vroeg verdwijnen.
- Respecteer systeeminstelling "animaties uit" (korte of geen animatie).

---

## H. Tips-melding (uitklappen van groepen)

### H1. Melding "Tik op een kop om de groep uit te klappen …"
- **Gewenst:** De melding **verdwijnt definitief** zodra de gebruiker voor de **tweede keer** een van deze acties doet:
  - een **habit slepen**,
  - een **groep slepen**,
  - een **groep in- of uitklappen**.
- Bewaar de teller/het "gezien"-vlag persistent. Een **Reset to default** (F3) zet dit weer terug naar beginstand.

---

## 10. Testchecklist (voor oplevering)

**Algemeen**
- [ ] App start schoon op; versie toont 5.6.
- [ ] Alles werkt in **compact** én **groot**, in **licht** én **donker** thema.
- [ ] Alles werkt in alle ondersteunde **talen** (let op lange teksten).

**Per punt**
- [ ] A1: 20+ tijden toevoegen en scrollen werkt.
- [ ] A2/A3: tijd na middernacht en 1 uur uitstellen rond 23:xx → volgende dag.
- [ ] B1–B6: kalenders zichtbaar; zoeken klapt open; zoekveld terug naar boven; categorie behoudt header; icoon naast habitnaam.
- [ ] C1: meerdere personen tegelijk open.
- [ ] C2/G2: verwijdermelding 3 s.
- [ ] C3: vinkje zonder cirkel, grotere plus.
- [ ] C4: mapnaam volgt taalwissel.
- [ ] D1–D4: Noto Serif volledig weg, bestaand app-lettertype actief (geen nieuw fontbestand), visueel gelijk aan handschrift; knoppen even groot; "boekstijl" weg; oude keuze van gebruikers wordt netjes gemigreerd.
- [ ] E1–E3: to-dotekst schaalt mee en is gelijk aan habittekst; "+" zonder cirkel; cirkeltje zichtbaar bij ingeklapt.
- [ ] F1: 19 pastelkleuren kiesbaar.
- [ ] F2–F4: kop "Herstel en reset"; reset-knop met geel waarschuwingsbordje; "je Habits" weg.
- [ ] G1–G5: in/uitfade, vloeiend ruimte maken, juiste duur, ronde hoekjes.
- [ ] H1: tips-melding verdwijnt na 2e actie.
- [ ] Reset to default zet echt alles terug (incl. H1-teller).

---

## 11. Aannames & open punten (noteer wat je gekozen hebt)

1. **Lettertype:** Er komt **geen nieuw lettertype** bij. Noto Serif wordt vervangen door het lettertype dat de rest van de app al gebruikt. Bepaal in de code welk lettertype dat is (bijv. DM Sans of Manrope) en meld in je samenvatting welk font je hebt gekozen. Zijn er meerdere kandidaten, kies dan het font dat in de meeste tabbladen voor gewone tekst wordt gebruikt.
2. **E3 (cirkel bij "+"):** Geïnterpreteerd als: de **cirkel rondom de blauwe +-knop verdwijnt**, maar wanneer de to-dolijst **ingeklapt** is, blijft het **cirkeltje** (de to-do-indicator/checkbox-cirkel) **zichtbaar**. Pas aan als de bedoeling anders blijkt.
3. **"Lettertype dagwandeling":** Opgevat als de lettertype-keuzeknoppen in de betreffende settings-sectie/schermpagina. Zoek de juiste plek in de code.
4. **Overige meldingsduur:** Niet genoemd = ongewijzigd laten.
5. **Reset to default:** "Eerste gebruik" betekent ook dat tips/onboarding weer verschijnen.

---

## 12. Definition of Done

- Alle punten A1 t/m H1 zijn verwerkt en afgevinkt in sectie 10.
- Versie is **5.6**.
- Geen nieuwe crashes, lint-fouten of hardcoded strings.
- Korte samenvatting van wijzigingen + gemaakte aannames (sectie 11) in de eindrapportage.
