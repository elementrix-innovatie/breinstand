# Breinstand: AI uit op schoolchromebooks

Voor de beheerder van de Google Admin-console. Begin met één testgroep. Volg de drie stappen onder **Basis** en controleer de werking op een beheerde Chromebook voordat je Breinstand voor meer leerlingen instelt.

## Basis: drie stappen

| Klaar | Stap | Wat je doet |
|---|---|---|
| ☐ | **1. Installeren** | Voeg Breinstand toe met de ID en zet het vast |
| ☐ | **2. Incognito** | Zet het incognitovenster uit |
| ☐ | **3. Gasten** | Laat alleen schoolaccounts inloggen |
| ☐ | **Controleren** | Test op een Chromebook van een leerling |

### Stap 1: Breinstand installeren

1. Ga in de Google Admin-console naar **Apparaten → Chrome → Apps en extensies → Gebruikers en browsers**. Kies links de organisatie-eenheid van de leerlingen.
2. Klik rechtsonder op het gele plusje en kies toevoegen via extensie-ID (in het Engels: *Add Chrome app or extension by ID*). Plak de ID van Breinstand: `jdmgmmihbnijceokdbjjpjpkpghblaae`. Laat de bron op *Chrome Web Store* staan en klik op *Opslaan*.
3. Kies bij *Installatiebeleid* voor *Afgedwongen installeren*, met vastzetten op de werkbalk (in het Engels: *Force install + pin to browser toolbar*).

Na installatie opent Google Zoeken in de stand *Web* en blokkeert Breinstand de chatbots op zijn lijst. Een leerling kan de afgedwongen extensie niet verwijderen. Updates komen via de Chrome Web Store. Gebruik de ID om Breinstand toe te voegen.

### Stap 2: incognito uitzetten

In een incognitovenster werkt Breinstand niet.

1. Ga naar **Apparaten → Chrome → Instellingen**. Kies de organisatie-eenheid van de leerlingen.
2. Zoek op *Incognitomodus*.
3. Kies *Incognitomodus niet toestaan* en klik op *Opslaan*.

### Stap 3: alleen schoolaccounts

Een gast of een privé-account heeft geen Breinstand. Veel scholen hebben dit al goed staan.

1. Ga naar **Apparaten → Chrome → Instellingen** en daar naar de instellingen voor het *Apparaat*. Kies de organisatie-eenheid van de Chromebooks.
2. Zoek op *Gastmodus* en zet die uit.
3. Zoek op *Inlogbeperking* en laat alleen accounts van de school inloggen. Klik op *Opslaan*.

### Controleren

Log op een beheerde Chromebook in als leerling uit de testgroep. Klik op het Breinstand-icoon en controleer of er ‘AI staat uit’ staat. Zoek op *spreekbeurt over vulkanen* en controleer of je links zonder AI-overzicht krijgt. Open daarna chatgpt.com. Chrome hoort de pagina te blokkeren.

## Extra: AI-instellingen en omwegen

Met A en B zet je ook AI-functies in Chrome en Google Workspace uit. Met C beperk je omwegen via extensies en andere browsers. Gebruik je lescodes? Voer C uit voordat je de lescode instelt.

| Onderdeel | Sla je dit over, dan kan een leerling nog |
|---|---|
| **A. Chrome** | Gemini en Lens in Chrome gebruiken, en AI-hulp bij het lezen en schrijven |
| **B. Google Workspace** | AI gebruiken in Documenten, Gmail, Classroom en Colab |
| **C. Omwegen** | Met een eigen extensie of een andere browser om Breinstand heen |

### A. AI in Chrome uitzetten

Ga naar **Apparaten → Chrome → Instellingen** en kies de organisatie-eenheid van de leerlingen. De technische namen in de tabel helpen je zoeken in de documentatie van Google.

| Zoek op | Zet op |
|---|---|
| *Standaardbeleid voor generatieve AI* (`GenAiDefaultSettings`) | *Generatieve AI-functies niet toestaan* |
| *Instellingen voor lokaal basismodel* (`GenAILocalFoundationalModelSettings`) | *Model niet downloaden* |
| *Chrome-suggesties* (`ChromeSuggestionsSettings`) | Uit. Vind je de instelling niet, sla deze dan over. |

