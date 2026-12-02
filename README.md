# Breinstand

Een gratis Chrome-extensie van Elementrix Innovatie voor beheerde schoolchromebooks. Zij zet de AI-modus en de AI-overzichten in Google Zoeken uit, blokkeert bekende AI-chatbots en stuurt DuckDuckGo naar zijn versie zonder AI. De school kiest per organisatie-eenheid de stand `uit` (standaard), `begeleid` (alleen tijdens lestijden) of `aan`.

Lees de [handleiding op GitHub](HANDLEIDING.md) of [download de PDF](https://apps.elementrix.nl/breinstand/handleiding.pdf).

## Hoe een school-Chromebook werkt

- **Apparaat.** De school schrijft elke Chromebook in bij haar eigen Google-domein, met een Chrome Education Upgrade-licentie. Vanaf dat moment volgt het apparaat de *apparaatinstellingen* uit de Google Admin-console: wie mag inloggen, gastmodus, Linux, updates.
- **Leerling.** Een leerling logt in met een schoolaccount (Google Workspace for Education). Dat account hangt in een *organisatie-eenheid*, bijvoorbeeld "Leerlingen/Groep 7". Per eenheid gelden *gebruikersinstellingen* voor Chrome: incognito, AI-functies, URL-blokkering, extensies.
- **Diensten.** Per eenheid zet de beheerder Google-diensten aan of uit: Zoeken, YouTube, Gemini, Gemini Notebook, Gemini in Classroom. De AI-functies in Gmail, Documenten en Presentaties staan onder *Generatieve AI*.
- **Extensies.** De beheerder installeert extensies geforceerd per eenheid. Zo werken ook de programma's voor klasbeheer: een extensie op de Chromebook plus een dashboard voor de leraar.
- **AI zit dus op drie lagen:** in websites (Zoeken, Gemini, chatbots), in Chrome en ChromeOS zelf (AI-modus in de adresbalk, Gemini in Chrome, Lens, schrijfhulp), en in Workspace-apps (Gemini in Documenten, Gmail en Classroom). Een extensie kan alleen de eerste laag tegenhouden. De andere twee lagen zet de beheerder uit met instellingen. Breinstand doet daarom twee dingen: de extensie dekt de websites, en de handleiding geeft de instellingen voor de rest.

## Hoe het werkt

- `extension/regels.json` (regelset `zonder_ai`) werkt op alle 187 Google-zoekdomeinen uit `scripts/google-domeinen.txt`:
  1. Elke zoekopdracht gaat naar `udm=14` (Web, zonder AI-overzicht).
  2. Veilige tabbladen blijven staan: `udm=2`, `7`, `14`, `36` en `tbm=isch|vid|nws|bks`.
  3. Elke andere `udm`-waarde verliest de parameter en komt daarna op Web uit. Dat geldt voor `50` (AI-modus), maar ook voor `%35%30`, `050` en een tweede `udm`.
  4. Een vermomde sleutel (`UDM`, `%75dm`, `ud%6d` en dergelijke) wordt geblokkeerd.
  5. Verzoeken achter de pagina met `udm=50` worden geblokkeerd.
- `extension/regels.json` blokkeert ook andere wegen naar Google Zoeken: `ipv4.google.com` en `ipv6.google.com` (regel 6), Google via de vertaalproxy `*.translate.goog` (regel 7) en een Google-host met een punt erachter, zoals `www.google.com.` (regel 8).
- `extension/ai-diensten.json` (regelset `ai_diensten`) blokkeert AI-websites van Google (Gemini, Gemini Notebook, AI Studio, Lens, Labs, Learn About, Scholar Labs) en bekende AI-chatbots, en stuurt DuckDuckGo naar noai.duckduckgo.com. Bing Zoeken en Brave Search zijn geblokkeerd, omdat hun AI-antwoorden niet uit kunnen. `node scripts/vertaalproxy.mjs` zet de vertaalde adressen van alle geblokkeerde diensten erbij (regel 2 en regel 30 en hoger); draai het na elke wijziging van de lijst. Een unittest controleert dat. Paden staan als `urlFilter`, niet als regex: Chrome slaat een regex die te veel geheugen vraagt stil over. De browsertest vraagt daarom bij elke regex aan Chrome of die werkt (`isRegexSupported`).
- `extension/verberg.css` verbergt links naar `udm=50`. Het kijkt naar het doel van de link, niet naar de klassen van Google.
- `extension/stand.js` leest het beleid uit `chrome.storage.managed`. Een ontbrekende of foute instelling geeft `uit`. Lestijden gelden in de tijdzone van de school (standaard Europe/Amsterdam), nooit in die van het apparaat.
- `extension/lescode.js` maakt de lescode: HOTP (RFC 4226) met HMAC-SHA-256 over stappen van 10 minuten, uit een geheime zin die de beheerder bij leraren en leerlingen zet. Leraar en leerling rekenen dezelfde code uit; er is geen server. De huidige en de vorige code werken. Na 5 foute pogingen volgt 10 minuten wachten. De code werkt alleen op schooldagen tussen 7.00 en 18.00 uur in de tijdzone van de school (`lescodeOpen` in `stand.js`); alleen het testpaneel van een testinstallatie kan dat opheffen (`lescodeAltijd`), een schoolbeleid niet. Zinnen die in de handleiding, het testpaneel of de Web Store-afbeeldingen staan, weigert Breinstand (`VOORBEELDZINNEN`): een school die het voorbeeld plakt, heeft anders een geheim dat iedereen kent. Een geldige code zet `ontgrendeldTot` in `chrome.storage.local`, dat alleen de extensie kan schrijven; dat telt alleen zolang de school een lescode heeft en nooit langer dan 120 minuten. Vanaf 0.10.0 kiest de leraar 30, 60, 90 of 120 minuten binnen de schoolgrens. De duur zit in de code van negen cijfers. Bestaande codes van zes cijfers blijven geldig met de schoolduur.
- `extension/bord.html` toont de lescode groot op het digibord: de leraar klikt in de pop-up op *Toon op het bord*. De pagina toont alleen een code bij de rol `leraar`. Dat is nodig, want het beleid van een leerling bevat dezelfde geheime zin en een leerling kan de pagina via haar adres openen. De pagina houdt het scherm aan (Screen Wake Lock) en heeft een knop voor volledig scherm.
- `extension/toepassen.js` zet beide regelsets en het stijlblad aan of uit. `background.js` doet dat bij de start, bij een nieuw beleid en elke minuut voor de lestijden.
- Beide regelsets staan in het manifest standaard aan. AI is dus al uit voordat de service worker één keer heeft gedraaid.
- `node scripts/domeinen.mjs` schrijft de host permissions opnieuw uit de lijst met Google-domeinen. Alleen `google.<tld>` en `www.google.<tld>`, zodat Gmail, Docs en Drive buiten bereik blijven.

## Zelf proberen

`sh scripts/probeer.sh` opent een aparte testbrowser (Google Chrome for Testing, van Playwright) met Breinstand als testinstallatie, in een eigen profiel. Je eigen browser en gegevens blijven buiten schot.

Het opent ook het **testpaneel** (`extension/test.html`). Daar speel je de school na: rol (leerling of leraar), stand, geheime zin voor de lescode, lesduur en lestijd. Breinstand gebruikt het testpaneel alleen als het als testinstallatie is geladen (`installType` is `development`) en er geen echt schoolbeleid is. Bij een installatie door de school of uit de Web Store negeert Breinstand het testpaneel. `scripts/bouw.sh` laat `test.html` en `test.js` ook uit het zip-bestand voor de Web Store.

## Testen

```sh
npm test                                                       # logica, regels en toepassen (Node 20+)
PLAYWRIGHT_MODULE=/pad/naar/playwright/index.mjs npm run browser  # echte Chromium met de extensie
```

De browsertest probeert in echte Chromium elke bekende truc, op het echte Google met vaste schoolvragen. Google geeft een headless browser een cookiescherm of captcha. De test leest dan uit die pagina welk adres de browser vroeg. Het verbergen van de AI-knop test hij op een nagemaakte resultatenpagina. Schermafdrukken komen in `test/uitvoer/` en gaan niet in Git.

`node scripts/iconen.mjs` tekent de icoontjes opnieuw, in de huisstijl van Elementrix: navy vlak, witte aan-uitknop met rechte uiteinden zoals de staven van het beeldmerk. `node scripts/sculpturen.mjs` maakt de sculptuur voor de bordpagina en de Web Store-tegel opnieuw, met de scènes en de renderer van de Elementrix-website (`tools/sculptures/`). Zo komen site, extensie en Web Store uit één bron. `sh scripts/bouw.sh` maakt het zip-bestand voor de Chrome Web Store in `dist/`.

## Bestaande oplossingen (GitHub, 28 november 2026)

De truc met `udm=14` is niet nieuw. Dit zijn de oplossingen die het dichtst bij komen:

- `condonb-pps/Google-AI-Mode-Block`: van een schooldistrict, zelf gehost via GitHub Pages. Bijna dezelfde regels, maar alleen voor google.com. Een adres met `udm=50` gaat erdoor zodra er ook `tbm=` in staat. Er is geen broncode en geen licentie, alleen het pakket.
- `jimrtyler/hide-ai-overview` (MIT, Niles Community Schools): verbergt onderdelen van de pagina met CSS en JavaScript. Alleen google.com. Breekt als Google de opmaak wijzigt.
- `c12hz/GemiBlock` (MIT): zet `udm=14` op elk Google-domein, maar slaat elk adres met een `udm` over. Daardoor komt de AI-modus erdoor.
- `readtedium/udm14`: de website udm14.com, een zoekpagina zonder AI. Geen beheer voor scholen.

Wat Breinstand toevoegt: google.nl en google.be, AI-modus en AI-overzicht samen, de gaten met `tbm=` en een dubbele `udm` gesloten, standen per groep via de Admin-console, en een Nederlandse handleiding.

## Verspreiden

Besluit (28 november 2026): de Chrome Web Store, **niet-vermeld** (unlisted), met Elementrix als geverifieerde uitgever. Scholen vinden de link naar de extensie en de handleiding op [apps.elementrix.nl](https://apps.elementrix.nl/). De beheerder voegt Breinstand toe via de ID en kiest *Afgedwongen installeren*. Google controleert elke versie, en updates gaan vanzelf. Geforceerde installatie werkt ook als de Web Store voor leerlingen uit staat. Openbaar maken kan later, als bereik belangrijker wordt dan de lijst.

Zelf hosten (een `.crx` met `update.xml`, zoals `condonb-pps` doet) kan ook, maar het is niet aan te raden. De beheerder moet dan een extra adres invullen. Er is geen controle door Google. En Chromium kent een melding dat geforceerde, zelf gehoste extensies soms niet installeren (issue 331061788).

## AI-instellingen van Chrome (bron: Chromium)

De lijst komt uit `components/policy/resources/templates/policy_definitions/GenerativeAI/` en `chrome/browser/policy/configuration_policy_handler_list_factory.cc` (28 november 2026).

- `GenAiDefaultSettings` is de hoofdschakelaar. Voor schoolaccounts staat hij standaard op 1 (toegestaan). Op 2 gaan op ChromeOS uit: HelpMeWrite, HelpMeRead, CreateThemes, DevToolsGenAi, TabCompare, AutomatedPasswordChange, AutofillGenAi, AutofillPrediction, GenAIWallpaper, GenAIVcBackground, GenAIPhotoEditing, GenAISmartGrouping, GenAiChromeOsSmartActions, GenAIInlineImage, LensOverlay, SearchContentSharing, AIMode, ThirdPartyAiChat, Gemini, VoiceTyping, TryOnYou, GeminiSpark, SmartTabSharing en GeminiActOnWeb. Een losse waarde die de beheerder zelf zet, wint van de hoofdschakelaar.
- Niet gedekt: `GenAILocalFoundationalModelSettings` (Gemini Nano op het apparaat, voor de ingebouwde AI van websites) en `ChromeSuggestionsSettings`. Die staan apart in stap 2 van de handleiding.
- `TabOrganizerSettings` en `HistorySearchSettings` zijn uitgefaseerd; de functies bestaan niet meer.

## Pentest (29 november 2026)

Tien bevindingen, allemaal opgelost of zo ver mogelijk beperkt in 0.9.0. De omwegen staan als vaste checks in `test/regels.test.mjs` en `test/browser.mjs`.

- **De geheime zin is leesbaar via `chrome://policy`.** Het beleid van een leerling moet dezelfde zin bevatten als dat van de leraar, anders kan de extensie een code niet controleren. Met een code van zes cijfers en zonder server is dat niet helemaal te dichten. Beperkt met: `chrome://policy` blokkeren (handleiding, Extra C), een eigen zin per groep en wisselen per periode, en de lescode alleen op schooldagen tussen 7.00 en 18.00 uur.
- **Een eigen extensie van een leerling** komt langs alle regels: Chrome past de regels van de ene extensie niet toe op een andere. Alleen de beheerder kan dit dichtzetten (ontwikkelaarsmodus en ontwikkelaarstools uit, handleiding, Extra C).
- **Opgelost in de code:** voorbeeldzinnen werken niet als lescode; `ipv4`/`ipv6.google.com`, de vertaalproxy en een punt achter de host zijn geblokkeerd; LMArena, OpenRouter, Z.ai, T3 Chat, Blackbox, LMSYS, Copilot in Microsoft 365, Bing Zoeken en Brave Search staan op de lijst.
- **Opgelost op de website:** formules in de CSV-export, nieuws pas na bevestiging per mail (`nieuws_bevestigd`), en een geheim zout voor de IP-hash.

De [veiligheidscontrole voor 0.10.0](security_best_practices_report.md) beschrijft de lesduurfunctie en het gecontroleerde releasepakket.

## In de Chrome Web Store

Versie 0.10.0 is sinds 2 december 2026 beschikbaar in de Chrome Web Store. ID: `jdmgmmihbnijceokdbjjpjpkpghblaae`. Link: https://chromewebstore.google.com/detail/jdmgmmihbnijceokdbjjpjpkpghblaae
De eerste versie, 0.9.0, verscheen op 30 november 2026. Het toen uitgeleverde pakket kwam overeen met `dist/breinstand-0.9.0.zip`, op de door Google toegevoegde `update_url` na.

Vanaf 0.10.0 kiezen leraren 30, 60, 90 of 120 minuten binnen de bovengrens van de school. Het lokale productiepakket is `dist/breinstand-0.10.0.zip`.

## Nog open

- De *Officiële URL* (elementrix.nl) bij het item in de Chrome Web Store, zodra de website live is.
- Testen op een echte beheerde Chromebook: geforceerde installatie, beleid per organisatie-eenheid en de instellingen uit de handleiding (Basis en Extra A tot en met C).
- Nederlandse namen in de Admin-console (29 november 2026 nagelopen in de Nederlandse helpartikels van Google en de Nederlandse whitepaper over extensies). Bevestigd: de menupaden, *Installatiebeleid*, *Afgedwongen installeren*, *Toestaan/blokkeren*, *Standaardbeleid voor generatieve AI*, *Instellingen voor lokaal basismodel*, *Ontwikkelaarsmodus voor pagina Extensies*, *Ontwikkelaarstools*, *Incognitomodus*, *Gastmodus voor de browser*, *Generatieve AI* in het menu, *Gemini-app*, *Gemini Notebook* en Colab bij *Aanvullende Google-services*. Niet letterlijk gevonden, dus nalopen bij de testschool: de knop om toe te voegen via ID, de optie met vastzetten op de werkbalk, het veld *Policy for extensions*, *Chrome-suggesties*, *Gemini in Classroom*, *Gemini voor Workspace*, *Linux* en *Google Play*.
- Testen of de leraarsmodus ook werkt in Chrome op een Windows-laptop of Mac met het schoolaccount (beleid voor ingelogde gebruikers in Chrome).

## Licentie

© 2026 Elementrix Holding B.V. Breinstand is open source onder de [European Union Public Licence 1.2](LICENSE) (EUPL-1.2),
de open-sourcelicentie van de Europese Unie. Je mag de code gebruiken, bestuderen, aanpassen en verspreiden. Verspreid je
een aangepaste versie, dan valt die ook onder de EUPL of een licentie die daarmee verenigbaar is.

Het lettertype Inter in `extension/fonts/` valt onder de SIL Open Font License 1.1 (`extension/fonts/LICENSE_Inter_OFL.txt`).
