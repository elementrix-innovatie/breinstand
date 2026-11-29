const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const [map, uit] = process.argv.slice(2);
const browser = await chromium.launch();
for (const [bron, doel, w, h] of [['scherm-1', 'schermafbeelding-1', 1280, 800], ['scherm-2', 'schermafbeelding-2', 1280, 800], ['scherm-3', 'schermafbeelding-3', 1280, 800], ['scherm-4', 'schermafbeelding-4', 1280, 800], ['tegel', 'promotietegel-440x280', 440, 280]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto(`file://${map}/${bron}.html`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${uit}/${doel}.png` });
  await page.close();
}
await browser.close();