Heb je eerder een losse AI-instelling op *Toestaan* gezet, zoals de AI-modus of Gemini? Die gaat dan voor. Zet haar ook op *Niet toestaan*.

### B. AI in Google Workspace uitzetten

Ga in het menu naar **Generatieve AI** en kies de organisatie-eenheid van de leerlingen. Klik op een dienst en kies bij *Servicestatus* wat hieronder staat. Colab vind je bij **Apps → Aanvullende Google-services**.

| Dienst | Zet op |
|---|---|
| *Gemini-app* | Uit. Wil je Gemini in AI-lessen gebruiken, laat de app dan aan. Breinstand houdt de website dicht buiten de les |
| *Gemini Notebook* (vroeger NotebookLM) | Uit |
| *Gemini in Classroom* | Uit |
| *Gemini voor Workspace* | Uit, per app |
| *Colab* | Uit. Bij scholen staat dit standaard al uit |

**YouTube** heeft eigen AI-functies. Daar vonden wij geen aparte schakelaar voor. Wil je die ook kwijt, zet YouTube dan op beperkt of uit voor leerlingen.

### C. Omwegen sluiten

Ga naar **Apparaten → Chrome → Instellingen**, tenzij hieronder iets anders staat.

| Zoek op | Zet op |
|---|---|
| *Toestaan/blokkeren* (bij **Apps en extensies → Gebruikers en browsers → Aanvullende instellingen**) | *Alle apps blokkeren, toelatingslijst wordt beheerd door beheerder*. Breinstand blijft werken |
| *Ontwikkelaarsmodus voor pagina Extensies* (`ExtensionDeveloperModeSettings`) | *Gebruik van de ontwikkelaarsmodus op de pagina Extensies niet toestaan* |
| *Ontwikkelaarstools* (`DeveloperToolsAvailability`) | *Gebruik van ingebouwde ontwikkelaarstools nooit toestaan* |
| *URL-blokkering* (`URLBlocklist`) | Zet `chrome://policy` bij *Geblokkeerde URL's* |
| *Linux* | Uit |
| *Google Play* | Uit, of alleen goedgekeurde apps |

## Bijlage 1: de lescode (niet verplicht)

Met een lescode zet een leraar AI zelf aan voor één les, zonder de beheerder.

### Instellen in vier stappen

1. Voer eerst **Extra, onderdeel C** uit. Daarmee beperk je de toegang tot de instellingen waarin de geheime zin staat.
2. Maak een geheime zin van minstens 16 tekens die je alleen voor Breinstand gebruikt. Houd die zin bij de beheerders. De leraar deelt alleen de lescode met leerlingen.
3. Installeer Breinstand ook bij de **leraren**, zoals in stap 1. Klik daarna op Breinstand en plak in het veld voor het beleid van de extensie (in het Engels: *Policy for extensions*) dit blok, met jullie zin op de plek van de hoofdletters:

   ```json
   { "rol": { "Value": "leraar" }, "lescode": { "Value": "VERVANG DIT DOOR JULLIE EIGEN GEHEIME ZIN" } }
   ```

4. Plak in hetzelfde veld bij de **leerlingen** dit blok, met precies dezelfde zin:

   ```json
   { "lescode": { "Value": "VERVANG DIT DOOR JULLIE EIGEN GEHEIME ZIN" }, "lesduur": { "Value": 60 } }
   ```

Zitten leraren en leerlingen in dezelfde organisatie-eenheid? Zet de leraren dan in een eigen organisatie-eenheid. Elke organisatie-eenheid heeft **één veld**: plak je een nieuwe tekst, dan verdwijnt de oude. Voor leraren blokkeert Breinstand niets.

### Zo werkt het in de klas

1. De leraar klikt op Breinstand en daarna op *Toon op het bord*. De code staat dan groot op het scherm.
2. Elke leerling klikt op Breinstand, typt de code en klikt op *AI aanzetten*.
3. AI staat 60 minuten aan en gaat daarna vanzelf uit. De leerling kan het ook eerder uitzetten.

Goed om te weten:
- Een code werkt 10 tot 20 minuten. Een leerling kan de code in die tijd doorsturen naar een klasgenoot.
- Na 5 foute codes moet een leerling 10 minuten wachten.
- De lescode werkt van maandag t/m vrijdag, van 07.00 tot 18.00 uur. Dat geldt ook in schoolvakanties.
- Geef elke bouw een eigen zin, en wissel de zin elke periode.

