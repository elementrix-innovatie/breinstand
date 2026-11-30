# Breinstand: AI uit op schoolchromebooks

Voor de beheerder van de Google Admin-console van de school. Je hebt geen technische kennis nodig. Je plakt één ID en zet een paar instellingen om. Reken op een kwartier.

Google laat scholen de Gemini-app uitzetten, maar de AI-modus in Google Zoeken niet. Breinstand zet die toch uit, samen met het AI-overzicht boven de zoekresultaten en bekende AI-chatbots. Leerlingen krijgen gewone zoekresultaten met links. Breinstand is gratis en gemaakt door Elementrix Innovatie.

Doe alles voor de organisatie-eenheid met de **leerlingaccounts**. Voor leraren staat AI altijd aan. Hoe je dat regelt, staat in *Leraren: AI altijd aan*.

## Waar zit AI op een school-Chromebook?

AI zit op drie plekken. Een extensie kan alleen de eerste plek tegenhouden. De andere twee zet je uit met instellingen in de Admin-console. Deze handleiding regelt alle drie.

| Plek | Voorbeelden | Wie zet het uit |
|---|---|---|
| **Websites** | AI-modus en AI-overzicht in Google Zoeken, Gemini, Gemini Notebook, Google Lens, Google Labs, ChatGPT, Copilot en andere chatbots | Breinstand (stap 1) |
| **Chrome en ChromeOS zelf** | AI-knop in de adresbalk, Gemini in Chrome, Lens via het menu, Help me lezen en Help me schrijven, AI-afbeeldingen, AI-achtergronden, spraaktypen met Gemini, AI-model op het apparaat | Chrome-instellingen (stap 2) |
| **Google Workspace** | Gemini-app, Gemini Notebook, Gemini in Classroom, Gemini in Gmail, Documenten en Presentaties | Workspace-instellingen (stap 3) |

## Stap 1: Breinstand installeren (2 minuten)

1. Ga in de Google Admin-console naar **Apparaten → Chrome → Apps en extensies → Gebruikers en browsers**. Kies links de organisatie-eenheid van de leerlingen.
2. Klik rechtsonder op het gele plusje en kies om een extensie toe te voegen via haar ID (in het Engels: *Add Chrome app or extension by ID*). Plak de ID van Breinstand: `jdmgmmihbnijceokdbjjpjpkpghblaae`. Laat de bron op *Chrome Web Store* staan en klik op *Opslaan*.
3. Kies bij *Installatiebeleid* voor *Afgedwongen installeren*, in de versie die de extensie ook vastzet op de werkbalk van de browser (in het Engels: *Force install + pin to browser toolbar*). Dan kan een leerling haar niet uitzetten of verwijderen. Het icoon staat dan ook altijd bovenaan in Chrome, en dat hebben leerlingen nodig voor de lescode.

Breinstand staat niet-vermeld in de Chrome Web Store. Via zoeken vind je het daar dus niet, maar met de ID werkt het altijd. Zonder verdere instelling staat AI uit. Dit werkt ook als de Chrome Web Store voor leerlingen uit staat, zoals SIVON adviseert. Google houdt Breinstand daarna zelf bijgewerkt.

## Leraren: AI altijd aan

Leraren gebruiken AI zonder tijdslimiet. Breinstand werkt per organisatie-eenheid, dus je regelt dat bij de eenheid van de leraren. Je hebt twee mogelijkheden:

- **Installeer Breinstand niet bij de leraren.** Dan merken leraren er niets van.
- **Installeer Breinstand ook bij de leraren, in de leraarsmodus.** Breinstand blokkeert dan niets. De leraar ziet wel de lescode, om AI in de les aan te zetten voor leerlingen. Met één klik staat die code groot op het digibord. Kies ook hier *Afgedwongen installeren* met vastzetten op de werkbalk. Plak bij de eenheid van de leraren in het veld voor het beleid van de extensie (in het Engels: *Policy for extensions*):

   ```json
   { "rol": { "Value": "leraar" }, "lescode": { "Value": "VERVANG DIT DOOR JULLIE EIGEN GEHEIME ZIN" } }
   ```

   Vervang de tekst in hoofdletters door jullie eigen geheime zin. Hoe je die kiest, staat in *AI tijdelijk aanzetten voor een les of project*.

