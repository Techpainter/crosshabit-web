# Briefing: wisselknop tussen Mezelf en laatste persoon

## Doel
Gebruikers kunnen op de **Dag-tab** snel terugschakelen naar de persoon als wie ze eerder leefden (bijv. Kant), nadat ze naar **Mezelf** zijn overgestapt. Nu is dat alleen mogelijk door opnieuw naar de Inspiratie-tab te gaan.

## Achtergrond
- Een persoon activeer je in de **Inspiratie-tab**. Dat verandert niet.
- Op de Dag-tab staat bij een actieve persoon links een avatar, de tekst "Leef vandaag als Kant" en rechts de knop **Mezelf >**.
- Na het indrukken van **Mezelf** is er nu geen manier om direct terug te gaan.

## Gewenst gedrag

| Situatie | Zichtbaar op de Dag-tab |
|---|---|
| Persoon actief | Zoals nu: links avatar, "Leef vandaag als …", knop **Mezelf >** |
| Mezelf-modus, eerder een persoon actief geweest | Alleen de knop **\[Naam\] ↺** (zelfde knopstijl als **Mezelf >**), rechts uitgelijnd boven de voortgangsbalk |
| Mezelf-modus, nog nooit een persoon actief geweest | Niets extra's |

## Regels
1. In Mezelf-modus is er **geen avatar**, en **geen tekst** "Leef vandaag als …".
2. De knop **\[Naam\] ↺** zet de **laatst actieve persoon** weer actief, zonder naar Inspiratie te gaan.
3. De laatst actieve persoon wordt **bewaard**, ook na het afsluiten van de app.
4. Als die persoon wordt verwijderd, verdwijnt de knop tot er opnieuw een persoon wordt geactiveerd.
5. De wisselknop is **geen persoonskiezer**: een andere persoon kiezen kan alleen in Inspiratie.

## Animatie
- Wisselen tussen balk en knop: **200–250 ms**, soepel.
- De lijst eronder mag **niet abrupt verspringen**.

## Buiten scope
- Een lijst met recent gebruikte personen.
- Een persoonskiezer op de Dag-tab.

## Controle (acceptatiecriteria)
- [ ] Zonder eerdere persoonsactivatie: geen extra element in Mezelf-modus.
- [ ] Na activeren in Inspiratie en terugschakelen naar Mezelf: knop met de naam van die persoon verschijnt.
- [ ] Tap op de knop: persoon actief, balk met avatar en tekst verschijnt soepel.
- [ ] Geen avatar of "Leef vandaag als …" in Mezelf-modus.
- [ ] Laatst actieve persoon blijft bewaard na herstart.
- [ ] Na verwijderen van die persoon verdwijnt de knop.
- [ ] Overgang 200–250 ms, geen sprong in de lijst.

## Relatie met andere wijzigingen
Dit onderdeel staat ook als **2.8** in `ui-aanpassingen.md`. Het raakt aan de punten over de avatar-weergave (2.3) en de animatie-eisen (1.1), omdat de balk soepel moet in- en uitklappen.
