# Dagen van de gewoonten van beroemde personen: met bronnen (versie 2)

Doel: per gewoonte de dagen zetten waarop die persoon die gewoonte deed (zie punt 37 in de briefing). Versie 2, 14 dec 2026: de 20 gewoonten die in versie 1 als "Gedocumenteerd" stonden zijn nagelopen met een zoekopdracht per persoon. Daarbij zijn ook extra gewoonten opgewaardeerd die door dezelfde bronnen gedekt worden.

**Hoe is er gecontroleerd.** Per persoon is gezocht naar de gewoonte en de dagen. Gelezen zijn de zoekresultaten en de fragmenten uit de bronnen, niet altijd de volledige tekst. "Primair" betekent: de eigen tekst of een getuige zelf (Franklin, Murakami, George Darwin, Lucy Dahl). "Secundair" betekent: een biografie, museum of artikel dat daarnaar verwijst. Wie vóór publicatie nog wil dichtlopen, begint bij de secundaire bronnen: Kant, Beethoven, Gandhi en Kafka.

**Zekerheid**
- **Gedocumenteerd:** de gewoonte en het dagritme staan in een gevonden bron (zie kolom Bron).
- **Waarschijnlijk:** de gewoonte is bekend, maar de dagen of de details zijn niet vastgelegd, of de bron is betwist.
- **Inschatting:** een redelijke gok op basis van werk en levensstijl. Niet nagelopen.

**Dagen**: Ma = maandag tot en met Zo = zondag (zelfde nummering als `dates.ts`: 1 = maandag). "Elke dag" = Ma t/m Zo. "Werkdagen" = Ma t/m Vr.

**Gebruik in de code (punt 37).** Besluit van de gebruiker (14 dec): alle dagen worden gezaaid, en wat niet gedocumenteerd is wordt zichtbaar gemarkeerd als inschatting. Dat zijn 143 van de 144 gewoonten: 28 Gedocumenteerd (met `sourceUrl`), 21 Waarschijnlijk en 94 Inschatting (zonder `sourceUrl`, in de UI gemarkeerd als inschatting). Alleen p.dali.1 blijft ongepland, omdat er geen dagen bekend zijn. Het machineleesbare bestand voor de seed-laag is `beroemde-personen-dagen.json`, met per gewoonte `days`, `certainty` (`documented`, `likely` of `estimate`) en waar bekend `sources`. De tijd blijft aanpasbaar in "Leef vandaag als".

## Uitkomst van het nalopen

- **16 van de oorspronkelijke 20 bevestigd** met dagen en bron.
- **Dalí (p.dali.1)** is bevestigd als techniek (eigen boek, 1948), maar de dagen zijn niet vastgelegd. Dus geen dagen.
- **3 verlaagd naar Waarschijnlijk:** Beethoven (koffie, komt alleen van de onbetrouwbare Schindler), Van Gogh (schetsboekje) en Da Vinci (notitieboekje, betwist).
- **12 extra gewoonten opgewaardeerd** naar Gedocumenteerd omdat dezelfde bronnen ze dekken.
- **Dagen gewijzigd t.o.v. versie 1:** 7 gewoonten. Belangrijkste: Roald Dahl werkte volgens zijn dochter elke dag, niet alleen op werkdagen; Darwin had geen vaste vrije zondag in de bronnen; Kafka's avondwandeling staat bij een kantoordag, niet in het weekend.
- **Murakami** geldt alleen in schrijfperiodes van een roman, niet het hele jaar.


---

## Benjamin Franklin

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.franklin.1 | Kies één voornemen als leidraad voor je dag | Elke dag | Gedocumenteerd | F1 | seed |
| p.franklin.2 | Kijk 's avonds eerlijk terug op je dag | Elke dag | Gedocumenteerd | F1 | seed |
| p.franklin.3 | Leg je spullen op hun plek | Elke dag | Gedocumenteerd | F1 | seed |
| p.franklin.4 | Houd een vaste bedtijd aan | Elke dag | Gedocumenteerd | F1 | seed |
| p.franklin.5 | Lees iets dat je kennis vergroot | Elke dag | Gedocumenteerd | F1 | seed |
| p.franklin.6 | Houd je inkomsten en uitgaven bij | Elke dag | Gedocumenteerd | F1 | seed |

