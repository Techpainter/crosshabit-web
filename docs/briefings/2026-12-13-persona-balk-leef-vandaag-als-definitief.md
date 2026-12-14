# Specificatie: Leef vandaag als-balk

Deze specificatie vervangt de eerdere versies (persona-balk-avatar, v2 t/m v5). Ze beschrijft de balk bovenaan de Dag-tab. Er zijn twee versies: Android (Jetpack Compose) en web (CSS). Gebruik de versie van het platform waar je aan werkt.

De achtergrond van de Dag-tab, de activeringsknop en de overige bovenbalk staan in implementatiebriefing-habit-app.md.

## 0. Beslissingen vóór implementatie

| Onderwerp | Voorstel | Status |
|---|---|---|
| Label van de terugkeerknop (Dag-tab) | "Mezelf", op één regel | Vastgelegd |
| Lettertype | DM Serif Display Italic | Te bevestigen |

Het label van de knop wordt in de hele app gelijk gehouden. Vervang alle andere varianten, zoals "Mijn schema", door het gekozen label.

## 1. Overzicht

De balk toont welke persoon je deze dag volgt. Hij bevat een ronde avatar van die persoon, de tekst "Leef vandaag als" met de naam, en een knop om terug te gaan naar je eigen planning.

Van achter naar voren:

1. **Balk:** 64dp hoog, afgeronde hoeken, blauwgrijze achtergrond.
2. **Tekst en knop:** in de balk, rechts van de avatar.
3. **Avatar:** 80dp cirkel, verticaal gecentreerd op de balk. Hij steekt 8dp boven en onder de balk uit.

Er is geen theatericoon in de balk.

De kleuren van de rest van de app blijven zoals ze zijn. De kleuren van de balk zijn vast.

De balk verschijnt alleen wanneer een persoon actief is. Een persoon activeer je met het theatericoon op de persoon-kaart in de tab Personen. De balk verschijnt daarna op de Dag-tab, met de knop "Mezelf" die de eigen planning herstelt (zie implementatiebriefing-habit-app.md, sectie 3).

## 2. Afmetingen en positie

| Onderdeel | Maat | Positie |
|---|---|---|
| Balk | 64dp hoog, volledige breedte | Container met 8dp marge boven en onder |
| Balk hoekradius | 14dp, alle vier hoeken | |
| Avatar | 80dp cirkel | 16dp vanaf de linkerrand, verticaal gecentreerd op de balk |
| Tekst | 15sp, lineHeight 20sp (web: 15px / 1.3) | 104dp vanaf de linkerrand |
| Knop | ongeveer 36dp hoog | Rechts, 10dp rechter marge, verticaal gecentreerd |

De maten zijn schattingen op basis van screenshots. Meet ze na op het toestel of in de browser.

## 3. Kleuren

| Naam | Waarde | Gebruik |
|---|---|---|
| BarBlue | #7D93A6 op 24% dekking | Achtergrond van de balk |
| BarText | #2F4A60 | Tekst, tekst van de knop, chevron |
| Wit | #FFFFFF | Rand van de knop |
| Glass | wit op 32% dekking (`0x52FFFFFF`) | Vulling van de knop |

De waarden zijn benaderd. Pak de exacte kleuren met een pipet op de screenshots.

**Donkere modus:** nog niet vastgelegd. Kies voor de donkere modus een lichtere BarText, zodat de tekst leesbaar blijft op de blauwgrijze balk.

## 4. Avatar

- **Bestanden:** transparante afbeeldingen met een alfakanaal. Verwijder de witte achtergrond van de illustratie. Vierkant, 512 × 512 px, het motief in het midden, gelijke marges voor alle avatars.
- **Naamgeving:** `avatar_<persoon>.webp`, bijvoorbeeld `avatar_dali.webp`. Android: `res/drawable-nodpi/`. Web: `/assets/personen/`.
- **Stijl:** alle avatars in dezelfde stijl, met het gezicht op ongeveer dezelfde plek en grootte. Dan verspringt de balk niet bij het wisselen van persoon.
- **Vorm:** cirkel. Er is **geen rand**: de verf van de illustratie vormt zelf de rand.
- **Geen verloop:** de avatar is een volle ronde cirkel. Het verloop naar rechts uit de eerdere versie (v2) is vervallen.
- **Dekking:** standaard 100%. Stel per avatar een lagere waarde in als een illustratie te opvallend is.
- **Geen avatar beschikbaar:** toon de balk met alleen de tekst. Gebruik geen witte of lege cirkel.

