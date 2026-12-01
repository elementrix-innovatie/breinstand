# Veiligheidscontrole Breinstand 0.10.0

De lesduur wordt bij invoer van de lescode gecontroleerd tegen het schoolbeleid. De controle betreft de lokale productie-ZIP en de nieuwe lesduurfunctie. De test op een door een school beheerde Chromebook staat nog open.

- Pakket `dist/breinstand-0.10.0.zip`. SHA-256 `c4855cc724f4bd1d6a4ad5973abce7f7f0708fb8d0cab82352e0cf28ccb60106`. Alle meegeleverde bestanden komen byte voor byte overeen met de bronbestanden. Het uitgepakte pakket start in Chromium met AI uit en bevat geen testpaneel.
- De bijdrage van de gekozen duur en de tijdstap aan de code wordt met HMAC-SHA-256 gecontroleerd. De leerling gebruikt de lokaal geldende schoolgrens bij het controleren van de code. De zescijferige code behoudt compatibiliteit met bestaande schoolinstellingen. Zie [lescode.js](extension/lescode.js#L30) en [toepassen.js](extension/toepassen.js#L85).
- Het lerarenvenster en het digibord lezen de rol uit het schoolbeleid. De serviceworker verwerkt berichten één voor één. De grens van vijf onjuiste pogingen en het toegestane lesvenster zijn gedekt door unittests. Zie [bord.js](extension/bord.js#L21), [background.js](extension/background.js#L3) en [toepassen.js](extension/toepassen.js#L86). [Chrome-documentatie over beheerde opslag](https://developer.chrome.com/docs/extensions/reference/api/storage#storage_areas)
- Op 1 december 2026 geslaagd in de lokale testomgeving. 55 unittests en 73 Chromium-controles. De browsertest controleert de vier keuzes, een schoolgrens van 60 minuten, de weergave van 30 minuten op het digibord en de looptijd op het leerlingaccount. Zie [browser.mjs](test/browser.mjs#L185).

## Lage urgentie

1. **Een wijziging van de schoolgrens geldt bij het invoeren van een volgende code.** Een al geopende les behoudt haar eerder toegekende eindtijd zolang de lescodefunctie actief blijft. Als een school directe intrekking nodig heeft bij beleidswijzigingen, moet een volgende versie die intrekking expliciet ondersteunen. Zie [stand.js](extension/stand.js#L97) en [toepassen.js](extension/toepassen.js#L59).
2. **De automatische afsluiting volgt de periodieke Chrome-controle.** De eindtijd geldt bij de eerstvolgende controle. Chrome kan een alarm later uitvoeren, bijvoorbeeld door sluimerstand. De gebruiker kan de les ook direct beëindigen via de pop-up. Zie [background.js](extension/background.js#L19) en [toepassen.js](extension/toepassen.js#L106). [Chrome-documentatie over alarmen](https://developer.chrome.com/docs/extensions/reference/api/alarms#device-sleep)
