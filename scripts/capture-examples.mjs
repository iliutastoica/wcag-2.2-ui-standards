import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const output = new URL('../docs/screenshots/', import.meta.url);
await mkdir(output, { recursive: true });

const server = await preview({
  preview: { host: '127.0.0.1', port: 4367, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1200, height: 900 },
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  const screenshot = (locator, filename) => locator.screenshot({
    path: fileURLToPath(new URL(filename + '.png', output)),
    animations: 'disabled',
  });
  const group = (id, library) => page.locator('#' + id).getByRole('group', { name: library });
  await page.goto('http://127.0.0.1:4367/');
  await page.getByRole('heading', { name: 'Accessible UI patterns' }).waitFor();
  await page.evaluate(() => document.fonts.ready);

  await screenshot(page.locator('#dialog'), 'dialog-triggers');
  for (const library of ['Radix', 'BeeQ']) {
    await group('dialog', library).getByRole('button', { name: 'Open shortcuts' }).click();
    const dialog = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
    await dialog.waitFor();
    await screenshot(dialog, 'dialog-' + library.toLowerCase());
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
  }

  await group('tabs', 'BeeQ').getByRole('tab', { name: 'Access' }).click();
  await group('tabs', 'BeeQ').getByRole('tabpanel', { name: 'Access' }).waitFor();
  await screenshot(page.locator('#tabs'), 'tabs');

  await group('switch', 'Radix').getByRole('switch').click();
  await group('switch', 'Radix').getByText('Reminders on').waitFor();
  await screenshot(page.locator('#switch'), 'switch');

  await group('field', 'Radix').getByRole('button', { name: 'Save display name' }).click();
  await group('field', 'Radix').getByRole('status').getByText('Enter a display name.').waitFor();
  const beeq = group('field', 'BeeQ');
  await beeq.getByRole('textbox').fill('A. Reader');
  await beeq.getByRole('button', { name: 'Save display name' }).click();
  await beeq.getByText('A. Reader', { exact: true }).waitFor();
  await screenshot(page.locator('#field'), 'form-field');

  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('html[bq-mode="dark"]').waitFor();
  await screenshot(page.locator('#switch'), 'switch-mobile-dark');
} finally {
  await browser?.close();
  server.httpServer.close();
}
