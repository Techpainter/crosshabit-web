# Exportformaat personen (habit-tracker)

Status: concept, 11 december 2026. Beschrijft het bestandsformaat voor export en import van personen, inclusief de aanpassingen in de code.

## Hoe dit document gelezen moet worden

Dit document is geschreven zonder zicht op de code. Daarom is elke uitspraak gelabeld, zodat een lezer (mens of Claude) weet hoeveel gewicht erop rust:

- **\[BESLOTEN\]**: beslissing van de eigenaar van het project. Niet wijzigen zonder het eerst te vragen.
- **\[AANNAME\]**: afgeleid uit het voorbeeldbestand of uit het gesprek, niet bevestigd. Controleer in de code of in de app.
- **\[AANBEVELING\]**: een eerste inschatting zonder kennis van de codebase. Een lezer die de code wel kan inzien, weegt dit zelf: het oordeel op basis van de echte code gaat voor op de aanbeveling hier. Wijkt dat oordeel af, zeg dat dan expliciet en leg uit waarom, in plaats van de aanbeveling stilzwijgend te negeren of blind te volgen.

**Instructie voor Claude met toegang tot de code:** begin bij het hoofdstuk "Open vragen", beantwoord elke vraag uit de code, en werk daarna dit document bij. Verplaats wat bevestigd is van \[AANNAME\] naar \[BESLOTEN\] of schrap het, en pas aanbevelingen aan waar de code daar aanleiding toe geeft.

## Beslissingen

- **\[BESLOTEN\]** Alle veldnamen in het bestand zijn Engels.
- **\[BESLOTEN\]** De habit krijgt een veld `goal` (in de app: "Doel"), en dit wordt geëxporteerd en geïmporteerd.
- **\[BESLOTEN\]** Items worden bij import herkend op `id`, niet op naam.
- **\[BESLOTEN\]** `about` heet voortaan `role` (in de app: "Rol"). Dit is hetzelfde veld, niet een extra veld.

## Koppeling tussen app en bestand

| Veld in de app | Hoort bij | Veld in het bestand |
| --- | --- | --- |
| Naam | persoon | `name` |
| Rol | persoon | `role` |
| Emoji | persoon | `emoji` |
| Naam | habit | `name` |
| Doel | habit | `goal` |
| Tijd | habit | `time` |
| Dagen | habit | `days` |

## Formaat

```json
{
  "app": "habit-tracker",
  "type": "persons",
  "version": 2,
  "exported": "2026-12-10T21:45:00Z",
  "persons": [
    {
      "id": "p_7f3a9c",
      "name": "Mijn coach",
      "emoji": "🏃",
      "role": "Trainer, sinds 2026",
      "lines": [
        { "id": "l_21b8e4", "time": "07:00", "text": "Ochtendrun" }
      ],
      "habits": [
        {
          "id": "h_4d02aa",
          "name": "Hardlopen",
          "goal": "3x per week 5 km",
          "time": "07:00",
          "days": [1, 3, 5]
        }
      ]
    }
  ]
}
```

## Regels voor de velden

- `id` is een string en uniek binnen zijn soort (persoon, regel, habit). Het is de sleutel waarmee de import een item herkent.
- `days` gebruikt de dagnummers van de app (1 = maandag). Een lege lijst betekent "geen dagen gekozen".
- `time` is `null` als de habit geen tijd heeft.
- `goal` is `null` als de habit geen doel heeft, ook bij een lege tekst. Het veld is tekst of `null`, geen ander type.
- `name` is het label van een persoon of habit. `text` is de vrije inhoud van een regel in `lines`. **\[AANNAME\]** Zie "Open vragen".

## Verschil met het oude formaat (versie 1)

| Oud | Nieuw |
| --- | --- |
| `soort` (waarde `"personen"`) | `type` (waarde `"persons"`) |
| `versie` | `version` |
| `geexporteerd` | `exported` |
| `about` | `role` |
| ontbrak | `goal` |
| ontbrak | `id` bij persoon, regel en habit |

`persons`, `name`, `emoji`, `lines`, `habits`, `time`, `text` en `days` blijven ongewijzigd.

