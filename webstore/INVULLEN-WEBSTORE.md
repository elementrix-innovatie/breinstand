# Breinstand in de Chrome Web Store: wat je waar invult

Alles hieronder kopieer je naar het ontwikkelaarsdashboard van de Chrome Web Store
(https://chrome.google.com/webstore/devconsole). De afbeeldingen staan in deze map.

De teksten voor gebruikers zijn Nederlands. De uitleg over de toestemmingen is Engels, omdat de controleurs van Google die lezen.

## Pakket

Upload `dist/breinstand-0.10.0.zip` als update van het bestaande item (maak hem opnieuw met `sh scripts/bouw.sh` als je iets hebt veranderd).
Het testpaneel zit er niet in.

## Tabblad "Store listing"

**Naam** (komt uit het pakket): Breinstand: brein aan, AI uit op schoolchromebooks

**Korte beschrijving** (komt uit het pakket): Zet generatieve AI uit op schoolchromebooks: de AI-modus en AI-overzichten in Google Zoeken en bekende AI-chatbots. Gratis.

**Beschrijving** (plak deze tekst):

```
Brein aan. AI uit. Tot de leraar AI aanzet.

Breinstand is een gratis Chrome-extensie voor scholen met beheerde Chromebooks. Als AI uitstaat, zoeken leerlingen in Google met gewone links, zonder AI-overzichten of AI-modus. Breinstand blokkeert ook bekende AI-chatbots, zoals ChatGPT, Gemini en Copilot.

De school kiest per leerlinggroep
- AI uit. Dit is de standaard.
- AI alleen tijdens vaste lestijden.
- AI altijd aan.
- Met een lescode kan de leraar AI ook voor één les toestaan.

Zo werkt de lescode
De leraar kiest 30, 60, 90 of 120 minuten, binnen het maximum dat de school instelt, en toont de code op het digibord. Leerlingen voeren de code één keer in. De gekozen duur gaat voor elke leerling in zodra die de code invoert. Daarna geldt de instelling van de school weer.

Voor scholen met beheerde Chromebooks
De beheerder installeert Breinstand via Google Admin. Een school kan met één testgroep beginnen. Breinstand werkt in Chrome. AI in andere apps of op websites buiten de blokkadelijst kan beschikbaar blijven.

Privacy
Breinstand werkt zonder eigen account of server. Het bewaart op de Chromebook tot wanneer AI tijdelijk aanstaat en wanneer een onjuiste code is ingevoerd. De extensie verstuurt die gegevens niet.

Breinstand is een kosteloos initiatief van Elementrix Innovatie. Vragen of een handleiding nodig? Mail naar ties@elementrix.nl.
```

**Categorie:** Education (Onderwijs)

**Taal:** Nederlands

**Afbeeldingen** (in deze map):
- Pictogram van 128 × 128 (*Store icon*): upload `extension/icons/128.png`. Het dashboard haalt dit niet zelf uit het pakket.
- Schermafbeeldingen van 1280 × 800, in deze volgorde: `schermafbeelding-1.png` (brein aan, AI uit), `schermafbeelding-2.png` (de lescode),
  `schermafbeelding-4.png` (de lescode op het digibord) en `schermafbeelding-3.png` (de standen).
- Kleine promotietegel van 440 × 280: `promotietegel-440x280.png`.

**Website:** gebruik https://apps.elementrix.nl/ zodra de Breinstand-website publiek bereikbaar is.

**Supportadres:** ties@elementrix.nl

## Tabblad "Privacy"

**Single purpose description:**

```
Breinstand lets a school turn off generative AI on pupils' managed Chromebooks: AI Mode and AI Overviews in Google Search, and well-known AI chatbot websites. The school chooses per organisational unit when AI is allowed (off, only during set lesson times, or on), and a teacher can enable AI for 30, 60, 90 or 120 minutes using a lesson code, up to the school's limit.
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
Install Breinstand. No login or policy is needed to test the default (AI off).
1. Search Google for "volcano": results open in Web mode (udm=14), without AI Overviews.
2. Open https://www.google.com/search?q=volcano&udm=50: it opens in Web mode too.
3. Open https://chatgpt.com: it is blocked.
4. Open the popup: it says "AI staat uit".
Teacher mode and lesson codes require managed Google Admin policy. Guide: https://apps.elementrix.nl/breinstand/handleiding.html
```

Klik daarna rechtsboven op **Submit for review**.
