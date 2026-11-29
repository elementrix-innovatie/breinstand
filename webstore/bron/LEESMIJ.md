# Bron van de Web Store-afbeeldingen

0. Maak de sculpturen opnieuw als de scènes veranderd zijn: `WEBSITE=… PLAYWRIGHT_CORE=… node scripts/sculpturen.mjs`
   (schrijft `schakelaar-uit.webp` hier en `extension/beeld/schakelaar-aan.webp`).
1. Maak de pop-ups en de bordpagina opnieuw: kopieer `extension/` naar een tijdelijke map `M` en draai
   `PLAYWRIGHT_MODULE=… node webstore/bron/popups.mjs M webstore/bron` (schrijft `pop-*.png` en `bord-1280.png`).
   De website gebruikt `pop-leraar.png` en `pop-leerling.png` als `breinstand-leraar.png` en `breinstand-leerling.png`.
2. Zet de lettertypes ernaast: `Inter-Regular.woff2`, `Inter-SemiBold.woff2` en `InterDisplay-Bold.woff2`
   (uit `extension/fonts/`), en `extension/icons/128.png` als `icoon.png`. Git negeert deze kopieën.
3. Render: `PLAYWRIGHT_MODULE=… node webstore/bron/render.mjs "$(pwd)/webstore/bron" webstore`.
