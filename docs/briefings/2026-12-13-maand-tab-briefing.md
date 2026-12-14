# Briefing: Maand-tab opnieuw opmaken (CrossHabit)

## Doel

De Maand-tab moet qua opbouw en gedrag overeenkomen met de goedgekeurde mockup. Drie dingen zijn belangrijk:

1. De kalender heeft precies dezelfde totale breedte als nu. Hij wordt niet breder.
2. De dagcellen zijn breder dan hoog (ongeveer 1,4 : 1), in plaats van vierkant.
3. Elke habit krijgt de kleur van zijn map, en de legenda verklaart alleen de statussen.

De kleuren van de app-interface (achtergrond, tekst, randen, knoppen, thema) blijven zoals ze nu zijn, ook in de donkere modus. Alleen de mapkleuren komen uit het bestaande mapveld van de habit.

Pas de termen aan als de app geen Jetpack Compose gebruikt (bijvoorbeeld XML-layouts). Het idee blijft hetzelfde.

## 1. Kalenderformaat (belangrijkste punt)

- Lees eerst de huidige kolombreedte en de huidige totale breedte van de kalender uit de bestaande code. Gebruik die waarden. Hardcode geen getallen die je niet hebt gecontroleerd.
- De grid krijgt een **vaste** totale breedte. Gebruik geen `fillMaxWidth`, `match_parent` of `weight(1f)` voor de kolommen van de kalender. De kalender staat gecentreerd in de kaart.
- Kolombreedte blijft gelijk aan nu. De kolommen krijgen een gelijke breedte, met 4dp tussen de cellen.
- Celhoogte = 0,7 × kolombreedte. Gebruik een vaste hoogte, geen `aspectRatio` en geen `wrapContentHeight` die de cel vierkant maakt.
- Veiligheid voor kleine schermen: kolombreedte = `min(huidige kolombreedte, (beschikbare breedte − 24dp) / 7)`. De kalender mag nooit buiten de kaart vallen.
- Hoeken van de cel: 9dp.

Referentie (Jetpack Compose):

```kotlin
val gap = 4.dp
val maxCell = /* huidige kolombreedte uit de bestaande code */
Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
    BoxWithConstraints {
        val cell = minOf(maxCell, (maxWidth - 24.dp - gap * 6) / 7)
        Column(Modifier.width(cell * 7 + gap * 6)) {
            Row(horizontalArrangement = Arrangement.spacedBy(gap)) {
                weekdays.forEach { Text(it, Modifier.width(cell), textAlign = TextAlign.Center) }
            }
            // per week een Row met DayCell(Modifier.width(cell).height(cell * 0.7f))
        }
    }
}
```

## 2. Weekdagkoppen en dagnummers

- Weekdagkoppen (Ma Di Wo Do Vr Za Zo): 12sp, medium gewicht, secundaire tekstkleur, 6dp onder de koppen.
- Dagnummer: 14sp, gecentreerd in de cel, tabulaire cijfers.

## 3. Statussen per dag

| Status | Weergave |
|---|---|
| Afgevinkt | Volledig gevulde cel in de mapkleur, witte cijfers, medium gewicht |
| Niet afgevinkt (geplande dag in het verleden) | Rand van 1,5dp in de mapkleur, cijfer in de mapkleur, geen vulling |
| Komend (geplande dag in de toekomst) | Gestippelde rand van 1,5dp in de mapkleur, cijfer in de mapkleur |
| Ongeplande dag tot vandaag | Cijfer in de primaire tekstkleur |
| Ongeplande dag in de toekomst | Cijfer in de gedempte tekstkleur |
| Vandaag | Rand van 2dp in de primaire tekstkleur, 2dp ruimte tussen rand en cel |

- Vandaag heeft **geen** mapkleur en **geen** groene rand. Die verwarren met de statussen.
- De gestippelde rand is een echte stippellijn (PathEffect of de dashed-rand van de eigen component), geen ononderbroken lijn.

## 4. Kaart per habit