Bronnen en opmerkingen bij Benjamin Franklin:

- **p.franklin.1:** Ochtendvraag en "resolution of the day" staan in het schema van de Autobiography. Het schema is een ideaal; Franklin hield zich er zelf niet altijd aan.
- **p.franklin.2:** Avondvraag met "examination of the day" in het avondblok (18–22 u).
- **p.franklin.3:** "Put things in their places" staat in het avondblok.
- **p.franklin.4:** Slaap vanaf 22:00 in het schema.
- **p.franklin.5:** Opgewaardeerd (was Waarschijnlijk): "Read, or overlook my accounts" rond de middag en "prosecute the present study" in de ochtend.
- **p.franklin.6:** Opgewaardeerd (was Waarschijnlijk): "overlook my accounts" in het middagblok. Dat is nalopen, niet per se dagelijks bijhouden.

## Charles Darwin

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.darwin.1 | Werk in ongestoorde blokken met volledige aandacht | Elke dag | Gedocumenteerd | D1, D3 | seed |
| p.darwin.2 | Maak een wandeling over een vertrouwde route | Elke dag | Gedocumenteerd | D2, D1 | seed |
| p.darwin.3 | Neem 's middags rust | Elke dag | Gedocumenteerd | D1, D2 | seed |
| p.darwin.4 | Speel 's avonds een spelletje met iemand | Elke dag | Gedocumenteerd | D4, D5 | seed |

Bronnen en opmerkingen bij Charles Darwin:

- **p.darwin.1:** Was Ma t/m Za. Werkblokken ca. 8–9.30, 10.30–12 en 16.30–17.30. De bronnen beschrijven één vast dagpatroon en noemen geen zondagsuitzondering.
- **p.darwin.2:** Wandeling rond 16 u, bijna altijd op de Sandwalk (George Darwin).
- **p.darwin.3:** Rust op de bank rond 15 u en opnieuw rond 18 u, met voorlezen door Emma.
- **p.darwin.4:** Opgewaardeerd (was Waarschijnlijk): backgammon met Emma in de avond, volgens de bronnen wanneer er geen gasten waren.

## Immanuel Kant

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.kant.1 | Sta op een vast tijdstip op | Elke dag | Gedocumenteerd | K1, K2, K3 | seed |
| p.kant.2 | Begin de ochtend rustig met een kop thee | Elke dag | Gedocumenteerd | K1 | seed |
| p.kant.3 | Maak een wandeling op een vast tijdstip | Elke dag | Gedocumenteerd | K1, K3 | seed |

Bronnen en opmerkingen bij Immanuel Kant:

- **p.kant.1:** Opstaan om 5:00; bediende Martin Lampe wekte hem (het Goethe-Institut noemt 4:45).
- **p.kant.2:** Opgewaardeerd (was Waarschijnlijk): één of twee koppen zwakke thee en een pijp na het opstaan.
- **p.kant.3:** Dagelijkse wandeling na de lunch, rond 15:00–15:30 (bronnen verschillen), steeds langs dezelfde route.

## Haruki Murakami

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.murakami.1 | Begin de ochtend met schrijven | Elke dag | Gedocumenteerd | M1 | seed |
| p.murakami.2 | Ga hardlopen of zwemmen | Elke dag | Gedocumenteerd | M1 | seed |
| p.murakami.3 | Luister aandachtig naar muziek | Elke dag | Waarschijnlijk | M1 | seed, gemarkeerd als inschatting |
| p.murakami.4 | Ga op een vast tijdstip naar bed | Elke dag | Gedocumenteerd | M1 | seed |
| p.murakami.5 | Lees een paar pagina's literatuur | Elke dag | Waarschijnlijk | M1 | seed, gemarkeerd als inschatting |

Bronnen en opmerkingen bij Haruki Murakami:

- **p.murakami.1:** Alleen "when in writing mode for a novel": opstaan om 4:00 en 5–6 uur schrijven. Dit geldt dus niet het hele jaar.
- **p.murakami.2:** Opgewaardeerd (was Waarschijnlijk): in de middag 10 km hardlopen of 1500 m zwemmen, of beide. Ook binnen de schrijfperiode.
- **p.murakami.3:** Opgewaardeerd (was Inschatting): hij zegt dat hij naar muziek luistert. "Aandachtig" is niet zijn formulering.
- **p.murakami.4:** Naar bed om 21:00, binnen de schrijfperiode.
- **p.murakami.5:** Opgewaardeerd (was Inschatting): hij zegt dat hij "een beetje leest". Literatuur wordt niet genoemd.

## Ludwig van Beethoven

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.beethoven.1 | Bereid je ochtendkoffie met aandacht | Elke dag | Waarschijnlijk | B3, B1 | seed, gemarkeerd als inschatting |
| p.beethoven.2 | Maak een lange wandeling met een notitieboekje | Elke dag | Gedocumenteerd | B3, B4 | seed |
| p.beethoven.3 | Noteer muzikale ideeën zodra ze opkomen | Elke dag | Gedocumenteerd | B3, B4 | seed |
| p.beethoven.4 | Begin vroeg met componeren | Elke dag | Inschatting | — | seed, gemarkeerd als inschatting |
| p.beethoven.5 | Speel piano en oefen je muziek | Elke dag | Inschatting | — | seed, gemarkeerd als inschatting |
| p.beethoven.6 | Bestudeer een muziekpartituur | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.beethoven.7 | Luister aandachtig naar een muziekstuk | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |

Bronnen en opmerkingen bij Ludwig van Beethoven:

- **p.beethoven.1:** Verlaagd (was Gedocumenteerd). Koffie als ontbijt en het tellen van bonen komen van Anton Schindler. Die is aantoonbaar onbetrouwbaar (vervalste gesprekschriften, Stadlen 1977). In de gevonden bronnen noemt geen andere getuige het tellen. Geen dagen zaaien.
- **p.beethoven.2:** Lange wandelingen, ook na het middageten en in elk weer, volgens meerdere getuigen. Bevestigd via secundaire bronnen.
- **p.beethoven.3:** Opgewaardeerd (was Waarschijnlijk): hij had op wandelingen notitiepapier of een schetsboek bij zich. Er zijn schetsboeken uit die wandelingen bewaard.

## Vincent van Gogh

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.vangogh.1 | Maak buiten een schets of schilderstudie | Ma t/m Za | Inschatting | — | seed, gemarkeerd als inschatting |
| p.vangogh.2 | Schrijf een oprechte brief aan iemand die je dierbaar is | Zo | Inschatting | — | seed, gemarkeerd als inschatting |
| p.vangogh.3 | Kijk bewust naar het licht en de kleuren buiten | Elke dag | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.vangogh.4 | Draag een schetsboekje bij je | Elke dag | Waarschijnlijk | V1 | seed, gemarkeerd als inschatting |
| p.vangogh.5 | Schilder naar directe waarneming | Ma t/m Za | Inschatting | — | seed, gemarkeerd als inschatting |
| p.vangogh.6 | Maak voorbereidende studies voor een schilderij | Di en Do | Inschatting | — | seed, gemarkeerd als inschatting |
| p.vangogh.7 | Observeer bewust de kleuren om je heen | Elke dag | Inschatting | — | seed, gemarkeerd als inschatting |
| p.vangogh.8 | Bestudeer kunst van andere kunstenaars | Wo en Za | Inschatting | — | seed, gemarkeerd als inschatting |
| p.vangogh.9 | Maak een tekening van mensen of landschappen | Ma, Wo en Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.vangogh.10 | Bekijk je werk en noteer verbeterpunten | Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.vangogh.11 | Schrijf of teken wat je die dag heeft geraakt | Elke dag | Inschatting | — | seed, gemarkeerd als inschatting |
| p.vangogh.12 | Bewaar een bijzonder idee voor je volgende schilderij | Vr | Inschatting | — | seed, gemarkeerd als inschatting |

Bronnen en opmerkingen bij Vincent van Gogh:

- **p.vangogh.4:** Verlaagd (was Gedocumenteerd). Er zijn zakschetsboekjes bewaard (bijvoorbeeld Parijs/Auvers, 8,5 × 13,5 cm), maar "altijd bij zich" is in de gevonden bronnen niet vastgelegd.

## Claude Monet

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.monet.1 | Verzorg je tuin en planten | Elke dag | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.monet.2 | Kijk bewust naar het veranderende ochtendlicht | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.monet.3 | Schilder hetzelfde onderwerp onder verschillende lichtomstandigheden | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.monet.4 | Loop door je tuin en observeer wat veranderd is | Elke dag | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.monet.5 | Schilder of schets buiten | Ma t/m Za | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.monet.6 | Maak studieschetsen van bloemen en landschappen | Ma, Wo en Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.monet.7 | Observeer weerspiegelingen in water | Wo en Za | Inschatting | — | seed, gemarkeerd als inschatting |
| p.monet.8 | Vergelijk meerdere schilderijen van hetzelfde onderwerp | Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.monet.9 | Werk verder aan onafgemaakte schilderijen | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.monet.10 | Observeer hoe je tuin door de seizoenen verandert | Zo | Inschatting | — | seed, gemarkeerd als inschatting |
| p.monet.11 | Bekijk je schilderijen naast elkaar | Zo en Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.monet.12 | Bedenk welk onderwerp je opnieuw wilt schilderen | Ma | Inschatting | — | seed, gemarkeerd als inschatting |

## Leonardo da Vinci

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.davinci.1 | Draag een notitieboekje bij je | Elke dag | Waarschijnlijk | L2, L1 | seed, gemarkeerd als inschatting |
| p.davinci.2 | Bestudeer iets bijzonders uit de natuur | Za en Zo | Inschatting | — | seed, gemarkeerd als inschatting |
| p.davinci.3 | Schrijf vragen op die je wilt onderzoeken | Elke dag | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.davinci.4 | Maak een schets van een voorwerp of mechanisme | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.davinci.5 | Onderzoek hoe een alledaags voorwerp in elkaar zit | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.davinci.6 | Maak een anatomische schets | Di en Do | Inschatting | — | seed, gemarkeerd als inschatting |
| p.davinci.7 | Bestudeer de beweging van water, lucht of vogels | Za | Inschatting | — | seed, gemarkeerd als inschatting |
| p.davinci.8 | Experimenteer met een nieuwe techniek of materiaal | Wo | Inschatting | — | seed, gemarkeerd als inschatting |
| p.davinci.9 | Onderzoek een technisch probleem | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.davinci.10 | Leer iets buiten je eigen vakgebied | Zo | Inschatting | — | seed, gemarkeerd als inschatting |
| p.davinci.11 | Maak een verzameling van interessante tekeningen en observaties | Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.davinci.12 | Orden je losse aantekeningen per onderwerp | Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.davinci.13 | Lees een wetenschappelijke of filosofische tekst | Di en Do | Inschatting | — | seed, gemarkeerd als inschatting |

Bronnen en opmerkingen bij Leonardo da Vinci:

- **p.davinci.1:** Verlaagd (was Gedocumenteerd). Het notitieboekje aan de riem is een populair verhaal (Lester, Isaacson). Het V&A schrijft dat hij waarschijnlijk op losse bladen werkte die hij bij zich droeg en die later zijn gebonden. Betwist.

## Albert Einstein

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.einstein.1 | Geef jezelf voldoende tijd om te slapen | Elke dag | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.einstein.2 | Speel viool of improviseer op de piano | Elke dag | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.einstein.3 | Maak een wandeling om na te denken | Elke dag | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.einstein.4 | Besteed tijd aan een hobby zonder prestatiedoel | Za en Zo | Inschatting | — | seed, gemarkeerd als inschatting |
| p.einstein.5 | Denk na over een onbeantwoorde vraag | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.einstein.6 | Stel een vanzelfsprekend idee ter discussie | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.einstein.7 | Lees iets over wetenschap of filosofie | Elke dag | Inschatting | — | seed, gemarkeerd als inschatting |
| p.einstein.8 | Werk aan een ingewikkeld vraagstuk | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.einstein.9 | Maak een gedachte-experiment | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.einstein.10 | Maak tijd voor een gesprek over grote vragen | Za | Inschatting | — | seed, gemarkeerd als inschatting |
| p.einstein.11 | Ga zeilen wanneer de gelegenheid zich voordoet | Za en Zo | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.einstein.12 | Denk na over een natuurkundig verschijnsel | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.einstein.13 | Wissel gedachten uit met vrienden of collega's | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |

## Mahatma Gandhi

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.gandhi.1 | Begin met een moment van stilte | Elke dag | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.gandhi.2 | Doe iets praktisch met je handen | Elke dag | Inschatting | — | seed, gemarkeerd als inschatting |
| p.gandhi.3 | Neem bewust een periode van stilte | Ma | Gedocumenteerd | G1, G2 | seed |
| p.gandhi.4 | Maak een rustige wandeling | Elke dag | Gedocumenteerd | G2, G3 | seed |
| p.gandhi.5 | Help mee met praktische werkzaamheden in de keuken | Elke dag | Gedocumenteerd | G3 | seed |
| p.gandhi.6 | Spin katoen met aandacht | Elke dag | Gedocumenteerd | G5, G4 | seed |
| p.gandhi.7 | Maak een korte avondwandeling | Elke dag | Waarschijnlijk | — | seed, gemarkeerd als inschatting |

Bronnen en opmerkingen bij Mahatma Gandhi:

- **p.gandhi.3:** Elke maandag stilte. Hij schreef als het nodig was en werkte achterstallig werk weg.
- **p.gandhi.4:** Ochtendwandeling rond 6 u (half uur); in Sevagram ca. 5 km. Daarnaast een avondwandeling (zie p.gandhi.7).
- **p.gandhi.5:** Opgewaardeerd (was Inschatting): het dagschema van Sevagram noemt keukenwerk, groente snijden en graan malen. Geldt voor die periode.
- **p.gandhi.6:** Eén uur spinnen per dag, volgens Bourke-White meestal vanaf 4 uur. Alle ashrambewoners moesten spinnen.

## Nikola Tesla

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.tesla.1 | Visualiseer een ontwerp voordat je eraan begint | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.tesla.2 | Voer de vogels in het park | Elke dag | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.tesla.3 | Maak een lange wandeling | Elke dag | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.tesla.4 | Noteer technische ideeën en ingevingen | Elke dag | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.tesla.5 | Bedenk hoe een machine eenvoudiger kan functioneren | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.tesla.6 | Richt je aandacht op één technisch vraagstuk | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.tesla.7 | Maak een technische schets van een nieuw idee | Di en Do | Inschatting | — | seed, gemarkeerd als inschatting |
| p.tesla.8 | Onderzoek hoe een elektrisch of mechanisch systeem werkt | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.tesla.9 | Experimenteer met een klein technisch idee | Wo en Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.tesla.10 | Controleer je berekeningen en technische tekeningen | Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.tesla.11 | Bestudeer een nieuw technisch of wetenschappelijk onderwerp | Za | Inschatting | — | seed, gemarkeerd als inschatting |
| p.tesla.12 | Denk rustig na over een onopgelost probleem | Elke dag | Waarschijnlijk | — | seed, gemarkeerd als inschatting |
| p.tesla.13 | Schrijf op waar je bij je volgende experiment verdergaat | Vr | Inschatting | — | seed, gemarkeerd als inschatting |

## Neil Armstrong

Vrijwel alle dagen zijn inschattingen op basis van een gebruikelijk trainingsschema van astronauten.

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.armstrong.1 | Maak een checklist voor belangrijke taken | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.armstrong.2 | Oefen het moeilijkste onderdeel opnieuw | Di en Do | Inschatting | — | seed, gemarkeerd als inschatting |
| p.armstrong.3 | Bestudeer een technisch onderwerp dat je nog niet beheerst | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.armstrong.4 | Controleer je materiaal voordat je begint | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.armstrong.5 | Bestudeer het vluchtplan en de procedures | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.armstrong.6 | Doe fysieke oefeningen om fit te blijven | Ma, Wo en Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.armstrong.7 | Oefen een vluchtscenario in de simulator | Ma t/m Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.armstrong.8 | Bestudeer de techniek achter je instrumenten | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.armstrong.9 | Herhaal procedures totdat ze vertrouwd aanvoelen | Di en Do | Inschatting | — | seed, gemarkeerd als inschatting |
| p.armstrong.10 | Bespreek het vluchtplan met je team | Ma en Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.armstrong.11 | Bespreek achteraf wat goed ging en beter kon | Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.armstrong.12 | Schrijf belangrijke lessen op uit je training | Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.armstrong.13 | Neem voldoende tijd om te herstellen | Za en Zo | Inschatting | — | seed, gemarkeerd als inschatting |