## Aanpassingen in de code

**Export**

1. Schrijf `id` mee bij elke persoon, regel en habit.
2. Schrijf `goal` mee bij elke habit, met `null` als het leeg is.
3. Gebruik de nieuwe veldnamen (`type`, `version`, `exported`, `role`).

**Import**

1. Match op `id`. Bestaat het ID al, dan wordt het item bijgewerkt. Bestaat het niet, dan wordt het aangemaakt met dat ID. **\[AANNAME\]** Bijwerken is het gewenste gedrag.
2. Namen hoeven niet uniek te zijn: twee habits met dezelfde naam zijn toegestaan.
3. Een ontbrekend `id` betekent: nieuw item aanmaken met een nieuw ID.
4. Een ontbrekend `goal` geldt als `null`.
5. Bestanden met versie 1 (`soort`, `versie`, `geexporteerd`, `about`) blijven importeerbaar en worden vertaald naar de nieuwe namen.
6. De typecontrole accepteert `type === "persons"` en voor versie 1 de oude waarde `soort === "personen"`.

**Validatie**

1. Dubbele ID's binnen één bestand: weigeren met een duidelijke foutmelding, zodat het ene item het andere niet ongemerkt overschrijft.
2. `goal` moet tekst of `null` zijn; andere types weigeren.
3. `id` moet een niet-lege string zijn.

## Aanbevelingen

- **\[AANBEVELING\] Willekeurige ID's.** Gebruik UUID's of ander willekeurig gegenereerd materiaal, geen oplopende nummers. Bij het importeren van een bestand van iemand anders kan een nummer (1, 2, 3) toevallig bij een ander item horen. Controleer in de code hoe ID's nu worden gemaakt en of ze stabiel blijven over sessies heen.
- **\[AANBEVELING\] Versienummer.** Is versie 2 nog niet uitgebracht, dan kunnen de nieuwe namen, `goal` en `id` samen onder versie 2. Is versie 2 al in omloop, gebruik dan versie 3. Controleer de geschiedenis en eventuele bestaande exportbestanden.
- **\[AANBEVELING\] Items die niet in het bestand staan, blijven onaangeroerd.** Import voegt toe en werkt bij, maar verwijdert niets.
- **\[AANBEVELING\] Regels zonder eigen ID.** Hebben regels in de app geen intern ID, laat `id` dan bij `lines` weg en vervang de regels van een persoon als geheel bij het bijwerken.
- **\[AANBEVELING\] Alles wat bewerkbaar is, wordt geëxporteerd.** Een veld dat je in de app kunt aanpassen maar niet exporteert, gaat verloren bij export en import. Loop beide bewerkschermen langs op velden die hier ontbreken.

## Open vragen

Beantwoord deze uit de code of uit de app, en werk daarna dit document bij.

1. Hoe heet het veld `lines` in de app (bijvoorbeeld "Dagplanning"), en hebben regels een eigen ID?
2. Is `lines.text` een vrije omschrijving, of heeft een regel in de app ook een eigen titel? Zo ja, dan hoort er een `name` bij en wordt `text` de omschrijving.
3. Hebben persoon of habit nog meer bewerkbare velden dan hierboven staan, zoals kleur, herinnering of startdatum?
4. Is versie 2 van het formaat al uitgebracht of geëxporteerd door gebruikers?
5. Hoe worden interne ID's nu aangemaakt en opgeslagen? Bestaan ze al voor personen, regels en habits, of moeten ze eerst worden toegevoegd?
6. Moet import bij een bestaand ID het item bijwerken (huidige aanname), overslaan of vragen wat er moet gebeuren?

## Controle na afronding

- Export gevolgd door import levert exact dezelfde persoon, regels en habits op, inclusief `goal` en `id`.
- Een habit zonder doel wordt `"goal": null` en komt zo ook weer binnen.
- Een bestand uit versie 1 wordt zonder fouten geïmporteerd.
- Een bestand met dubbele ID's wordt geweigerd met een foutmelding.
- Twee habits met dezelfde naam maar verschillende ID's blijven beide bestaan.
- Een bestand met `goal` als getal wordt geweigerd.
