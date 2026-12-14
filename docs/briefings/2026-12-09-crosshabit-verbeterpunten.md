# Verbeterpunten CrossHabit webversie

Live versie: https://tkelder.github.io/crosshabit-web/

Deze briefing is bedoeld als werklijst. Per onderdeel staat wat er nu gebeurt, wat er moet gebeuren en hoe je weet dat het klaar is.

---

## 1. Gewoonte toevoegen met Enter

**Nu:** In "New habits" vul je de naam in, maar je moet daarna op de knop klikken om de gewoonte toe te voegen.

**Gewenst:** Enter voegt de gewoonte direct toe. Dit geldt op alle plekken waar nu een invoerveld met knop staat:

- "New habits" (tab Habits)
- "Add a habit" (tab Inspiratie)
- "Add habits" (tab Habits)

**Klaar als:** Op elk van de drie plekken voegt Enter de gewoonte toe, het veld wordt daarna leeg, en er verandert verder niets.

---

## 2. Tijd instellen bij het bewerken van een gewoonte

**Nu:** Bij het bewerken van een gewoonte kun je geen tijd instellen.

**Gewenst:** In het bewerkscherm kan de gebruiker een of meer tijden toevoegen, wijzigen en verwijderen. Dubbele tijden zijn toegestaan. Lege tijden niet.

**Bekende problemen met de tijdkiezer:**

- In Chrome werkt de tijdkiezer.
- In Firefox op de computer werkt hij niet. Klikken op een cijfer doet niets.
- In Vivaldi op Android werkt hij ook niet. Klikken op een cijfer doet niets.

**Klaar als:** De tijdkiezer werkt in Chrome, Firefox (desktop) en Vivaldi (Android). Als dat met de native `<input type="time">` niet lukt, gebruik dan een eigen tijdkiezer of een gewone tekstinvoer met validatie (HH:MM).

---

## 3. Label "In Dag"

**Nu:** Op één plek staat "In dag" met kleine d.

**Gewenst:** "In Dag", met hoofdletter D, zodat het overeenkomt met de tabnaam.

**Klaar als:** Op alle plekken waar het label staat, staat "In Dag".

---

## 4. Middelpunt in metadata

**Nu:** Het middelpunt bij "In Habits" is dikker dan het middelpuntje na de tijdsindicatie in de tab Inspiratie.

**Gewenst:** Alle middelpunten in metadata zijn even klein, zelfde teken, zelfde lettergrootte en gewicht.

**Klaar als:** Naast elkaar gezet zien de middelpunten er identiek uit, op alle tabs.

---

## 5. Zoeken in de tab Personen

**Nu:** Als je zoekt, wordt de persoon niet uitgeklapt getoond.

**Gewenst:** Na zoeken is het resultaat uitgeklapt, zodat je meteen de inhoud ziet.

**Klaar als:** Een zoekresultaat in Personen opent direct uitgeklapt.

---

## 6. Knop "Delen" bij importeren/exporteren

**Nu:** De knop "Delen" doet hetzelfde als "Exporteren". Dat is dubbelop.

**Gewenst:** "Delen" opent het deelmenu van het besturingssysteem, zodat je bijvoorbeeld via Signal kunt delen. Gebruik daarvoor de Web Share API (`navigator.share`). Als die niet beschikbaar is, verberg de knop of toon hem uitgeschakeld, zodat er geen dubbele functie ontstaat.

**Klaar als:** "Delen" opent een deelmenu op apparaten die dat ondersteunen. "Exporteren" slaat alleen een bestand op.

---

## 7. Geluid bij doorstrepen

**Nu:** Het geluid bij doorstrepen klinkt niet als een pen.

**Gewenst:** Een korte geluidseffect die lijkt op een penstreek op papier. Bijvoorbeeld een kort, zacht geluid met wat ruis of schuren, zonder hard klikken.

**Klaar als:** Het geluid past bij een penstreek, en is zacht genoeg om niet storend te zijn. Het is uit te zetten.

---

## 8. Automatisch gegenereerde tekst bij "Doel"

