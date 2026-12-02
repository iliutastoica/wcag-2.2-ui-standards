import { expect, test } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const library of ['Radix', 'BeeQ']) {
  test(`${library} dialog returns keyboard focus on Escape`, async ({ page }) => {
    await page.goto('/');
    const group = page.locator('#dialog').getByRole('group', { name: library });
    const opener = group.getByRole('button', { name: 'Open shortcuts' });
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('button', { name: 'Done' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Done' })).toBeFocused();
    const results = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(results.violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test(`${library} tabs, switch and validation update with keyboard input`, async ({ page }) => {
    await page.goto('/');
    const tabs = page.locator('#tabs').getByRole('group', { name: library });
    const overview = tabs.getByRole('tab', { name: 'Overview' });
    const access = tabs.getByRole('tab', { name: 'Access' });
    await overview.focus();
    await page.keyboard.press('ArrowRight');
    await expect(access).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(access).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.getByRole('tabpanel', { name: 'Access' })).toContainText('step-free');
    const panel = page.locator('#switch').getByRole('group', { name: library });
    const toggle = panel.getByRole('switch', { name: 'Show reading reminders' });
    await toggle.focus();
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await expect(panel.getByRole('status')).toHaveText('Reminders on');

    const form = page.locator('#field').getByRole('group', { name: library });
    const submit = form.getByRole('button', { name: 'Save display name' });
    await submit.click();
    await expect(form.getByRole('status')).toHaveText('Enter a display name.');
    const field = form.getByRole('textbox', { name: 'Display name' });
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription('Enter a display name.');
    await field.fill('A. Reader');
    await submit.click();
    await expect(form.getByRole('status')).toHaveText('Display name saved for this example.');
  });
}

for (const width of [320, 1440]) {
  test(`reflow and automated WCAG checks at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('switch')).toHaveCount(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const results = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('narrow forced-colors preview loads its assets locally', async ({ page }) => {
  const requestOrigins = new Set<string>();
  page.on('request', request => requestOrigins.add(new URL(request.url()).origin));
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('switch')).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect([...requestOrigins]).toEqual(['http://127.0.0.1:4360']);
});