Zitten leraren en leerlingen in dezelfde organisatie-eenheid? Zet de leraren dan in een eigen eenheid. Anders krijgen leraren dezelfde stand als leerlingen.

Let op: de instellingen uit stap 2 en 3 zet je alleen bij de leerlingen. Leraren houden dan ook Gemini in Chrome en de AI in Google Workspace.

## Stap 2: AI in Chrome en ChromeOS uitzetten (3 minuten)

Ga naar **Apparaten → Chrome → Instellingen**. Je komt dan op *Instellingen voor gebruikers en browsers*. Zoek met het zoekveld bovenaan op deze instellingen:

| Zoek op | Zet op | Wat het doet |
|---|---|---|
| *Standaardbeleid voor generatieve AI* (`GenAiDefaultSettings`) | *Generatieve AI-functies niet toestaan* | De hoofdschakelaar. Zet in één keer uit: Gemini in Chrome, de AI-knop in de adresbalk, Lens, Help me lezen, Help me schrijven, AI-afbeeldingen, AI-achtergronden, AI-fotobewerking, spraaktypen met Gemini en AI bij formulieren. |
| *Instellingen voor lokaal basismodel* (`GenAILocalFoundationalModelSettings`) | *Model niet downloaden* | Chrome downloadt dan geen AI-model. Zonder deze instelling kan elke website AI op de Chromebook zelf gebruiken. |
| *Chrome-suggesties* (`ChromeSuggestionsSettings`) | Uit | Chrome stelt dan zelf geen AI-functies voor. Deze instelling staat nog niet in elke Admin-console. Vind je haar niet? Sla haar dan over. |

**Let op:** standaard staat de hoofdschakelaar voor schoolaccounts op *Toestaan*. Heb je eerder een losse AI-instelling op *Toestaan* gezet, zoals de AI-modus of Gemini? Dan wint die losse instelling van de hoofdschakelaar. Zet die dan ook op *Niet toestaan*.

## Stap 3: AI in Google Workspace uitzetten (3 minuten)

Ga in het menu naar **Generatieve AI** en kies de organisatie-eenheid van de leerlingen. Klik op een dienst en zet bij *Servicestatus* de juiste keuze aan.

| Dienst | Zet op | Wat het doet |
|---|---|---|
| *Gemini-app* | Uit, of aan voor AI-lessen | De chatbot van Google. Wil je Gemini in AI-lessen gebruiken? Laat de app dan aan. Breinstand houdt de Gemini-website dicht, behalve tijdens een les met lescode (zie hieronder). |
| *Gemini Notebook* (vroeger NotebookLM) | Uit | AI die bronnen samenvat en vragen beantwoordt |
| *Gemini in Classroom* | Uit | AI in Classroom. Sinds augustus 2026 ook voor leerlingen van alle leeftijden beschikbaar. |
| *Gemini voor Workspace* | Uit, per app | AI in Gmail, Documenten, Presentaties, Spreadsheets en Drive |
| *Colab* (bij **Apps → Aanvullende Google-services**) | Uit | Colab heeft Gemini ingebouwd. Leerlingen kunnen daar dus met AI chatten. Bij scholen staat Colab standaard uit. Controleer dat. |

**YouTube** heeft eigen AI-functies, zoals een samenvatting of een vraag stellen over een video. Daar vonden wij geen aparte schakelaar voor. Wil je die ook kwijt? Zet YouTube dan op beperkt of uit voor leerlingen. Video's die een leraar in Classroom zet, blijven werken.

## Stap 4: de omwegen dichtzetten (7 minuten)

Een slimme leerling zoekt een weg om Breinstand heen. Ga naar **Apparaten → Chrome → Instellingen** en zoek op deze instellingen. Ze staan bij *Instellingen voor gebruikers en browsers* of bij *Apparaat*. Veel scholen hebben er al een paar goed staan.