## Roald Dahl

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.dahl.1 | Slijp je potloden voordat je begint met schrijven | Elke dag | Gedocumenteerd | Da1, Da2 | seed |
| p.dahl.2 | Werk op je eigen vaste, rustige plek | Elke dag | Gedocumenteerd | Da2, Da1 | seed |
| p.dahl.3 | Bescherm een ongestoord schrijfblok in de ochtend | Elke dag | Gedocumenteerd | Da1, Da2 | seed |
| p.dahl.4 | Neem 's middags een korte rustpauze | Elke dag | Inschatting | — | seed, gemarkeerd als inschatting |
| p.dahl.5 | Schrijf een begin voor een nieuw verhaal | Ma | Inschatting | — | seed, gemarkeerd als inschatting |
| p.dahl.6 | Werk opnieuw aan je verhaal na de middagpauze | Elke dag | Gedocumenteerd | Da1, Da2 | seed |

Bronnen en opmerkingen bij Roald Dahl:

- **p.dahl.1:** Opgewaardeerd (was Inschatting): zes potloden slijpen aan het begin van elke sessie. Dagen: was Werkdagen, Lucy Dahl zegt "elke dag".
- **p.dahl.2:** De schrijfhut in de tuin. Was Werkdagen.
- **p.dahl.3:** Opgewaardeerd (was Waarschijnlijk): ochtendsessie van 10 tot 12 u. Was Werkdagen.
- **p.dahl.6:** Opgewaardeerd (was Inschatting): middagsessie. De tijd verschilt per bron: 15–17 u (Lucy Dahl) of 16–18 u. Was Werkdagen.

## Salvador Dalí

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.dali.1 | Doe een kort dutje met een sleutel in je hand | — | Gedocumenteerd | Dal1, Dal2 | ongepland |
| p.dali.2 | Schilder een landschap alsof het uit een droom komt | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.dali.3 | Noteer beelden die je je uit je dromen herinnert | Elke dag | Inschatting | — | seed, gemarkeerd als inschatting |
| p.dali.4 | Maak een snelle schets van een vreemd beeld | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.dali.5 | Schrijf een vreemd of onlogisch idee op | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.dali.6 | Bestudeer klassieke schildertechnieken | Di en Do | Inschatting | — | seed, gemarkeerd als inschatting |
| p.dali.7 | Bekijk een alledaags voorwerp vanuit een vreemde invalshoek | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.dali.8 | Verzamel vreemde beelden en inspiratie | Za | Inschatting | — | seed, gemarkeerd als inschatting |
| p.dali.9 | Maak een collage van onverenigbare beelden | Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.dali.10 | Maak een schets waarin droom en werkelijkheid samenkomen | Wo | Inschatting | — | seed, gemarkeerd als inschatting |
| p.dali.11 | Maak een tekening zonder voorafgaand plan | Za en Zo | Inschatting | — | seed, gemarkeerd als inschatting |
| p.dali.12 | Bekijk je schilderijen en zoek naar verborgen details | Zo | Inschatting | — | seed, gemarkeerd als inschatting |
| p.dali.13 | Bewaar een bijzondere gedachte voor een volgend kunstwerk | Vr | Inschatting | — | seed, gemarkeerd als inschatting |

Bronnen en opmerkingen bij Salvador Dalí:

- **p.dali.1:** De techniek staat in Dalí's eigen boek (1948), als advies voor een middagslaapje. Hoe vaak hij het zelf deed is niet vastgelegd en een bron noemt het een anekdote. Geen dagen zaaien.

