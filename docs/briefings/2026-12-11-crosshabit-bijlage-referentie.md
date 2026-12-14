# CrossHabit: bijlage referentie

Deze bijlage hoort bij `crosshabit-briefings.md`. Ze bevat geen nieuwe eisen. Ze geeft een overzicht van wat in de briefings staat, zodat je snel kunt controleren of alles klopt.

Bij een tegenstrijdigheid geldt de briefing, niet deze bijlage.

---

## 1. Testoverzicht

| Briefing | Onderdeel | Versie | Aantal tests |
|---|---|---|---|
| 1 | Taal en vertaalfallback 
| 2 | Snel toevoegen en habit-formulier 
| 3 | Zoeken en suggesties 
| 4 | Hoofdletters en labels 
| 5 | To-do gepland voor andere dag 
| 6 | Uitlegteksten en contrast 
| 7 | Categorie pauzeren, vegen en banner 
| 8 | Instellingen herindelen en Reset 
| 9 | Export en import, versleuteling 
| 10 | Maand-tab leesbaar 
| 11 | Dag: Gedaan-groep en plaatsing 
| 12 | Dag: afvinkanimatie 
| 13 | Archief en terugzetten 
| | **Totaal** | | **113** |

---

## 2. Resource-sleutelindex

Alle sleutels moeten in alle ondersteunde talen bestaan (zie briefing 1). Een ontbrekende sleutel valt terug op Engels.

**Briefing 2 (habits)**
- `habit_not_scheduled`
- `habit_every_day_no_time`
- `habit_days_all_off`