## 5. Theatericoon (vervallen)

- De balk heeft geen theatericoon. Gebruik het niet, ook niet elders in het dagoverzicht.
- Verwijder de resource `ic_theater` uit het project als die alleen hiervoor werd gebruikt.

## 6. Tekst

- Eerste regel: "Leef vandaag als". Tweede regel: de naam van de persoon.
- Lettertype: cursieve serif, zie sectie 0.
- Installatie Android: plaats het bestand als `res/font/dm_serif_display_italic.ttf` en definieer `val QuoteFont = FontFamily(Font(R.font.dm_serif_display_italic, FontWeight.Normal, FontStyle.Italic))`.
- Installatie web: laad het lettertype lokaal. Gebruik geen externe download zonder goedkeuring.
- Startpunt: 104dp vanaf de linkerrand van de balk.
- De tekst mag over meerdere regels breken, maar schuift niet onder de knop.
- Lange namen: laat de tekst afbreken. Blijft het te krap, verklein de tekst naar 14sp. Verklein de knop alleen als het echt niet anders kan.

## 7. Knop

- Vulling: wit op 32% dekking (`0x52FFFFFF`).
- Rand: 1dp, wit.
- Hoekradius: 14dp.
- Binnenmarge: 10dp horizontaal, 8dp verticaal.
- Tekst: het gekozen label (sectie 0), BarText, 14sp, cursieve serif.
- Chevron rechts van de tekst, 16dp, BarText, met 5dp ruimte.
- Gedrag: tikken schakelt terug naar de eigen planning. De balk verdwijnt met een fade van ongeveer 300ms.

## 8. Datamodel

```kotlin
data class PersonaAvatar(
    @DrawableRes val res: Int,
    val alpha: Float = 1f
)

data class PersonaUi(val name: String, val avatar: PersonaAvatar?)
```

Web: een persoon heeft een `avatarUrl` en een `avatarAlpha` (standaard 1).

De avatar wordt uit het persoonsrecord gelezen en niet gekopieerd. Als een gebruiker de avatar van een actieve persoon wijzigt, werkt de balk daardoor direct bij, met de overgang uit sectie 9.

De naam in de balk (`name`) is de weergavenaam: de achternaam voor standaardpersonen, de voornaam voor nieuwe personen (zie implementatiebriefing-habit-app.md, sectie 2.1).

## 9. Wisselen van persoon

Het wisselen gaat in drie stappen:

1. **Staat:** het scherm houdt één waarde bij, de gekozen `PersonaUi`. Wisselen van persoon is het vervangen van die waarde.
2. **Vast:** de balk, de maten en de knop veranderen niet. Ze staan op vaste posities met vaste afmetingen.
3. **Wisselend:** alleen de avatar en de naam wisselen. Ze vervagen van de oude naar de nieuwe persoon in ongeveer 300ms.

Omdat de maten vast zijn, verspringt er niets. De avatar blijft op 16dp vanaf de linkerrand, de tekst begint altijd op 104dp.

- Gebruik een `Crossfade` (Android) of twee gestapelde afbeeldingen met een `opacity`-transitie (web).
- Zonder avatar: de cirkel verdwijnt en alleen de tekst blijft.
- De avatars moeten van tevoren beschikbaar zijn. Laad ze niet tijdens de overgang, zodat die soepel blijft.
- Bij "Mezelf" (persoon wordt leeg) verdwijnt de hele balk met een fade. Dat is een andere animatie dan het wisselen van persoon.

## 10. Android: Compose

```kotlin
@Composable
fun PersonaBar(
    persona: PersonaUi,
    onMySchedule: () -> Unit,
    modifier: Modifier = Modifier
) {
    Box(modifier.fillMaxWidth().padding(vertical = 8.dp)) {
        Box(
            Modifier
                .fillMaxWidth()
                .height(64.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(BarBlue.copy(alpha = 0.24f))
        ) {
            PersonaSwap(persona)
            Row(
                Modifier
                    .fillMaxSize()
                    .padding(end = 10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Spacer(Modifier.weight(1f))
                Row(
                    Modifier
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0x52FFFFFF))
                        .border(BorderStroke(1.dp, Color.White), RoundedCornerShape(14.dp))
                        .clickable(onClick = onMySchedule)
                        .padding(horizontal = 10.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        "Mezelf",
                        style = TextStyle(fontFamily = QuoteFont, fontStyle = FontStyle.Italic, fontSize = 14.sp, color = BarText)
                    )
                    Spacer(Modifier.width(5.dp))
                    Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, null, tint = BarText, modifier = Modifier.size(16.dp))
                }
            }
        }
    }
}

@Composable
fun PersonaSwap(persona: PersonaUi) {
    Crossfade(
        targetState = persona,
        animationSpec = tween(durationMillis = 300),
        label = "persona"
    ) { p ->
        Box(Modifier.fillMaxSize()) {
            if (p.avatar != null) {
                Image(
                    painter = painterResource(p.avatar.res),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 16.dp)
                        .size(80.dp)
                        .graphicsLayer { alpha = p.avatar.alpha }
                        .clip(CircleShape)
                )
            }
            Text(
                text = "Leef vandaag als\n${p.name}",
                modifier = Modifier
                    .align(Alignment.CenterStart)
                    .padding(start = 104.dp, end = 120.dp),
                style = TextStyle(
                    fontFamily = QuoteFont,
                    fontStyle = FontStyle.Italic,
                    fontSize = 15.sp,
                    lineHeight = 20.sp,
                    color = BarText
                )
            )
        }
    }
}
```

