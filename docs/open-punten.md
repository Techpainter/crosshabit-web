# Open punten (bijgewerkt 16 december 2026)

Stand: web 5.15, Android 5.10.

## Wat Android 5.10 al van web heeft

Android 5.10 (staat in `main` van `Techpainter/crosshabit`) bevat deze onderdelen van web 5.10 tot en met 5.15:

- dagen van beroemde personen (`famousDays1412`) en het label "Inschatting";
- plakken van meerdere regels (Habits, personen en importeren);
- velden uit de webversie blijven bewaard bij export en import;
- Gedaan in Dag met to-do's (laatst afgevinkt bovenaan, "Terug naar Taken"), pauze per categorie, eenmalige en overgeslagen dagen, open to-do's rollen door, to-do-archief verwijderd;
- rolmodellen zoeken in het zoekveld van Inspiratie (500 personen) met de 35 aangeleverde avatars;
- Maand: kaarten met mapkleur, percentage over geplande dagen, statussen, mappen als knoppen met uitleg, lege habits verborgen, weekstart volgens taal;
- Instellingen in groepen met koppen, back-up herinnering na exporteren;
- Leef vandaag als: schakelaar op de persoonskaart, balk met avatar, Mezelf en wisselknop in Dag, tijdelijke vinkjes, verloopt na middernacht.

## Wensen van Techpainter (web, 19 december 2026)

Zie `CLAUDE.md`, kopje "Wensen van Techpainter". Voor Android van belang: de nieuwe exportvelden `folders[].paused`, `tasks[].deadline` en `persons[].iconFirst`; categorieën verdwijnen uit de bediening (pauze per map); Leef als blijft aan tot je hem uitzet; agenda live meelezen met toestemming in plaats van een bestand.

- Ronde 2 (19 dec), ook voor Android: tikbare dagknoppen en Once op de habitkaart, + en − zetten het schema aan en uit; dagen tikbaar bij personen en Leef als alleen op die dagen; plakken bij een bestaande persoon op tijd; herstellen haalt eigen habits bij bekende personen weg; zoeken hoogstens 3 resultaten.

## Nog niet op Android

Vergeleken met web 5.15 (commits sinds `452435d`, de teksten in `src/i18n` en de schermen). Techpainter kiest per punt wat naar Android gaat.

### Habits

- Eén zoekveld "Zoek of typ habit" met een lijst treffers uit je habits en de bibliotheek, plus per treffer en de stippelrij "Habit toevoegen" (D3). Android heeft nog de aparte balk "Nieuwe habit" met groene knop, en een losse zoekbalk.
- Handvatten om te slepen en compactere kaarten (D3).
- Eén gecombineerd filter voor Habits en Maand: meerdere categorieën en mappen, cijferbolletje, menu blijft open, chips per keuze (E/B12).
- Nieuwe map onder Ongesorteerd (422ab5e).
- Categorie zonder eigen icoon toont het zaadplantje (B11).
- Icoon links naast dagen en tijd onderin de habitkaart (U1).
- Categorieën zonder menu: Bewerken en Verwijderen door te vegen, verwijderen altijd met bevestiging (Briefing 7, Briefing 17 punt 8).

### Habit bewerken

- Snel toevoegen zonder dagen ("Niet gepland, alleen in je bibliotheek"), knop Alles uit en Alles aan, samenvatting van dagen en tijd (Briefing 2).
- Ongedaan maken na een wijziging (`habit_undo`).
- Opslaan blijft in beeld na tijd of dag kiezen; Annuleren links, bevestigen rechts (B8, U9).

### Inspiratie

- Geen groene knop "Persoon toevoegen" meer: toevoegen gaat alleen via het zoekveld (D4). Android heeft de knop nog naast het zoekveld.
- Eigen avatar voor eigen personen: foto kiezen, rond bijsnijden met verschuiven en zoomen; zonder avatar de initialen (aef8ab9).
- Theatericoon als teken dat Leef vandaag als aan staat (117ed7a, ae5965f).
- Label "Losse habits" en de melding "Voeg habits toe aan [naam]" na een nieuwe persoon (5317605).
- Nieuwe persoon verschijnt met dezelfde animatie als een habit in Dag (57fe4f0).

### Dag

- Gedaan altijd zichtbaar, ook leeg ("Nog niets gedaan vandaag"), en zelf te verplaatsen (Briefing 11).
- Plus en min bij een habit om hem alleen voor vandaag toe te voegen of weg te halen (f60d35a).
- Melding "Gepland voor [datum]" met de knop Bekijk na een to-do voor een andere dag (Briefing 5).
- Filter in Dag met categorieën en mappen (422ab5e).
- Afgevinkte habits in de mapkleur (422ab5e).
- Uitleg "Slepen en inklappen" één keer tonen (1adc5aa); Dag-uitleg kaart.
- Quote als ballon en spiegelbeeldig; Today sluit met een tweede klik (fe932ae, e1443bf).
- Afvinkanimatie met terugtrekken en landing met pop (Briefing 12, A1/A2).

### Maand

