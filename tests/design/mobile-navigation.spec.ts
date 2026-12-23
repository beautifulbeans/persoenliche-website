import { expect, test, type Page } from '@playwright/test';

async function visit(page: Page, path = '/?lang=de') {
  await page.goto(path);
  await expect(page.locator('html')).toHaveAttribute('data-i18n-ready', 'true');
  await page.evaluate(() => document.fonts.ready);
}

test.describe('phone chapter index', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('the index folds into the header at its rule and returns at the same position', async ({ page }) => {
    await visit(page);
    const index = page.locator('.opening-chapters');
    const toggle = page.locator('.chapter-toggle');
    const envelope = page.locator('.nav-contact');
    const bounds = await envelope.boundingBox();
    await expect(toggle).toBeHidden();
    await expect(index.locator('a')).toHaveText(['Beruf', 'Studium', 'Privat']);
    await expect(page.locator('.language-switch-header')).toBeHidden();
    await expect(page.locator('.opening-scroll')).toBeHidden();
    const threshold = (await index.boundingBox())!.y - (await page.locator('.site-header').boundingBox())!.height;
    const move = (top: number) => page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), top);
    await move(threshold / 2);
    // Measure the actual lowest strand after parallax, not just the canvas box.
    const gap = await page.locator('.opening-threads').evaluate(async (el: HTMLCanvasElement) => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const { width, height } = el;
      const pixels = el.getContext('2d')!.getImageData(0, 0, width, height).data;
      let end = pixels.length - 1;
      while (end > 0 && pixels[end] < 12) end -= 4;
      if (end <= 0) return -1;
      const rect = el.getBoundingClientRect();
      const bottom = rect.top + Math.floor(end / (4 * width)) * rect.height / height;
      return document.querySelector('.opening-chapters')!.getBoundingClientRect().top - bottom;
    });
    expect(gap).toBeGreaterThan(5);
    await move(threshold - 8);
    await expect(toggle).toBeHidden();
    await move(threshold + 8);
    await expect(toggle).toHaveCSS('opacity', '1');
    await expect(index).toHaveAttribute('inert', '');
    expect(await envelope.boundingBox()).toEqual(bounds);
    await move(0);
    await expect(toggle).toBeHidden();
    await expect(index).not.toHaveAttribute('inert', '');
    await expect(index).toHaveCSS('opacity', '1');
    await index.locator('a[href="#beruf"]').tap();
    await expect(page).toHaveURL(/#beruf$/);
    await expect(page.locator('#work-title')).toBeInViewport();
    await expect(toggle).toHaveText(/Beruf/);
    await toggle.tap();
    await expect(page.locator('#chapter-menu a[aria-current]')).toHaveText('Beruf');
    await page.locator('#chapter-menu a[href="#arbeit"]').tap();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.chapter-caption')).toHaveText('Bachelorarbeit');
    await expect(page.locator('#thesis-title')).toBeInViewport();
    await expect(page).toHaveURL(/#arbeit$/);
    await toggle.tap();
    await expect(page.locator('#chapter-menu a[aria-current]')).toHaveText('Bachelorarbeit');
    await envelope.tap();
    await expect(page).toHaveURL(/#kontakt$/);
    await expect(envelope).toHaveAttribute('aria-current', 'location');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.language-switch-footer')).toBeInViewport();
    await page.locator('.to-top').tap();
    await expect(index).toBeInViewport({ ratio: 1 });
    await expect(toggle).toBeHidden();
  });

  test('direct links, keyboard, touch and rotation share one menu state', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
    await visit(page, '/?lang=en#ausbildung');
    const toggle = page.locator('.chapter-toggle');
    const menu = page.locator('#chapter-menu');
    await expect(toggle).toHaveAccessibleName(/Chapter menu.*Studies/);
    await toggle.press('Enter');
    await expect(menu.locator('a')).toHaveText(['Work', 'Studies', "Bachelor's thesis", 'Personal']);
    await expect(menu).toHaveCSS('transition-duration', '0s');
    await page.keyboard.press('Tab');
    await expect(menu.locator('a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(menu).toHaveAttribute('inert', '');
    await toggle.tap();
    await page.touchscreen.tap(155, 650);
    await expect(menu).toBeHidden();
    await toggle.tap();
    await page.locator('[data-status-trigger]').tap();
    await expect(menu).toBeHidden();
    await expect(page.locator('[data-status-trigger]')).toHaveAttribute('aria-expanded', 'true');
    await toggle.tap();
    await expect(page.locator('[data-status-trigger]')).toHaveAttribute('aria-expanded', 'false');
    await menu.locator('[href="#persoenlich"]').tap();
    await expect(page.locator('.chapter-caption')).toHaveText('Personal');
    await expect(page.locator('.chapter-title')).toBeInViewport();
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(toggle).toBeVisible();
    await toggle.tap();
    await expect(menu.locator('a').last()).toBeInViewport({ ratio: 1 });
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(toggle).toBeHidden();
    await expect(page.locator('.language-switch-header')).toBeVisible();
    await expect(page.locator('.site-header nav > a:visible')).toHaveCount(4);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeHidden();
  });

  test('a short phone shows the start of long details and keeps numbered text in bounds', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await visit(page, '/?lang=de#beruf');
    const work = page.locator('#dertour-austria');
    await expect(work.locator('.journey-details .journey-point span')).toHaveText(['01', '02', '03', '04']);
    await work.getByRole('button', { name: /Weitere Aufgaben entdecken/ }).tap();
    const title = work.locator('[data-flip-back] h4');
    await expect(title).toBeFocused();
    await expect.poll(async () => (await title.boundingBox())!.y).toBeGreaterThan(64);
    await expect(title).toBeInViewport({ ratio: 1 });
    await expect(work.locator('[data-flip-back] .journey-point')).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.keyboard.press('Escape');
    await expect(work.locator('[data-flip-open]')).toBeFocused();
  });
});

for (const phone of [false, true]) {
  test.describe(phone ? 'phone sound' : 'desktop sound', () => {
    test.use({ hasTouch: phone, viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 } });
    test('only an explicit gesture starts the previous pulse sequence', async ({ page }) => {
      // Observe real Web Audio nodes without replacing the sound generator.
      await page.addInitScript(() => {
        const notes: { time: number; type: string }[] = [];
        Object.assign(window, { notes });
        const start = OscillatorNode.prototype.start;
        OscillatorNode.prototype.start = function (time = 0) {
          notes.push({ time, type: this.type });
          return start.call(this, time);
        };
      });
      await visit(page, '/?lang=en#beruf');
      const sound = page.getByRole('button', { name: 'Play the level-up sound' });
      await expect(sound).toBeInViewport();
      expect((await sound.boundingBox())!.width).toBeGreaterThanOrEqual(44);
      expect((await sound.locator('svg').boundingBox())!.width).toBeLessThanOrEqual(12);
      const notes = () => page.evaluate(() => (window as Window & typeof globalThis & {
        notes: { time: number; type: string }[];
      }).notes);
      expect(await notes()).toEqual([]);
      if (phone) await sound.tap();
      else await sound.press('Enter');
      await expect.poll(async () => (await notes()).length).toBe(27);
      const played = await notes();
      expect(played.every(note => note.type === 'custom')).toBe(true);
      played.forEach((note, i) => expect(note.time - played[0].time).toBeCloseTo(i / 30, 5));
      await sound.press('Enter');
      expect(await notes()).toHaveLength(27);
      await expect(page.locator('#dertour-austria [data-flip-front]')).toBeVisible();
    });
  });
}
