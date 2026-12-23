// Abre la app de escritorio ya empaquetada y comprueba que carga, muestra su versión y no da errores.
import { _electron } from 'playwright-core';
import fs from 'node:fs';
const { version } = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const executablePath = process.argv[2];
const app = await _electron.launch({ executablePath, args: process.platform === 'linux' ? ['--no-sandbox'] : [], timeout: 90000 });
const page = await app.firstWindow({ timeout: 90000 });
const errores = [];
page.on('pageerror', (e) => errores.push(String(e)));
await page.waitForSelector('button', { timeout: 60000 });
await page.waitForTimeout(3000);
for (const seccion of ['LIBRERÍA', 'ESPECTRÓMETRO', 'COMUNIDAD']) {
  await page.locator('button:visible', { hasText: seccion }).first().click();
  await page.waitForTimeout(2000);
}
const texto = (await page.innerText('body')).toLowerCase();
const arquitectura = await app.evaluate(() => process.arch);
await app.close();
if (!texto.includes(`v${version}`)) throw new Error(`No aparece la versión v${version}`);
if (errores.length) throw new Error(errores.join('\n'));
console.log(`OK ${process.platform} ${arquitectura} v${version}`);