**Briefing 5 (to-do's)**
- `todo_planned_for` (parameter: datum)
- `todo_view`

**Briefing 7 (categorieën)**
- `category_paused_switch`
- `category_pause_explanation`
- `category_paused_banner` (parameters: naam, aantal; met meervoud)
- `category_action_edit`
- `category_action_delete`
- `category_delete_title`
- `category_delete_message`
- `category_delete_confirm`
- `category_delete_cancel`

**Briefing 8 (instellingen en bevestigingen)**
- `settings_group_language`, `settings_group_appearance`, `settings_group_day`, `settings_group_habits`, `settings_group_notifications`, `settings_group_data`, `settings_group_reset`
- `reset_standard_*` (titel, tekst, bevestigen)
- `reset_all_title`
- `reset_all_body`
- `reset_all_backup_first`
- `reset_all_confirm_title`
- `reset_all_confirm_hint`
- `reset_all_confirm_button`
- `cleanup_done_habits_title`
- `cleanup_done_todos_title`
- `cleanup_body` (parameters: aantal, datum)
- `cleanup_nothing`

**Briefing 9 (export en import)**
- `export_encrypt_checkbox`
- `export_password`
- `export_password_repeat`
- `export_password_too_short`
- `export_password_mismatch`
- `export_password_lost_warning`
- `export_backup_reminder`
- `import_password_prompt`
- `import_password_wrong`
- `import_wrong_type`
- `import_file_unreadable`

**Briefing 10 (Maand-tab)**
- `month_percent_explanation`
- `month_done_count` (met meervoud)
- `month_hidden_habits` (met meervoud)
- `month_empty_state`
- `month_percent_none`
- `month_cell_done`
- `month_cell_not_done`

**Briefing 11 (Gedaan-groep)**
- `todo_type_label`
- `day_done_header` (met meervoud)
- `day_done_empty`

**Briefing 13 (archief)**
- `archive_header`
- `archive_empty`
- `archive_restore`
- `archive_restore_title`
- `archive_restore_already`
- `archive_restore_failed`

---

## 3. DataStore-sleutels

| Sleutel | Briefing | Inhoud | Standaard |
|---|---|---|---|
| `paused_category_ids` | 7 | Set met ID's van gepauzeerde categorieën | leeg (niets gepauzeerd) |
| `done_group_position` | 11 | Geheel getal 0 t/m 3 (plek van Gedaan) | 3 (onderaan) |

Er zijn geen nieuwe Room-tabellen of schemawijzigingen in deze briefings. Als Claude Code dat toch nodig acht, moet het stoppen en melden.

---

## 4. Animatietijdlijn (briefing 12)

| Fase | Tijd (ms) | Wat gebeurt er |
|---|---|---|
| Voorwaartse stoot | 0 tot 150 | Schaal 1,00 naar 1,04, veert terug naar 1,00 |
| Terugtrekken | 150 tot 500 | Schaal naar 0,92, 4 dp omlaag, opacity naar 0% |
| Band schuift | 500 tot 500 + D | Alle rijen in de band bewegen synchroon |
| Landen | 550 tot 850 | Opacity van 0% naar 100% |
| Pop | 500 + D − 200 tot 500 + D | Schaal 0,92, naar 1,05, terug naar 1,00 |

**Duur van de band (D):**

| Aantal rijen N dat verplaatst wordt | D (ms) | Totale duur (ms) |
|---|---|---|
| 1 tot en met 5 | 400 | 900 |
| 6 | 420 | 920 |
| 10 | 500 | 1000 |
| 15 of meer | 600 | 1100 |

Groepskoppen tellen mee als rijen. De tussenwaarden volgen de formule 400 ms + 20 ms per extra rij vanaf de zesde, met een maximum van 600 ms.

De invoer blijft tijdens de animatie vrij. Rijen buiten de band blijven stil.

**Instelbare waarden:** het basisgetal (400 ms), de toename per rij (20 ms) en het maximum (600 ms). Bij een wijziging van D moeten landing en pop mee verschuiven zodat ze eindigen wanneer de band stilstaat. De pop kan van 1,05 naar 1,03 als hij te druk voelt.

---

## 5. Eenheden per platform

| Onderdeel | Android | Web |
|---|---|---|
| Celgrootte, niet klikbaar | 40 dp | 40 px |
| Celgrootte, klikbaar | 48 dp | 48 px |
| Ruimte tussen cellen | 4 dp | 4 px |
| Dagnummers en afkortingen | 14 sp | 0,875 rem |
| Uitleg in instellingen | 14 sp | 0,875 rem |
| Labels in instellingen | 16 sp | 1 rem |
| Contrast tekst | 4,5:1 | 4,5:1 |
| Contrast randen en vormen | 3:1 | 3:1 |
| Rand vandaag (Maand) | 2 dp | 2 px |
| Verschuiving bij terugtrekken | 4 dp | 4 px |
| Minimale touch-target | 48 dp | 48 px |

Op 360 dp of 360 px passen zeven kolommen van 40 met 4 ruimte, binnen de marges.

---

## 6. Begrippen

| In de app | Betekenis | Engelse sleutelnaam |
|---|---|---|
| Gedaan | Afgeronde habits en to-do's van de gekozen dag | done |
| Gepland | Habits die vandaag gepland staan | scheduled |
| Ongepland | Habits met een dag, maar zonder tijd | unscheduled |
| Niet gepland | Habit zonder dagen; alleen in de bibliotheek | not scheduled |
| Gepauzeerd | Categorie waarvan de habits verborgen zijn | paused |
| Verborgen | Habits die vandaag gepland zouden staan, maar door een pauze niet zichtbaar zijn | hidden |
| Band | De rijen die tussen bron en doel van een verplaatsing staan | band |
| Standaardpersoon | Vooraf ingevulde persoon uit Inspiratie | default person |
| Eigen persoon | Persoon die de gebruiker zelf heeft aangemaakt | own person |
| Archief | Overzicht van alle afrondingen van to-do's | archive |
| Terugzetten | Een afronding toevoegen voor een eerdere dag | restore |

---

## 7. Stoppunten

Claude Code stopt en meldt het overzicht zonder de wijziging te doen als een van deze situaties optreedt.

| Briefing | Stopconditie |
|---|---|
| 2 | Het datamodel kan geen lege dagenset opslaan die anders is dan "elke dag" |
| 8 | Stap 0 vindt geen losse opslagsleutel voor een instelling die verhuist |
| 9 | Standaardpersonen hebben geen vaste ID's én geen vlag in het model |
| 11 | De volgorde van Gedaan heeft geen sorteerveld per dag |
| 11 en 13 | To-do-afronding heeft één vlag in plaats van een datum per dag (dan vervalt het to-do-deel) |
| 7 | Een categorie wordt functioneel gebruikt op een manier die conflicteert met pauzeren |
| 10 | De berekening van het percentage wijkt af van "afgevinkt ÷ geplande dagen" |

Een schemawijziging is in geen enkele briefing toegestaan zonder overleg.

---

## 8. Overzicht van vaste keuzes

De keuzes staan volledig in het hoofdbestand, bij "Vaste keuzes". Ze zijn hier niet herhaald. Wijzigen kan alleen na overleg.

Samengevat: standaardpersonen niet meeexporteren; de header is leesbaar en wordt als AAD gebruikt; Reset vereist exact "RESET"; de back-uptekst is een snackbar na export; de band beweegt als één blok met een duur van 400 tot 600 ms, afhankelijk van het aantal rijen; de zoeklimiet is 3 zonder extra knop; "Alles uit" staat alleen in het bewerkscherm; het percentage telt geplande dagen; een afronding staat meteen in Gedaan én het archief; het archief heeft geen label voor teruggezette afrondingen.
