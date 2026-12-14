# CrossHabit: instructie voor een audit met Claude Code

Deze instructie is bedoeld voor wie de CrossHabit-broncode met Claude Code wil controleren. Hij bevat de opdracht, de vaste beslissingen die al zijn genomen, en de punten die de audit moet verifiëren.

## 0. Context en vaste beslissingen

Deze beslissingen zijn genomen. De audit moet ze **controleren**, niet heroverwegen. Wijkt de code ervan af, dan is dat een bevinding.

**Back-up en gegevens**

- De app maakt **geen automatische back-up**. Er is geen Google-account-optie en geen schakelaar daarvoor. De gebruiker exporteert zelf.
- Android: `android:allowBackup="false"` in het manifest. Er zijn geen `dataExtractionRules` of `fullBackupContent` nodig.
- De README en de tekst in Instellingen (bij Exporteren/Importeren) zeggen duidelijk: "Er is geen automatische back-up. Exporteer je gegevens om ze te bewaren."
- Gewenst: een export-herinnering als de laatste export langer dan ongeveer 30 dagen geleden is. De datum van de laatste export wordt bewaard en zichtbaar gemaakt.
- Gewenst: bij het exporteren wordt gewaarschuwd dat het bestand niet versleuteld is.
- Web: dezelfde export-herinnering. Gegevens staan in localStorage, dus wissen van browsergegevens of een verhuizing naar een ander adres maakt ze onbereikbaar.

**Versleutelde export (besluit)**

- De export is **standaard met wachtwoord**. Een onversleutelde export is alleen mogelijk als de gebruiker dat bewust kiest, na een waarschuwing.
- Versleuteling en afleiding: zie sectie 3a. Dat is de bindende specificatie.
- Het formaat is op Android en web identiek. Een export van het ene platform moet op het andere te importeren zijn.
- Er is geen herstel van een vergeten wachtwoord. De app zegt dat expliciet, zowel bij export als bij import.

**Exacte meldingen (Android)**

- De gebruiker wil dat meldingen **precies op tijd** komen.
- Distributie: **F-Droid of eigen APK, niet Google Play**. Daarom mag `USE_EXACT_ALARM` in het manifest blijven staan. Er is geen Play-flavor nodig.
- Android 13 en hoger: `USE_EXACT_ALARM` geeft exacte alarmen zonder vraag aan de gebruiker. De app gebruikt `canExact()` en valt terug op `setAndAllowWhileIdle` als exacte alarmen niet mogen.
- Android 12 (API 31 en 32): `SCHEDULE_EXACT_ALARM` staat in het manifest met `maxSdkVersion="32"`, maar de app vraagt die toestemming nergens aan. Gewenst: een uitleg in Instellingen, alleen voor API 31 en 32, met een knop naar `Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM`.
- Android 13 en hoger: als de gebruiker `USE_EXACT_ALARM` intrekt, moet de app dat herkennen en een waarschuwing tonen in Instellingen, met een link naar het systeemscherm.
- Batterijoptimalisatie: gewenst is een uitleg in Instellingen met een link naar `ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS`. Een directe aanvraag via `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` is op Play beperkt, maar F-Droid heeft die beperking niet.

**Webversie (herinneringen)**

- De webversie stuurt geen meldingen. Herinneringen zijn een agenda-bestand (.ics).
- Dit is een bekende beperking en staat in de README. De audit moet vaststellen of de app de gebruiker duidelijk genoeg informeert.

## 1. Werkwijze (verplicht)

- **Wijzig geen productiecode.** Ook geen "kleine" aanpassingen aan `src/`, `app/src/main/`, het manifest, de configuratie of de vertalingen.
- Reproducerende tests komen in een aparte map `audit/` (bijvoorbeeld `audit/android/` en `audit/web/`). Ze worden **niet** aan de bestaande testsuite toegevoegd.
- Elke bevinding moet bewijs hebben: een testresultaat, een reproductie of een exact citaat uit de code met bestand en regelnummer. Een bevinding zonder bewijs wordt als "niet geverifieerd" gemarkeerd.
- Elke aanname die je niet kon verifiëren, meld je expliciet. Verzin geen resultaten.
- Als een commando faalt, noteer de exacte foutmelding en ga door met de rest.