- Celtekst met de mapnaam voor de schermlezer (`month_cell_folder`).
- Het gecombineerde filter (zie Habits).

### Instellingen en gegevens

- Zeven groepen in plaats van zes: een eigen groep "Habits en categorieën" (Briefing 8). Herstellen apart in rood: controleren.
- Export en import met een kop, en duidelijke meldingen bij het verkeerde soort bestand (volledige back-up of personenbestand) of een fout wachtwoord (Briefing 9).
- Taalkiezer toont alleen complete talen, Engels als vangnet (Briefing 1): controleren.

### Teksten

Op web korter gemaakt, op Android nog de oude tekst (Briefing 6, B10, D6). Onder andere: `search_your_habits` ("Zoek habits"), `sound_when_ticking_off`, `a_short_soft_strike_through_sound`, `a_moment_of_rest_no_notifications`, `battery_explain`, `cleanup_intro`, `reset_explain`, `restore_intro`, `theme_follows`, `only_for_the_day_tab`, `day_planner_font` ("Lettertype Dagoverzicht"), `export_first` ("Eerst back-up maken"), `press_hold_and_drag_onto_a`. Vergelijk `src/i18n/nl.json` met `app/src/main/resources/i18n/nl.json` voor de volledige lijst.

### Web: tekst op een achtergrondfoto

- Geen balkje meer achter de kopjes (Gepland, Ongepland, Gedaan, To-do's) en achter andere tekst op de foto (nu `html.has-bg .foldheader` en `.onbg` met `--onbg-scrim`).
- In plaats daarvan kiest de app per foto de tekstkleur: wit of donkergrijs, afhankelijk van hoe licht de foto is op de plek van de tekst. Meet dat één keer per foto (en per uitsnede en dagdeel) met een kleine canvas-steekproef, niet bij elk scherm. Geen schaduw onder tekst (besluit Techpainter, 15 december).
- Geldt alleen zolang er een achtergrondfoto is; zonder foto verandert niets. Android volgt pas als de achtergronden daar komen.

### Schakelaars

- Besluit: alle schakelaars 44 bij 26, aan in de accentkleur `--acc` (#7895AC), niet groen.
- Web: nu is aan groen (`.switch.on` gebruikt `--ov-green`); wordt `--acc`.
- Android: gebruikt al de accentkleur, maar de standaardmaat 52 bij 32; wordt 44 bij 26.

### Leef vandaag als: theatericoon

- Geen rondje meer om het theatericoon (nu `.ov-ring`).
- Het icoon zelf wordt groen als Leef vandaag als voor die persoon aan staat; dat is de status.

### Inspiratie: habits bij een persoon

- De habits in de persoonskaart iets donkerder beige dan nu, zodat ze zichtbaar blijven als je de transparantie van de interface verandert.

### Bewust later

- Achtergronden: dagdeelbeelden van bekende personen, eigen foto's per persoon, app-achtergrond, transparantiekaart (5e8edeb, 1ce7cc5). Wacht op de afbeeldingen voor tablets en grote schermen.
- Foto van Einstein, samen met de achtergronden.
- Deadline voor to-do's: eerst op web (zie Beantwoord).

### Avatars
- Web heeft nieuwe avatars (16 december 2026, 84 bestanden): de 60 levende personen hebben een tegel zonder gezicht, met alleen motieven uit hun vak, en 35 avatars zijn opnieuw gemaakt zonder logo's, merken, beschermde figuren of kunstwerken. Android `release-5.11` moet ze nog krijgen, onder dezelfde bestandsnamen.

### Nog te controleren op een toestel

Niet met een tekstvergelijking vast te stellen: het donkere grijsblauwe palet (D6), contrast van zachte tekst 4,5:1 (Briefing 6), rustiger in- en uitklappen (U14/U15), slepen dat sneller start (G), toasts onderin (B9).

## Vragen die nog openstaan

- Releases 5.8 en 5.9 van Android: nagaan of ze op GitHub staan.

## Beantwoord (15 december 2026)

- Het gedachtestreepje mag uit de melding `import_done`: een dubbele punt. Gedaan in web 5.16.
- Een aparte deadline naast de dag van een taak: ja. Zonder melding, alleen een korte datum in rood, zodat je ziet wanneer hij af moet.
- Punt 41 van de laatste briefing: de blauwe stip bij het sorteericoon laat zien dat de sortering niet op "Nieuw" staat.
- Punt 24 ontbreekt in de laatste briefing: dat is niet erg.
- Zet je bij een persoon de schakelaar Leef vandaag als uit, dan verdwijnt ook de knop "Leef als [naam]" in Dag. Gedaan in web 5.16 en Android 5.11.

## Niet getest

Web: alleen Chromium. Firefox, Safari, DuckDuckGo en een echte telefoon zijn niet getest.
- Versie 25 (19 dec), ook voor Android: nieuwe habitkaart met v-tje en dagbalk, dag kiezen = actief, tijden per dag (`habits[].timeDays`), geen dagknoppen bij personen, Leef als zonder eigen afspraken, greepje in Dag, Voortgang-filter zoals Habits, alles doorzichtig met blur.