- Kaart: achtergrond = oppervlak 2 van het huidige thema, rand 0,5dp, hoeken 12dp.
- Kop: achtergrond bg-neutral, 12dp horizontaal en 14dp verticaal. Links het habitpictogram, daarnaast de titel (15sp, medium).
- Onder de titel één regel: de mapnaam als pil, daarnaast "N× afgevinkt · P%".
- Mapnaam-pil: achtergrond = mapkleur met 16% dekking, bolletje van 7dp in de volle mapkleur links ervan, tekst 11sp in de primaire tekstkleur, hoeken volledig rond.
- Chevron rechts in de kop om in- en uit te klappen.
- Het cellenraster staat in het lichaam van de kaart met 10dp horizontale marge, 12dp boven en 14dp onder.
- Percentage op de kaart = afgevinkt ÷ geplande dagen tot en met vandaag (geplande dagen = afgevinkt + niet afgevinkt). Dit is alleen de berekening; er komt géén uitleg over het percentage als tekst in de app. Gebruik de bestaande berekening, verander die niet.

## 5. Legenda (boven de kaarten)

Eén kaart met twee rijen:

- **Mappen** (12sp, gedempte kleur): alleen de mappen die deze maand voorkomen, elk als chip met bolletje in de mapkleur en de naam. Achtergrond chip = mapkleur met 16% dekking. Tikken op een chip filtert de lijst op die map (optioneel, maar prettig).
- **Statussen**: drie items met een vierkantje van 14dp: gevuld = Afgevinkt, rand = Niet afgevinkt, gestippeld = Komend. De vierkantjes zijn grijs (secundaire tekstkleur). De legenda verklaart dus de vorm, niet de kleur.
- Scheidingslijn van 0,5dp boven de statusrij.
- Tekst onder de statussen: **"Afgerond — in de accentkleur van de map."** Vermeld niet dat afgeronde habits altijd blauw zijn.
- Eventueel een neutraal vinkje naast de tekst. Geen enkele mapkleur wordt als universeel voorgesteld.

## 6. Zoek- en sorteerbalk

- Zoekveld: 44dp hoog, filtericoon links, microfoon rechts, rand 0,5dp, hoeken 12dp.
- Rechts twee iconen van 44 × 44dp zonder achtergrond: alles in- of uitklappen, en sorteren.
- Onder de zoekbalk staat één samenvattingsregel: "Totaal X keer afgevinkt, over Y dagen." Zonder uitleg over het percentage.

## 7. Kop van de Maand-tab

- Tabs: Dag, Habits, Inspiratie, Maand. Actief label in de primaire tekstkleur met medium gewicht. Onder het actieve label een streepje van 3dp, met een afgeronde hoek.
- Maandnavigatie: pijl links en rechts, 36dp vierkant met hoeken van 9dp. Maandnaam centraal, 16sp medium. De pijl naar de toekomst is gedempt als je op de huidige maand zit.

## 8. Mapkleuren

- Gebruik de mapkleur uit het bestaande mapveld, niet de kleuren uit de mockup.
- Pil en chip: mapkleur met 16% dekking (alpha ongeveer 0x29).
- Cellen en randen: volle mapkleur.
- Donkere modus: mapkleur niet aanpassen. Controleer alleen dat de witte cijfers op gevulde cellen leesbaar zijn. Bij een heel lichte mapkleur de cijfers in een donkere kleur zetten.

## 9. Toegankelijkheid

- Kleur is nooit het enige onderscheid. Gevuld, rand en gestippeld verschillen in vorm.
- Elke cel krijgt een contentDescription, bijvoorbeeld "12 december, afgevinkt" of "14 december, komend".

## 10. Niet veranderen

- Planninglogica, afvinken en percentageberekening blijven gelijk.
- Kleuren van de app-interface (achtergrond, tekst, knoppen, thema) blijven zoals ze nu zijn.
- Het gedrag van de andere tabs blijft gelijk.

## Controle na implementatie

Doe dit op hetzelfde toestel als de huidige versie:

1. De totale breedte van de kalender is gelijk aan de vorige versie.
2. De dagcellen zijn breder dan hoog.
3. Op een klein scherm valt de kalender niet buiten de kaart.
4. Een afgevinkte, een niet afgevinkte, een komende en vandaag zijn in één oogopslag van elkaar te onderscheiden, ook zonder kleur.
5. Het percentage per habit klopt nog met de oude berekening.
6. Donkere modus: alle tekst is leesbaar.