## 2. Opdracht

Voer een audit uit van de CrossHabit-repositories in deze map: de Android-app (Kotlin/Compose) en de webversie (Preact/TypeScript). Doel: een onderbouwd rapport met bevindingen, ernst en bewijs.

### Stap 1: versies en geschiedenis

- Controleer `git log` in beide repositories.
- Controleer de versienummers in `app/build.gradle.kts` (versionName, versionCode), `package.json`, `CHANGELOG.md`, `README.md` en `ARCHITECTURE.md`.
- Noteer waar Android en web van elkaar afwijken. Let op: de Android-CHANGELOG van versie 5.7 zegt "gelijk aan de webversie", maar de web-README en ARCHITECTURE noemen 5.6.2.

### Stap 2: Android

```
./gradlew :app:testDebugUnitTest
./gradlew :app:lintDebug
./gradlew :app:assembleRelease
```

- Noteer falende of ontbrekende tests. Verwacht 267 tests (LogicTest, AppUiTest, PeopleTest, I18nTest, GoalsTest).
- Noteer lint-waarschuwingen per categorie.
- Noteer of de release-APK is gebouwd en of hij ondertekend is (er is geen keystore in de repository).

### Stap 3: web

```
npm ci
npx vitest run
npm run build
npm audit
npm audit --omit=dev
```

- Verwacht 128 tests.
- Noteer de bundelgrootte van `dist/assets/*.js`.
- Noteer de kwetsbaarheden per pakket. Let op het verschil tussen productie (`--omit=dev`) en ontwikkelaarstools.

### Stap 4: hypothesen verifiëren met een reproductie

Schrijf voor elk punt een test of reproductie in `audit/` en noteer het resultaat: bevestigd, weerlegd, of niet te verifiëren.

**Android**

- H-A1: `AppStore.init` crasht als de JSON in SharedPreferences kapot is. Bekijk `Store.kt`: `JSONObject(v2)` staat niet in een try-blok. Reproduceer met een Robolectric-test.
- H-A2: bij een onbekende dataversie (`versie` ongelijk aan 2) valt `readV2` terug op `Db.seeded()`, en het `save()` aan het eind van `init` overschrijft de bestaande data. Reproduceer en controleer of de oude waarde ergens bewaard blijft.
- H-A3: `allowBackup="true"` in het manifest, zonder extraction rules. Verwacht na de aanpassing: `allowBackup="false"`. Controleer ook dat er geen `BackupAgent`, geen `fullBackupContent` en geen Google-backup-code bestaat.
- H-A4: wat staat er precies in de SharedPreferences? Vergelijk met de export. Controleer of de export compleet is (habits, afvinkingen, personen, taken, archief, instellingen).

**Web**

- H-W1: bij een onleesbare of onbekende opslag vervangt `state.ts` (`init`) de data door `Db.seeded()` en slaat dat direct op. Reproduceer met een vitest-test met een kapotte localStorage-waarde.
- H-W2: bij een volle localStorage gaat een opslag verloren zonder melding (`writeStored` vangt de fout stilzwijgend af). Reproduceer met een mock die `setItem` een `QuotaExceededError` laat gooien en controleer of de gebruiker iets te zien krijgt.
- H-W3: de .ics-herinneringen houden geen rekening met afvinken en pauze. `Calendar.reminders()` kijkt niet naar `db.settings.paused` en niet naar afvinkingen. Reproduceer en controleer of de README of de app dit uitlegt.
- H-W4: teksten staan deels in `src/i18n/*.json` (788 sleutels) en deels in `src/ui/webtext.ts` (ongeveer 35 teksten, 5 talen, ongeveer 33 aanroepen van `webText`). Controleer: ontbreken sleutels in een taal, zijn er lege of identieke vertalingen, en welke teksten staan alleen in `webtext.ts`?
- H-W5: vergelijk de 798 sleutels van Android (`app/src/main/resources/i18n/*.json`) met de 788 sleutels van de web-JSON. Noteer de 10 Android-only sleutels en controleer of de web-equivalenten in `webtext.ts` staan.

