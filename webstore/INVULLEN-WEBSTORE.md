# Breinstand in de Chrome Web Store: wat je waar invult

Alles hieronder kopieer je naar het ontwikkelaarsdashboard van de Chrome Web Store
(https://chrome.google.com/webstore/devconsole). De afbeeldingen staan in deze map.

De teksten voor gebruikers zijn Nederlands. De uitleg over de toestemmingen is Engels, omdat de controleurs van Google die lezen.

## Pakket

Upload `dist/breinstand-0.9.0.zip` (maak hem opnieuw met `sh scripts/bouw.sh` als je iets hebt veranderd).
Het testpaneel zit er niet in.

## Tabblad "Store listing"

**Naam** (komt uit het pakket): Breinstand: brein aan, AI uit op schoolchromebooks

**Korte beschrijving** (komt uit het pakket): Zet generatieve AI uit op schoolchromebooks: de AI-modus en AI-overzichten in Google Zoeken en bekende AI-chatbots. Gratis.

**Beschrijving** (plak deze tekst):

```
Breinstand zet generatieve AI uit op de Chromebooks van leerlingen. De school bepaalt zelf wanneer AI wel mag.

Google laat scholen de AI-modus in Google Zoeken niet uitzetten. Breinstand doet dat wel. Leerlingen krijgen gewone zoekresultaten met links, zonder AI-overzicht. Bekende AI-chatbots zijn geblokkeerd, zoals ChatGPT, Gemini, Copilot en Perplexity. Bing en Brave Search ook, omdat die AI-antwoorden tonen die niet uit kunnen.

Voor wie
Breinstand is voor scholen met Chromebooks die worden beheerd in de Google Admin-console. De beheerder installeert Breinstand in één keer voor alle Chromebooks van de leerlingen. Een leerling kan het niet uitzetten.

Wat de school kiest
- Uit: geen AI in Google Zoeken en geen AI-chatbots. Dit is de standaard.
- Begeleid: AI alleen tijdens vaste lestijden.
- Aan: AI zoals de diensten het leveren.
- Lescode: een leraar zet AI zelf aan voor de les. Met één klik staat de code groot op het digibord. Leerlingen typen de code over. Na de les gaat AI vanzelf weer uit. De lescode werkt alleen op schooldagen tussen 7.00 en 18.00 uur.
- Leraren gebruiken AI altijd, zonder tijdslimiet.

Privacy
Breinstand leest geen pagina's en verstuurt niets. Op de Chromebook zelf bewaart het alleen tot hoe laat AI aanstaat en wanneer iemand een foute code typte. Er is geen account en geen server. Elementrix ontvangt geen gegevens van leerlingen of leraren.

Wat het niet doet
Breinstand werkt op de Chromebooks van school. Het werkt niet op een telefoon of op een computer thuis. AI die in andere apps zit, houdt het niet tegen.

Handleiding
De handleiding voor de beheerder staat op github.com/elementrix-innovatie/breinstand. Daar staat ook de volledige code.

Breinstand is gratis en gemaakt door Elementrix Innovatie. Vragen? Mail naar ties@elementrix.nl.
```

**Categorie:** Education (Onderwijs)

**Taal:** Nederlands

**Afbeeldingen** (in deze map):
- Pictogram van 128 × 128 (*Store icon*): upload `extension/icons/128.png`. Het dashboard haalt dit niet zelf uit het pakket.
- Schermafbeeldingen van 1280 × 800, in deze volgorde: `schermafbeelding-1.png` (brein aan, AI uit), `schermafbeelding-2.png` (de lescode),
  `schermafbeelding-4.png` (de lescode op het digibord) en `schermafbeelding-3.png` (de standen).
- Kleine promotietegel van 440 × 280: `promotietegel-440x280.png`.

**Website:** https://github.com/elementrix-innovatie/breinstand (de handleiding en de code; de website van Elementrix komt later)

**Supportadres:** ties@elementrix.nl

## Tabblad "Privacy"

**Single purpose description:**

```
Breinstand lets a school turn off generative AI on pupils' managed Chromebooks: AI Mode and AI Overviews in Google Search, and well-known AI chatbot websites. The school chooses per organisational unit when AI is allowed (off, only during set lesson times, or on), and a teacher can switch AI on for one lesson with a lesson code.
```

**Permission justification** (één tekst per toestemming):

- **declarativeNetRequest:**
  ```
  Static rules redirect Google Search requests to Google's own "Web" results (udm=14), which have no AI Overviews, remove the AI Mode parameter (udm=50), block other routes to AI Mode (alternative Google search hosts and the Google Translate proxy), block well-known AI chatbot websites and search engines whose AI answers cannot be switched off, and send DuckDuckGo searches to noai.duckduckgo.com. The rules match URLs only; no request or page content is read or stored.
  ```
- **Host permissions (Google search domains and duckduckgo.com):**
  ```
  Chrome only lets declarativeNetRequest redirect a request when the extension has host access to that site. Breinstand needs this for the redirects on Google's search domains (www.google.<tld> and google.<tld> only, so Gmail, Docs and Drive are out of reach) and on duckduckgo.com. The same access is used for one CSS-only stylesheet that hides links to Google's AI Mode. No page content is read.
  ```
- **scripting:**
  ```
  Registers and unregisters one CSS-only stylesheet (no JavaScript) on Google Search pages that hides links to AI Mode, depending on the school's setting.
  ```
- **storage:**
  ```
  Reads the school's settings from managed storage (set by the admin in the Google Admin console). Stores on the device only: until when a lesson code has switched AI on, and the times of wrong lesson codes, to stop guessing. Nothing is sent anywhere.
  ```
- **alarms:**
  ```
  Checks once a minute whether a lesson time or a lesson code has started or ended, so AI switches on and off on time.
  ```

**Remote code:** No, I am not using remote code.

**Data usage:** vink niets aan. Breinstand verzamelt geen van de genoemde gegevens. Vink de drie verklaringen onderaan aan
(geen verkoop aan derden, geen gebruik buiten het doel, geen gebruik voor kredietwaardigheid).

**Privacy policy URL:** https://raw.githubusercontent.com/elementrix-innovatie/breinstand/main/PRIVACY.md
(Breinstand verzamelt geen gegevens; deze verklaring zegt dat. Als de website live is, kan dit ook naar de privacypagina daar.)

## Tabblad "Distribution"

- **Visibility:** Unlisted (niet-vermeld).
- Er is geen prijsveld: extensies in de Chrome Web Store zijn altijd gratis.
- **Regions:** alle regio's (of alleen Nederland en België, als je dat liever hebt).

## Tabblad "Test instructions" (niet verplicht, wel handig)

Plak dit in het veld voor de controleurs:

```
Breinstand is meant for school Chromebooks managed in the Google Admin console. The school sets its choice through
chrome.storage.managed (see extension/schema.json). Without any policy the extension uses its safe default: AI off.
No account or login is needed to test it.

1. Install the extension and search https://www.google.com/search?q=volcano : the search lands on Google's own
   "Web" results (udm=14), without AI Overviews.
2. Open https://www.google.com/search?q=volcano&udm=50 (AI Mode): it also lands on the Web results.
3. Open https://chatgpt.com : the page is blocked by a declarativeNetRequest rule.
4. Click the extension icon: the pop-up explains that AI is off.

Teacher mode and the lesson code need a policy from the admin; the guide in the source repository explains them:
https://github.com/elementrix-innovatie/breinstand
```

Klik daarna rechtsboven op **Submit for review**.
