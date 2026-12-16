// Zet index.html om naar PDF en maakt een overzicht om te controleren
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.resolve(__dirname, 'index.html'), { waitUntil: 'networkidle' });
  await p.pdf({ path: path.resolve(__dirname, 'Het verdwenen sneeuwkristal - winterescaperoom.pdf'), format: 'A4', printBackground: true });
  await b.close();
})();