**Versleutelde export (beide platforms)**

- H-E1: de export is standaard versleuteld volgens sectie 3a (PBKDF2-HMAC-SHA256, AES-256-GCM, de vaste parameters). Controleer de daadwerkelijke algoritmen en parameters in de code.
- H-E2: een verkeerd wachtwoord geeft een foutmelding en wijzigt de bestaande data niet.
- H-E3: een export van Android importeert op web en andersom (kruisimport, met de testvectoren uit sectie 3a).
- H-E4: het wachtwoord wordt niet opgeslagen, niet gelogd en niet in localStorage of SharedPreferences gezet.
- H-E5: een gewijzigde koptekst of een gewijzigd byte in de ciphertext wordt geweigerd (AAD en GCM-tag).

### Stap 5: live site

Test `https://tkelder.github.io/crosshabit-web/` in een headless browser (Playwright).

- Laadt de app zonder fouten in de console?
- Werkt de app offline na een eerste bezoek (service worker `sw.js`)?
- Lukt het een habit toe te voegen, af te vinken en de pagina te verversen? Blijven de gegevens staan?
- Lukt de export en de import van het JSON-bestand?
- Vergelijk de gepubliceerde branch `gh-pages` met `main`. Op het moment van de vorige review: `main` op `edd77fd`, `gh-pages` op `e463fc4` ("Publicatie edd77fd"), en de bundel `assets/index-DjymzkvA.js`. Controleer of dat nog klopt.
- Controleer de gepubliceerde site op externe verzoeken (analytics, CDN's, trackers).

### Stap 6: prestaties

- Maak een test met 5000 afvinkingen verspreid over ongeveer 3 jaar en ongeveer 10 habits.
- Meet in Android-code de duur van `Db.todayParts()` en `planned()` (in Model.kt), en in de webcode van de overeenkomstige functies in `src/core/model.ts`.
- Meet de grootte van de opgeslagen JSON, zowel in Android (SharedPreferences) als in de web (localStorage).
- Meet de tijd van één `save()`-aanroep met dezelfde dataset.
- Let op de bekende risicopunten: `hasCheckOn()` doorloopt alle afvinkingen per habit, en elke wijziging schrijft de hele database opnieuw.

### Stap 7: privacy en permissies

- Zoek naar logging (`Log.`, `console.log`), externe verzoeken (`http`, `fetch`, `XMLHttpRequest`) en externe scripts in `index.html`.
- Controleer `AndroidManifest.xml`: welke permissies zijn er, en is elke permissie nodig? Let op: `INTERNET` mag niet aanwezig zijn. Controleer `allowBackup`.
- Controleer de exacte-alarm-aanpak (zie sectie 0): `SCHEDULE_EXACT_ALARM` met `maxSdkVersion="32"`, `USE_EXACT_ALARM`, en of er een toestemmingsvraag bestaat voor API 31 en 32.
- Controleer de export (zie sectie 3a): standaard versleuteld, onversleuteld alleen na een bewuste keuze met waarschuwing, en het wachtwoord nergens opgeslagen of gelogd.
- Controleer of de exportbestanden persoonsgegevens bevatten die niet nodig zijn (bijvoorbeeld de naam van de app-versie of tijdstempels die herleidbaar zijn).

### Stap 8: gewenste eindsituatie controleren

Controleer per punt of de code en de teksten aan de beslissingen in sectie 0 voldoen. Dit zijn geen bevindingen als ze al goed zijn, maar wel als ze ontbreken.

| Nr | Controle | Gewenst |
|---|---|---|
| G1 | Manifest Android | `allowBackup="false"`, geen Google-backup-code |
| G2 | README | Zegt dat er geen automatische back-up is en hoe te exporteren |
| G3 | Instellingen Android | Tekst bij Exporteren/Importeren over handmatige export |
| G4 | Export-herinnering Android | Aanwezig, met bewaarde datum van laatste export |
| G5 | Export-herinnering web | Aanwezig, met bewaarde datum van laatste export |
| G6 | Export onversleuteld | Alleen na bewuste keuze met waarschuwing, op beide platforms (zie 3a) |
| G7 | Exacte alarmen Android 13+ | Waarschuwing in Instellingen als `canExact()` false is |
| G8 | Exacte alarmen Android 12 | Uitleg en knop naar `ACTION_REQUEST_SCHEDULE_EXACT_ALARM` |
| G9 | Batterij-instellingen | Uitleg met link naar `ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS` |
| G10 | Web herinneringen | Uitleg dat afvinken en pauze niet in de agenda worden meegenomen |
| G11 | Web verhuizing | Waarschuwing dat gegevens aan het adres gebonden zijn (bestaat in `docs/`) |
| G12 | Geen Google-account-optie | Nergens in code, teksten of README |
| G13 | Export versleuteld | Standaard met wachtwoord en bevestigingsveld, volgens sectie 3a |
| G14 | Wachtwoord bij import | Veld alleen bij `versleuteld: true`; verkeerd wachtwoord wijzigt niets |
| G15 | Kruisimport | Testvectoren uit sectie 3a slagen op Android en web |
| G16 | Wachtwoord geheim | Niet opgeslagen, niet gelogd, niet in localStorage of SharedPreferences |
| G17 | Integriteit | Gewijzigde koptekst of ciphertext wordt geweigerd |
| G18 | Wachtwoordtekst | Waarschuwing dat een vergeten wachtwoord betekent dat de export onbruikbaar is |

## 3a. Versleutelde export (bindende specificatie)

**Vaste parameters.** Deze waarden moeten op beide platforms gelijk zijn.

- Sleutelafleiding: PBKDF2-HMAC-SHA256, standaard 600.000 iteraties, zout van 16 bytes (willekeurig per export).
- Versleuteling: AES-256-GCM, IV van 12 bytes (willekeurig per export), authenticatietag van 128 bit.
- Geassocieerde gegevens (AAD): exact deze tekst, als UTF-8: `formaat=1;kdf=PBKDF2-SHA256;iteraties=<getal>;zout=<zout-base64>`. Een gewijzigde koptekst wordt geweigerd.
- Wachtwoord: eerst Unicode NFC normaliseren, en dan pas de UTF-8-bytes gebruiken. Zo geeft hetzelfde wachtwoord op elk toetsenbord hetzelfde resultaat.
- Iteraties worden gecontroleerd vóór de sleutelafleiding. Een ongeldig aantal wordt dus geweigerd zonder de dure berekening.
- Wachtwoord: minimaal 8 tekens, met een bevestigingsveld bij export.
- Foutmeldingen zijn vertaalsleutels in alle vijf talen, niet vaste Nederlandse tekst.
- Sleutelafleiding draait niet op de hoofdthread (Android) of op de UI-thread (web). Toon een voortgangsindicator.

**Bestandsformaat (envelop):**

```json
{
  "app": "habit-tracker",
  "formaat": 1,
  "versleuteld": true,
  "kdf": "PBKDF2-SHA256",
  "iteraties": 600000,
  "zout": "<base64>",
  "iv": "<base64>",
  "data": "<base64 van ciphertext en tag>"
}
```

`formaat` is de versie van de envelop en staat los van de dataversie (`versie: 2`) in de JSON die erin zit. Eerdere voorbeelden gebruikten `versie: 3`. Dat is vervangen om verwarring met de dataversie te voorkomen.

Een onversleutelde export blijft het bestaande formaat (`versie: 2`) en blijft importeerbaar.

**Importregels**

- Herkenning: `versleuteld: true` betekent dat het wachtwoordveld verschijnt. Anders wordt het bestand direct geïmporteerd.
- Iteraties buiten 100.000 tot 2.000.000 worden geweigerd.
- Een verkeerd wachtwoord en een beschadigd bestand geven dezelfde melding: "Wachtwoord onjuist of bestand beschadigd". De bestaande data blijft ongewijzigd. Pas na geslaagde ontsleuteling en controle van de inhoud wordt er iets vervangen.
- Het wachtwoord wordt niet opgeslagen, niet gelogd en niet in localStorage of SharedPreferences gezet.

**Implementatie (referentie; de audit verifieert, bouwt niet)**

- Android: `SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256")` en `Cipher.getInstance("AES/GCM/NoPadding")`. Controleer dat beide op minSdk 26 beschikbaar zijn.
- Web: `crypto.subtle.deriveKey` met PBKDF2 (SHA-256) en `crypto.subtle.encrypt` met AES-GCM 256. Dit vereist een beveiligde context (https of localhost). De site draait op https.

**Uitkomst van de eerste implementatietest** (zie `export-crypto-werkmap.zip`): de Kotlin-kern slaagt 12 van 12 tests, de Web Crypto-referentie 11 van 11, en de kruisimport werkt in beide richtingen. De webversie weigert de envelop nu nog (`parseImport` geeft `null`), wat een wijziging in de webimport vereist.

**Testvectoren (verplicht)**

Eén gedeeld testbestand in `audit/vectoren/` bevat een vaste versleutelde export, het wachtwoord en de verwachte inhoud. Beide platforms moeten dat bestand ontsleutelen. Verplichte tests:

1. Roundtrip: export en import geven dezelfde data, op beide platforms.
2. Kruisimport: een Android-export importeren op web en andersom.
3. Verkeerd wachtwoord: foutmelding, data ongewijzigd.
4. Eén gewijzigd byte in de ciphertext: geweigerd.
5. Gewijzigde koptekst (bijvoorbeeld `iteraties`): geweigerd door de AAD.
6. Iteraties buiten het bereik: geweigerd.
7. Onversleutelde export (versie 2): importeert nog steeds.
8. Ongeldige base64 of ontbrekende velden: nette foutmelding, geen crash.

**Prestaties.** Meet de duur van de sleutelafleiding met 600.000 iteraties op een oud of traag toestel. Het doel is minder dan ongeveer 3 seconden. Noteer de gemeten tijd. Overschrijding is een middelbare bevinding. De oplossing is een ander standaardaantal iteraties, mogelijk omdat het aantal in het bestand wordt opgeslagen.

## 3. Testen op een echt toestel (handmatig, buiten de audit)

Deze stappen kan Claude Code niet uitvoeren. Noteer ze als "te testen door de eigenaar".

- **Back-up:** zet een habit en een afvinking aan, zet de telefoon een back-up klaar of laat een overzetting naar een ander toestel lopen, en controleer of de app daarna met de gegevens terugkomt. Verwacht: nee. Let ook op fabrikantenback-ups zoals Samsung Smart Switch. Dat kan niet voor elk merk worden gegarandeerd.
- **Exacte timing:** plan een herinnering over 2 minuten, blokkeer de telefoon zonder de app te openen en noteer het moment. Herhaal dit op Android 12, 13, 14 en 15.
- **Alarmen controleren:** `adb shell dumpsys alarm | grep -A3 app.crosshabit`
- **Doze simuleren:** `adb shell dumpsys deviceidle force-idle`, daarna `adb shell dumpsys deviceidle unforce`.
- **Permissie intrekken:** zet "Wekkers en herinneringen" uit in de systeeminstellingen en controleer of de waarschuwing in de app verschijnt.
- **Fabrikantenmerken:** test op een Samsung- en een Xiaomi-toestel, daar gaan meldingen het vaakst mis.
- **Web:** voeg een habit met tijd toe, exporteer het .ics-bestand, importeer het in een agenda-app en controleer of de afspraak er staat. Vink de habit daarna af en controleer of de herinnering nog komt.

## 4. Vorm van het rapport: AUDIT.md

Schrijf `AUDIT.md` in de hoofdmap van de repository. Gebruik deze structuur:

1. **Samenvatting** (maximaal 10 regels): wat is getest, wat zijn de drie belangrijkste bevindingen.
2. **Omgeving**: versies van Node, JDK, Android SDK, Gradle, besturingssysteem, Playwright, en de gebruikte commit-hashes.
3. **Versies en geschiedenis** (stap 1).
4. **Resultaten van de builds en tests** (stap 2 en 3): een tabel met commando, resultaat en aantal tests.
5. **Bevindingen**. Per bevinding:
   - **ID** (bijvoorbeeld `AUD-001`)
   - **Ernst**: hoog, middel of laag
   - **Onderdeel**: Android, web of beide
   - **Bestand en regel**
   - **Bewijs**: testresultaat, reproductie of citaat
   - **Status**: bevestigd, weerlegd of niet te verifiëren
   - **Concrete oplossing**
6. **Gewenste eindsituatie** (stap 8): de tabel G1 t/m G12 met de status per punt.
7. **Beoordeling per onderdeel**: privacy, gegevensveiligheid, herinneringen, tests, vertalingen, prestaties, onderhoudbaarheid, documentatie. Een score op 10 met één regel toelichting.
8. **Prioriteitenlijst**: eerst hoge bevindingen, daarna de punten die voor een gebruiker het meeste uitmaken.
9. **Niet geverifieerde aannames**: alles wat je niet kon testen en waarom.
10. **Handmatige testen** (sectie 3): een checklist die de eigenaar zelf uitvoert.

## 5. Bekende eerdere bevindingen (om te verifiëren, niet om over te nemen)

Deze bevindingen komen uit een eerdere statische review. Verifieer ze, en noteer als er iets anders blijkt.

- Android H1 (hoog): crash bij beschadigde opslag. Zie H-A1.
- Android H2 (hoog): overschrijven bij onbekende versie. Zie H-A2.
- Android H3 (hoog): automatische back-up tegenspreekt de privacybelofte. Opgelost in het ontwerp door `allowBackup="false"`. Controleer of dat in de code zit.
- Android M2 (middel): `USE_EXACT_ALARM`. Besloten: blijft staan voor F-Droid. Controleer de uitleg in de README en Instellingen.
- Android M1 (middel): elke wijziging schrijft de hele database weg. 77 aanroepen van `save()` of `commit()`.
- Android M4 (middel): `hasCheckOn()` in Model.kt doorloopt alle afvinkingen per habit.
- Android M5 (middel): Model.kt telt 1.028 regels.
- Android M6 (middel): ongeveer vijftien migratiestappen draaien bij elke start (`addMissingDefaults`).
- Android M7 (middel): globale singletons (`AppStore`, `Ui`).
- Android M8 (middel): lege dagenselectie wordt in `createHabit` en `editHabit` omgezet naar alle dagen (`days.ifEmpty { ALL_DAYS }`), terwijl elders een lege lijst "geen dagen" betekent.
- Android M9 (middel): vier lege catch-blokken, geen logging.
- Web: 128 tests slagen, `tsc` strict slaagt, `npm audit --omit=dev` geeft 0 kwetsbaarheden (op het moment van de review). Ontwikkelaarstools hebben 2 kritieke en 1 hoge (vitest, vite).

## 6. Omgeving en uitgangspunten

- Repository Android: `crosshabit-main` (zip, versie 5.7, versionCode 42). Controleer of er een `.git` map is, anders geen git-geschiedenis.
- Repository web: `tkelder/crosshabit-web` op GitHub (één commit in de gekloonde kopie: `edd77fd`).
- Doelgroep van de app: persoonlijk gebruik, distributie via F-Droid of een eigen APK.
- Talen: nl, en, de, fr, es.

Als iets in deze instructie niet klopt met de code die je aantreft, ga uit van de code, en meld het verschil in het rapport.