**Nu:** Het veld heet "Doel", maar de gegenereerde tekst beschrijft een moment, bijvoorbeeld "Bij de lunch of het avondeten". Dat past niet bij het label.

**Gewenst:** De gegenereerde tekst beschrijft een doel, zodat de inhoud overal aansluit bij het label "Doel". Het veld moet "Doel" blijven heten.

**Voorbeeld:**

- Habit: Eet iets groens.
- Doel: Dagelijks minimaal één portie groenten eten.

**Richtlijnen voor de tekst:**

- Begin met wat de gebruiker wil bereiken, niet met een moment of tijdstip.
- Maak het concreet en meetbaar waar mogelijk (bijvoorbeeld "minimaal", "elke dag", "drie keer per week").
- Houd het kort, één zin.
- Gebruik geen tijdstip als inhoud van het doel. Tijdstippen horen bij de herinneringen, niet bij het doel.

**Doel van deze aanpassing:** Mensen moeten beter begrijpen wat ze in het veld "Doel" kunnen schrijven.

**Klaar als:** Alle gegenereerde teksten beschrijven een doel en geen moment. Een steekproef van tien gewoonten laat zien dat de teksten daarbij passen.

---

## 9. Zoeken in Personen (herhaling)

Zie punt 5. Dit is een aparte check tijdens het testen.

---

## 10. Android project: beige ruimte bovenin

**Nu:** In het Android project zit bovenin een beige ruimte van ongeveer een halve centimeter die er niet hoort.

**Gewenst:** Die ruimte is weg, zodat de bovenkant van het scherm aansluit op de rest van de app.

**Waarschijnlijke oorzaak:** Vaak een statusbalk- of safe-area-inset die dubbel wordt toegepast, of een achtergrondkleur van de root-view die niet met het thema overeenkomt. Controleer eerst de padding of insets van de bovenste container.

**Klaar als:** Op het Android project is er geen beige strook meer boven het scherm, op zowel lichte als donkere modus.

---

## 11. Samenwerking Android project

De volgende punten kunnen ook in het Android project worden uitgevoerd. Mogelijk door de samenwerkingspartner, deze week, als die er tijd voor heeft:

- Punt 1: Enter voegt een gewoonte toe
- Punt 3: Label "In Dag"
- Punt 4: Middelpunt in metadata
- Punt 5: Zoeken in de tab Personen
- Punt 6: Knop "Delen" versus "Exporteren"
- Punt 8: Gegenereerde tekst bij "Doel"
- Punt 9: Zoeken in Personen (herhaling, zie punt 5)
- Punt 10: Beige ruimte bovenin

Punt 2 (tijdkiezer), en punt 7 (geluid) zijn niet opgenomen. Punt 2 heeft browserproblemen die voor de webversie gelden, en het geluid is niet voor Android gevraagd.

**Aandachtspunt:** Stem af welke punten in welk project worden gedaan, zodat ze niet dubbel worden gebouwd. Zet de gedeelde teksten (zoals de gegenereerde doelteksten) op één plek, bijvoorbeeld in een gedeeld bestand, zodat web en Android hetzelfde tonen.

---

## Volgorde (advies)

1. Labelfixes (punt 3 en 4): snel en laag risico.
2. Enter toevoegen (punt 1).
3. Tijdkiezer en tijd bij bewerken (punt 2): bevat browserproblemen, dus daarna testen in Chrome, Firefox en Vivaldi.
4. Zoeken in Personen (punt 5).
5. Delen versus exporteren (punt 6).
6. Geluid (punt 7).
7. Gegenereerde doelteksten (punt 8): kan los van de rest.

## Testen

- Browsers: Chrome (desktop), Firefox (desktop), Vivaldi (Android).
- Per punt een korte handmatige test, plus de volgende controles:
  - Enter werkt op alle drie de invoervelden.
  - De tijdkiezer reageert op klikken in alle drie browsers.
  - "In Dag" en de middelpunten zijn overal gelijk.
  - Zoekresultaten in Personen zijn uitgeklapt.
  - "Delen" opent een menu, "Exporteren" slaat een bestand op.
  - Doelteksten zijn steeds een doel, geen moment.