## Bijlage 2: vaste lestijden of AI altijd aan (niet verplicht)

Zonder instelling staat Breinstand in de stand *uit*. Plak bij de leerlingen **één** van deze blokken in het veld voor het beleid van de extensie. Het blok vervangt wat daar stond. Gebruik je een lescode, volg dan ook de stappen in bijlage 1.

AI aan tijdens een vaste les op dinsdag, en daarnaast een lescode:

```json
{
  "stand": { "Value": "begeleid" },
  "lestijden": { "Value": [{ "dag": "di", "van": "10:00", "tot": "11:00" }] },
  "lescode": { "Value": "VERVANG DIT DOOR JULLIE EIGEN GEHEIME ZIN" },
  "lesduur": { "Value": 60 }
}
```

Dagen schrijf je als `ma`, `di`, `wo`, `do`, `vr`, `za` of `zo`. De tijden zijn Nederlandse tijd. Wil je hierbij geen lescode, haal dan de laatste twee regels met tekst weg, en de komma achter `lestijden`.

AI altijd aan, bijvoorbeeld voor een groep die dat mag:

```json
{ "stand": { "Value": "aan" } }
```

De instellingen uit Extra A en B veranderen niet mee. Controleer die voor een groep die AI mag gebruiken.

## Wat Breinstand doet en niet doet

**In de stand uit:**
- Elke zoekopdracht op Google gaat naar de stand *Web*: alleen links, zonder AI-overzicht. Dat geldt voor alle 187 Google-domeinen, dus ook voor google.de.
- De AI-modus komt ook op *Web* uit. De knop ernaar is verborgen.
- Trucs in het adres, zoals `UDM=50` of `%75dm=50`, zijn getest en geblokkeerd. Dat geldt ook voor omwegen via een andere Google-server (zoals ipv4.google.com), via Google Translate en via een punt achter de domeinnaam.
- AI-websites van Google zijn geblokkeerd: Gemini, Gemini Notebook, AI Studio, Google Lens, Google Labs, Search Labs, Learn About, Scholar Labs en andere.
- Bekende AI-chatbots zijn geblokkeerd: ChatGPT, Copilot (ook in Microsoft 365), Claude, Perplexity, Meta AI, Grok, DeepSeek, Mistral, Duck.ai, LMArena, OpenRouter, QuillBot en andere. Ook als een leerling ze via Google Translate opent.
- Bing en Brave Search zijn geblokkeerd. Die zoekmachines tonen AI-antwoorden die je niet kunt uitzetten.
- DuckDuckGo gaat naar zijn eigen versie zonder AI (noai.duckduckgo.com).
- Afbeeldingen, video's, nieuws, boeken, Google Scholar, Translate, Classroom en Documenten werken gewoon.

**Wat het niet tegenhoudt:**
- AI op een telefoon of een computer thuis.
- AI die in andere websites of apps zit.
- Een nieuwe AI-chatbot die nog niet op de lijst staat. Wij houden de lijst bij. Updates komen vanzelf via de Chrome Web Store.

## Privacy en updates

- **Gegevens blijven op het apparaat.** Breinstand bewaart lokaal tot wanneer AI is aangezet en wanneer er een onjuiste lescode is ingevoerd. Voor de extensie is geen apart account nodig. Elementrix ontvangt via de extensie geen gegevens.
- **Toegang tot Google-pagina’s.** Breinstand gebruikt die toegang om zoekadressen om te leiden en de knop naar de AI-modus te verbergen.
- **Chrome Web Store.** Nieuwe versies worden bij de Chrome Web Store ter beoordeling ingediend. Gepubliceerde updates komen via Chrome binnen.
- **Open broncode.** De volledige code staat openbaar op [github.com/elementrix-innovatie/breinstand](https://github.com/elementrix-innovatie/breinstand), onder de Europese open-sourcelicentie EUPL-1.2. Je ICT-partner kan precies nakijken wat Breinstand doet.

## Programma voor klasbeheer

Kan je programma websites blokkeren op een woord in het adres? Blokkeer dan `udm=50`. Dan kan een leraar de AI-modus ook per les blokkeren. Dat werkt naast Breinstand.