| Zoek op | Zet op | Waarom |
|---|---|---|
| *Incognitomodus* | *Incognitomodus niet toestaan* | Extensies werken niet in een incognitovenster. |
| *Gastmodus* en *Inlogbeperking* (bij *Apparaat*), *Gastmodus voor de browser* | Uit / alleen schoolaccounts | Een gast of een privé-account heeft Breinstand niet. |
| *Toestaan/blokkeren* (bij **Apps en extensies → Gebruikers en browsers → Aanvullende instellingen**) | *Alle apps blokkeren, toelatingslijst wordt beheerd door beheerder* | Een leerling kan dan zelf geen extensie installeren die Breinstand tegenwerkt. Breinstand blijft werken, want dat installeer je afgedwongen. |
| *Ontwikkelaarsmodus voor pagina Extensies* (`ExtensionDeveloperModeSettings`) | *Gebruik van de ontwikkelaarsmodus op de pagina Extensies niet toestaan* | Anders laadt een leerling een eigen extensie van een USB-stick of uit Downloads. Chrome past de regels van Breinstand niet toe op een andere extensie. Zo'n extensie komt dus overal langs. |
| *Ontwikkelaarstools* (`DeveloperToolsAvailability`) | *Gebruik van ingebouwde ontwikkelaarstools nooit toestaan* | Met de ontwikkelaarstools kan een leerling ook een eigen extensie laden. |
| *URL-blokkering* (`URLBlocklist`) | Zet `chrome://policy` bij *Geblokkeerde URL's* | Op die pagina ziet een leerling de instellingen van Breinstand, ook de geheime zin van de lescode. Daarmee kan een slimme leerling zelf lescodes uitrekenen. |
| *Linux* | Uit | Een andere browser in Linux omzeilt Chrome. |
| *Google Play* | Uit, of alleen goedgekeurde apps | De Android-apps van Google en Gemini hebben eigen AI. |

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

## AI tijdelijk aanzetten voor een les of project

Leerlingen moeten leren werken met AI, maar het liefst in een les met een leraar erbij. Daarvoor heeft Breinstand een **lescode**. De leraar zet AI zelf aan voor de klas, zonder de beheerder.

**Hoe het werkt in de klas:**
1. De leraar klikt op het icoon van Breinstand en ziet een code van 6 cijfers. De code wisselt elke 10 minuten.
2. De leraar klikt op *Toon op het bord*. De code staat dan groot op het scherm, en een nieuwe code verschijnt vanzelf. Met *Volledig scherm* vult de code het hele digibord.
3. Elke leerling klikt op Breinstand, typt de code en klikt op *AI aanzetten*.
4. AI staat dan een lesduur lang aan op die Chromebook, standaard 60 minuten. Daarna gaat AI vanzelf weer uit. Met *AI nu weer uitzetten* kan het eerder.

**Eenmalig instellen door de beheerder (2 minuten):**

1. Bedenk een eigen geheime zin van minstens 16 tekens, bijvoorbeeld een zin uit een boek in jullie schoolbibliotheek. Deel die zin met niemand. Gebruik niet de tekst uit het voorbeeld hieronder: Breinstand weigert die, en dan werkt de lescode niet.
2. Installeer Breinstand ook bij de **leraren**, in de leraarsmodus (zie *Leraren: AI altijd aan*). Gebruik daar dezelfde geheime zin.
3. Plak bij de organisatie-eenheid van de **leerlingen**:

   ```json
   { "lescode": { "Value": "VERVANG DIT DOOR JULLIE EIGEN GEHEIME ZIN" }, "lesduur": { "Value": 60 } }
   ```

Gebruik bij leraren en leerlingen precies dezelfde zin. Ons advies: geef elke groep of bouw een eigen zin, met de leraren van die groep. Een code werkt dan alleen in die groep. Wissel de zin elke periode, en meteen als je denkt dat leerlingen hem kennen.

**Waarom slimme leerlingen dit niet omzeilen:**
- Een code werkt maar 10 tot 20 minuten. Een code van gisteren of van het vorige lesuur werkt niet.
- Na 5 verkeerde codes moet een leerling 10 minuten wachten. Raden heeft dus geen zin.
- De lescode werkt alleen op schooldagen tussen 7.00 en 18.00 uur. 's Avonds en in het weekend, als leerlingen thuis huiswerk maken, helpt een code dus niet.
- De geheime zin staat in het beleid op elke Chromebook. Blokkeer daarom `chrome://policy` voor leerlingen (stap 4). Anders kan een slimme leerling de zin lezen en zelf codes uitrekenen.
- AI gaat altijd vanzelf weer uit, ook als de leerling de Chromebook dichtklapt.
- Haal je de geheime zin weg, dan gaat AI uit zodra de Chromebook de nieuwe instelling binnen heeft. Dat duurt meestal een paar minuten.