Let op:
- De `end = 120.dp` in `PersonaSwap` reserveert ruimte voor de knop, die nu op twee regels staat. Meet de knop na en pas dit getal aan. Bij een lange naam kan de tekst anders te krap worden.
- De volgorde van de lagen is: balk, tekst en knop, avatar (in `PersonaSwap`).
- De container heeft geen `clip`, anders wordt de avatar afgesneden. De clip zit op de balk zelf.

## 11. Web: CSS

```css
.persona-bar-wrap {
  position: relative;
  margin: 8px 0;
}

.persona-bar {
  position: relative;
  height: 64px;
  border-radius: 14px;
  background: rgb(125 147 166 / 24%);
  display: flex;
  align-items: center;
}

.persona-avatar {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  transition: opacity 300ms ease;
  pointer-events: none;
}

.persona-text {
  position: absolute;
  left: 104px;
  right: 120px;
  top: 50%;
  transform: translateY(-50%);
  font-family: "DM Serif Display", serif;
  font-style: italic;
  font-size: 15px;
  line-height: 1.3;
  color: #2f4a60;
}

.persona-btn {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 8px 10px;
  border: 1px solid #ffffff;
  border-radius: 14px;
  background: rgb(255 255 255 / 32%);
  color: #2f4a60;
  font-family: "DM Serif Display", serif;
  font-style: italic;
  font-size: 14px;
  white-space: nowrap;
  cursor: pointer;
}

@media (prefers-reduced-motion: reduce) {
  .persona-avatar {
    transition: none;
  }
}
```

Web-opmerkingen:
- De balk heeft geen `overflow: hidden`, anders wordt de avatar afgesneden. De afronding van de balk werkt zonder dat.
- Het wisselen van persoon: laat twee `<img>`-elementen op dezelfde plek staan en wissel de `opacity` af, of wissel de `src` met een korte transitie.
- Gebruik `object-fit: cover` voor de avatar, niet `background-image`, zodat de afbeelding goed scherpt.
- Zorg voor `alt=""` op de avatar, omdat die decoratief is.

## 12. Niet veranderen

- De kleuren van de rest van de app, de tabs en de lijsten.
- De werking van de planning, afvinken en percentages.
- De achtergrond van de Dag-tab. Die staat in implementatiebriefing-habit-app.md, sectie 2.

## 13. Controle na implementatie

1. De avatar is 80dp en gecentreerd op de balk, en steekt 8dp boven en onder de balk uit.
2. De avatar is een volledige cirkel en wordt niet afgesneden.
3. Er staat geen theatericoon in de balk.
4. De tekst "Leef vandaag als" staat naast de avatar, niet erop.
5. Lange namen breken netjes af en schuiven niet onder de knop.
6. "Mezelf" keert terug naar de eigen planning, en de balk verdwijnt met een fade.
7. Zonder avatar verschijnt geen lege of witte cirkel.
8. Balk en tekst zijn leesbaar in de lichte en de donkere modus.
9. Het wisselen van persoon gaat soepel, en de balk verspringt niet.
10. Met "prefers-reduced-motion" gebeurt er geen animatie.

## 14. Openstaande punten

- Donkere modus: de exacte kleuren van BarText en de balk moeten nog worden vastgelegd.
- Exacte kleuren en maten: meten op de screenshots of in de ontwerpbestanden.
- Rechten: de avatars zijn illustraties van bestaande personen. Controleer of je de rechten hebt om ze in de app te gebruiken, zeker als de app wordt gepubliceerd.