## Franz Kafka

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.kafka.1 | Doe lichte oefeningen bij een open raam | Elke dag | Gedocumenteerd | Ka1, Ka3, Ka2 | seed |
| p.kafka.2 | Maak een avondwandeling met een vriend | Werkdagen | Waarschijnlijk | Ka1 | seed, gemarkeerd als inschatting |
| p.kafka.3 | Schrijf wanneer het 's avonds stil is | Elke dag | Gedocumenteerd | Ka1 | seed |

Bronnen en opmerkingen bij Franz Kafka:

- **p.kafka.1:** Opgewaardeerd (was Inschatting): tien minuten oefeningen, naakt bij het open raam, in zijn brief aan Felice Bauer van 1 november 1912. Hij volgde het Müller-systeem vanaf ca. 1910 bijna tien jaar.
- **p.kafka.2:** Was Za en Zo. In de brief beschrijft hij een kantoordag met een uur wandelen, meestal met Max Brod. Weekenden staan er niet in.
- **p.kafka.3:** Schrijven vanaf 22:30 (vaak pas 23:30) volgens de brief van 1912. Dat is het bedoelde ritme; in de praktijk schreef hij in vlagen.

## Charles Babbage

| Key | Gewoonte | Dagen | Zekerheid | Bron | Gebruik |
|---|---|---|---|---|---|
| p.babbage.1 | Noteer een opvallende observatie uit je omgeving | Elke dag | Inschatting | — | seed, gemarkeerd als inschatting |
| p.babbage.2 | Werk aan een eigen uitvinding | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.babbage.3 | Nodig mensen uit voor een avond met goede gesprekken | Za | Inschatting | — | seed, gemarkeerd als inschatting |
| p.babbage.4 | Formuleer een wiskundig of technisch vraagstuk | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.babbage.5 | Bekijk je eerdere berekeningen en aantekeningen | Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.babbage.6 | Verdeel een ingewikkeld probleem in kleine stappen | Werkdagen | Inschatting | — | seed, gemarkeerd als inschatting |
| p.babbage.7 | Teken een mechanisch ontwerp op papier | Di en Do | Inschatting | — | seed, gemarkeerd als inschatting |
| p.babbage.8 | Controleer berekeningen en zoek naar fouten | Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.babbage.9 | Onderzoek hoe een apparaat of systeem werkt | Ma en Wo | Inschatting | — | seed, gemarkeerd als inschatting |
| p.babbage.10 | Test een technisch idee met een klein model | Wo | Inschatting | — | seed, gemarkeerd als inschatting |
| p.babbage.11 | Leg je ontwerp of berekeningen uit aan iemand anders | Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.babbage.12 | Lees over een nieuwe wetenschappelijke ontwikkeling | Ma en Do | Inschatting | — | seed, gemarkeerd als inschatting |
| p.babbage.13 | Werk je technische aantekeningen zorgvuldig bij | Vr | Inschatting | — | seed, gemarkeerd als inschatting |
| p.babbage.14 | Wissel ideeën uit met andere wetenschappers en uitvinders | Wo | Inschatting | — | seed, gemarkeerd als inschatting |

---

## Bronnen