**Wat er opengaat:** alles wat Breinstand zelf tegenhoudt, dus Google Zoeken met AI, de AI-websites van Google (zoals Gemini) en de AI-chatbots. De instellingen uit stap 2 en 3 blijven zoals ze zijn.

Een leerling kan een code wel binnen 10 minuten doorsturen naar een klasgenoot. Die heeft dan ook een les lang AI. Wil je dat risico kleiner maken? Kies dan een kortere lesduur.

## Een andere stand per groep (niet verplicht)

Klik in de Admin-console op Breinstand. Plak in het veld voor het beleid van de extensie (in het Engels: *Policy for extensions*) één van deze voorbeelden.

AI alleen tijdens vaste lessen, bijvoorbeeld een les over AI op dinsdag:

```json
{
  "stand": { "Value": "begeleid" },
  "lestijden": { "Value": [{ "dag": "di", "van": "10:00", "tot": "11:00" }] }
}
```

AI aan, bijvoorbeeld voor een groep die dat mag:

```json
{ "stand": { "Value": "aan" } }
```

| Stand | Wat de leerling krijgt |
|---|---|
| `uit` (standaard) | Geen AI in Google Zoeken, geen AI-websites en geen AI-chatbots |
| `begeleid` | AI alleen tijdens de lestijden die je opgeeft, met de leraar erbij. Daarbuiten uit. |
| `aan` | Google en de chatbots zoals ze geleverd worden |

Dagen schrijf je als `ma`, `di`, `wo`, `do`, `vr`, `za` of `zo`. Tijden schrijf je als `09:30`. Een fout in de instelling zet AI uit, niet aan.

Lestijden gelden in de Nederlandse tijd. Een leerling die de tijdzone van de Chromebook verandert, kan een les dus niet naar voren halen.

De stand geldt alleen voor wat Breinstand zelf regelt. De instellingen uit stap 2 en 3 zet je per organisatie-eenheid zelf. Wil een groep tijdens een les AI gebruiken? Zet die groep dan in een eigen organisatie-eenheid.

## Controleren

Klik op een leerling-Chromebook op het icoon van Breinstand. Je ziet dan welke stand geldt. Zoek daarna op *spreekbeurt over vulkanen*. Je krijgt alleen links. Open chatgpt.com. Chrome meldt dat een extensie de pagina blokkeert. Controleer ook dat er geen Gemini-knop in Chrome staat.

## Kan de school Breinstand vertrouwen?

- **Geen persoonsgegevens.** Breinstand leest geen pagina's, slaat niets op en verstuurt niets. Er is geen account en geen server. Elementrix ontvangt dus geen gegevens en is geen verwerker. Een verwerkersovereenkomst is daarom niet nodig. Leg dit wel vast in je eigen beoordeling, want de verwerkersovereenkomst met Google dekt de Chrome Web Store niet.
- **Waarom Chrome toegang tot Google-pagina's vraagt.** Chrome laat een extensie een adres alleen omleiden als zij toegang heeft tot die website. Breinstand gebruikt die toegang alleen om zoekadressen om te leiden en om de knop naar de AI-modus te verbergen.
- **Gecontroleerd door Google.** Breinstand staat in de Chrome Web Store. Google controleert elke nieuwe versie voordat die in de Web Store komt.
- **Open broncode.** De volledige code staat openbaar op [github.com/elementrix-innovatie/breinstand](https://github.com/elementrix-innovatie/breinstand), onder de Europese open-sourcelicentie EUPL-1.2. Je ICT-partner kan precies nakijken wat Breinstand doet.

## Programma voor klasbeheer

Kan je programma websites blokkeren op een woord in het adres? Blokkeer dan `udm=50`. Dan kan een leraar de AI-modus ook per les blokkeren. Dat werkt naast Breinstand.