| ID | Bron | Type | Link |
|---|---|---|---|
| F1 | Autobiography of Benjamin Franklin, schema met ochtend- en avondvraag | primair | https://ushistory.org/franklin/autobiography/page40.htm |
| D1 | Darwin Correspondence Project, Darwin's daily routine at Down | secundair | https://darwinproject.ac.uk/commentary/curious/darwin-and-working-home |
| D2 | George Darwin, Recollections (CUL DAR 112), Darwin Online | primair | https://darwin-online.org.uk/converted/manuscripts/Darwin_G_H_Recollections_CUL-DAR112.B30-B35.html |
| D3 | Francis Darwin, Reminiscences of my father's everyday life (Life and Letters, 1887), kopie | primair | https://hackernoon.com/reminiscences-of-my-fathers-everyday-life |
| D4 | Smithsonian Magazine, The House Where Darwin Lived | secundair | https://www.smithsonianmag.com/travel/the-house-where-darwin-lived-4277158/ |
| D5 | The Marginalian, Darwin's Daily Routine (naar Mason Currey) | secundair | https://www.themarginalian.org/2013/05/10/charles-darwin-daily-routine/ |
| K1 | Mason Currey, Daily Rituals, hoofdstuk Kant (samenvatting) | secundair | https://meaningring.com/2015/04/17/daily-rituals-kant-by-mason-currey |
| K2 | Herman Paul (Universiteit Leiden), Labor Ipse Voluptas, over Wasianski en Lampe | secundair | https://scholarlypublications.universiteitleiden.nl/access/item%3A3665154/download |
| K3 | Goethe-Institut, Kant en zijn dagritme | secundair | https://www.goethe.de/ins/cy/en/kul/ges/kan/25590146.html |
| M1 | The Paris Review, The Art of Fiction No. 182: Haruki Murakami (zomer 2004), fragment | primair | https://www.theparisreview.org/blog/2021/08/03/redux-the-runner-trying-to-disappear/ |
| B1 | Wikipedia, Anton Schindler (vervalsingen, Stadlen 1977) | secundair | https://en.wikipedia.org/wiki/Anton_Schindler |
| B3 | Owaves, daily routine of Ludwig van Beethoven (overzicht van getuigen) | secundair | https://owaves.com/day-plan/daily-routine-of-ludwig-van-beethoven/ |
| B4 | Ludwig van (Ludwig-van.com), Beethoven's dag | secundair | https://www.ludwig-van.com/main/?p=11397 |
| V1 | Van Gogh Museum, Paris and Auvers-sur-Oise Sketchbook | primair | https://vangoghmuseum.nl/en/collection/d0414V1962 |
| L1 | Victoria and Albert Museum, Leonardo da Vinci's notebooks | secundair | https://www.vam.ac.uk/articles/leonardo-da-vincis-notebooks |
| L2 | Gizmodo over Toby Lester, Da Vinci's Ghost (to-dolijsten) | secundair | https://gizmodo.com/heres-what-leonardo-da-vincis-to-do-list-looked-like-in-5861506 |
| G1 | mkgandhi.org, The day of the silence | secundair | https://mkgandhi.org/gandhiji/12dayofsilence.php |
| G2 | Hinduism Today (1997), Duty's Tasks: Diurnal Diary | secundair | https://www.hinduismtoday.com/1997-02-duty-s-tasks-diurnal-diary/ |
| G3 | mkgandhi.org, Bapu's daily routine in Sevagram | secundair | https://www.mkgandhi.org/health/dailyroutine.htm |
| G4 | Bucknell LEAF, Life at Sabarmati Ashram | secundair | https://leaf.bucknell.edu/fr/node/1932 |
| G5 | Indian Link, Cherishing the charkha (met Margaret Bourke-White) | secundair | https://indianlink.com.au/cherishing-the-charkha |
| Da1 | NPR, interview met Lucy Dahl over het schrijfritme van Roald Dahl | primair | https://www.npr.org/transcripts/245222230 |
| Da2 | British Council, zeven lessen van Roald Dahl (Roald Dahl Archive RD/6/1/1/23) | secundair | https://www.britishcouncil.org/voices-magazine/seven-lessons-roald-dahl-how-be-productive |
| Dal1 | Dalí, 50 Secrets of Magic Craftsmanship (1948), fragment bij CCCB Lab | primair | https://lab.cccb.org/en/?p=29442 |
| Dal2 | Upworthy over Dalí's "slumber with a key" | secundair | https://www.upworthy.com/salvador-dali-used-a-peculiar-nap-trick-to-capture-ideas-scientists-now-think-he-was-onto-something/ |
| Ka1 | LA Review of Books, Midnight Madness (over Kafka's brief aan Felice Bauer, 1912) | secundair | https://lareviewofbooks.org/article/midnight-madness-franz-kafkas-investigations-of-a-dog-and-other-creatures |
| Ka2 | Aeon, The role of hypochondria in the life and work of Franz Kafka (Müller-systeem) | secundair | https://aeon.co/essays/the-role-of-hypochondria-in-the-life-and-work-of-franz-kafka |
| Ka3 | Goethe-Institut, Kafka and sport | secundair | https://goethe.de/prj/zei/en/art/25229228.html |
