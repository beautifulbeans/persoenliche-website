import { expect, test, type Page } from '@playwright/test';

const afterFrame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))));
async function open(page: Page, url = '/?lang=de') {
  await page.goto(url);
  await expect(page.locator('html')).toHaveAttribute('data-i18n-ready', 'true');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(afterFrame);
}

async function goToProgress(page: Page, progress: number) {
  await page.evaluate(progress => {
    const run = document.getElementById('kapitelwechsel')!.getBoundingClientRect();
    const header = document.querySelector('.site-header')!.getBoundingClientRect();
    scrollTo({ top: scrollY + run.top - header.height + run.height * progress, behavior: 'instant' });
  }, progress);
  await page.evaluate(afterFrame);
  return page.evaluate(() => {
    const css = (selector: string) => getComputedStyle(document.querySelector(selector)!);
    return {
      clip: css('.chapter-exposure').clipPath,
      title: +css('.chapter-title').opacity,
      camera: +css('#fotografie').opacity,
      stage: css('.chapter-transition-stage').visibility,
      controls: css('#fotografie').pointerEvents,
    };
  });
}

for (const [width, height] of [[390,844],[1440,900],[844,390]]) {
  test(`photo opens from a line and settles into the viewfinder in both directions at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height});
    await open(page);
    const start = await goToProgress(page, -.65);
    expect(start.title).toBe(0);
    expect(start.camera).toBe(0);
    expect(start.controls).toBe('none');
    const full = await goToProgress(page, .12);
    expect(full.title).toBe(1);
    expect(full.camera).toBe(0);
    expect(full.stage).toBe('visible');
    expect(full.clip).not.toBe(start.clip);
    await expect.poll(() => page.locator('.chapter-exposure img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    const midway = await goToProgress(page, .58);
    expect(midway.title).toBe(0);
    expect(midway.camera).toBe(0);
    expect(midway.clip).not.toBe(full.clip);
    const settled = await goToProgress(page, 1.03);
    expect(settled.stage).toBe('hidden');
    expect(settled.controls).toBe('auto');
    expect(settled.camera).toBe(1);
    expect(await page.locator('.camera-photo.is-active img').getAttribute('src')).toContain('1_DSCF3245');
    expect((await goToProgress(page, .58)).clip).toBe(midway.clip);
    expect((await goToProgress(page, .12)).title).toBe(1);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('.chapter-exposure')).toBeHidden();
    await expect(page.locator('.chapter-title')).toBeVisible();
    await expect(page.locator('#fotografie')).toHaveCSS('opacity', '1');
    await expect(page.locator('.chapter-transition')).not.toHaveClass(/with-exposure/);
  });
}

test('career progression, ChatGPT Ads and all earlier stations appear without expanding anything',async ({page})=>{
  for (const language of ['de','en']) {
    await open(page,'/?lang='+language);
    await expect(page.locator('.opening-name')).toHaveAccessibleName('Fabian Deragisch');
    await expect(page.locator('.opening-stage img, .opening-stage p, .status-island img')).toHaveCount(0);
    const work=page.locator('#dertour-austria');
    await expect(work.locator('.journey-role-progression li')).toHaveCount(2);
    await expect(work.locator('.current-title')).toContainText(language === 'de' ? 'Specialist E-Commerce' : 'E-Commerce Specialist');
    const ads=work.locator('.journey-details div').filter({ hasText: 'ChatGPT Ads'});
    await expect(ads).toBeVisible();
    await expect(ads).toContainText(language==='de'?'Werbesujets':'ad visuals');
    await expect(ads).toContainText(language==='de'?'Kampagnenbudget':'allocate the campaign budget');
    await expect(page.locator('#beruf .career-entry')).toHaveCount(2);
    await expect(page.locator('#ausbildung .career-entry')).toHaveCount(2);
    await expect(page.locator('.time-index a')).toHaveCount(4);
    await page.locator('.time-index a').nth(1).click();
    await expect(page.locator('.time-index a').nth(1)).toHaveAttribute('aria-current','location');
    await expect(page.locator('.time-index a[aria-current]')).toHaveCount(1);
  }
});

test('training and tea can be repeated or interrupted and honour motion preferences',async({page})=>{
  await open(page);
  await page.locator('[data-teapot]').click();
  await expect(page.locator('[data-tea-kind="jasmine"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('[data-stream]')).toHaveAttribute('d',/^M.+Q/);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('[data-stream]')).toHaveAttribute('d','');
  await page.locator('[data-teapot]').click();
  await expect(page.locator('[data-tea-kind="genmaicha"]')).toHaveAttribute('aria-pressed','true');
  for(const n of [1,2,3,0]){
    await page.locator('[data-training-move]').click();
    await expect(page.locator('[data-training-set-counter]')).toHaveText(n+' von 3');
    await expect(page.locator('.training-rack')).toHaveCSS('transform','none');
  }
  await page.locator('.training-insight summary').click();
  await page.locator('[data-training-fact="neural"]').click();
  await expect(page.locator('[data-training-kicker]')).toHaveText('Nervensystem');
});

test('direct access, camera controls, gallery and back work without navigation errors',async({page})=>{
  const errors: string[]=[];
  page.on('pageerror', e=>errors.push(e.message));
  await open(page,'/?lang=de#fotografie');
  await expect(page.locator('.camera-frames')).toBeInViewport();
  await page.locator('[data-film-simulation="acros"]').click();
  await expect(page.locator('[data-camera-viewer]')).toHaveAttribute('data-simulation','acros');
  await page.locator('[data-camera-shutter]').click();
  await expect(page.locator('[data-camera-capture-status]')).toContainText('ausgelöst');
  for(let i=0;i<4;i++)await page.locator('[data-camera-next]').click();
  await expect(page.locator('.camera-shot.is-active')).toHaveCount(1);
  await expect(page.locator('[data-camera-shutter]')).toBeDisabled();
  await page.locator('.camera-gallery-slide').click();
  await expect(page).toHaveURL(/\/galerie\//);
  const counter=page.locator('[data-projector-counter]');
  await expect(counter).toContainText('01 /');
  await page.locator('[data-projector-next]').click();
  await expect(counter).toContainText('02 /');
  await page.keyboard.press('ArrowLeft');
  await expect(counter).toContainText('01 /');
  await page.locator('.projector-back').click();
  await expect(page).toHaveURL(/#fotografie$/);
  await expect(page.locator('[data-camera-shutter]')).toBeInViewport();
  await expect(page.locator('[data-gallery-page-transition]')).toBeHidden();
  expect(errors).toEqual([]);
});

test('thesis cover, reader and actual PDF are available with a working return path',async({page,request})=>{
  await open(page,'/?lang=en#arbeit');
  const cover=page.locator('.thesis-artwork');
  await expect.poll(()=>cover.evaluate(img=>(img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.locator('[data-thesis-open]').click();
  await expect(page.locator('.thesis-takeaway-list li')).toHaveCount(4);
  await expect(page.locator('[data-thesis-close]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-thesis-open]')).toBeFocused();
  await page.locator('.thesis-reader-link').click();
  await expect(page).toHaveURL(/\/bachelorarbeit\//);
  const link=page.locator('.reader-header a').last();
  await expect(link).toContainText('PDF');
  const pdf=await request.get(await link.evaluate(a=>(a as HTMLAnchorElement).href));
  expect(pdf.ok()).toBeTruthy();
  expect((await pdf.body()).subarray(0,5).toString()).toBe('%PDF-');
  await page.locator('.reader-header a').first().click();
  await expect(page).toHaveURL(/#arbeit$/);
  await expect(page.locator('.thesis-reader-link')).toBeInViewport();
});

test('drag, shuffle, keyboard and screen rotation keep cards on the table', async ({page})=>{
  await open(page,'/?lang=de#spielkarten');
  const table=page.locator('[data-card-table]');
  const cards=table.locator('button');
  const last=cards.last();
  const before=await last.getAttribute('data-card-x');
  await last.press('ArrowLeft');
  expect(Number(await last.getAttribute('data-card-x'))).toBeLessThan(Number(before));
  const box=(await last.boundingBox())!;
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await page.mouse.down();
  await page.mouse.move(0,0,{steps:5});
  await page.mouse.up();
  await expect(last).not.toHaveClass(/is-dragging/);
  await page.locator('[data-draw-card]').click();
  await page.setViewportSize({width:320,height:680});
  await expect(page.locator('[data-card-status]')).toHaveText('Karten neu gemischt.');
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  const boxTable=(await table.boundingBox())!;
  const faces=await cards.evaluateAll(els=>els.map(e=>e.getAttribute('data-rank')!+e.getAttribute('data-suit')));
  expect(new Set(faces).size).toBe(5);
  for(const card of await cards.all()){
    const b=(await card.boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(boxTable.x-2);
    expect(b.x+b.width).toBeLessThanOrEqual(boxTable.x+boxTable.width+2);
  }
  for(const slug of ['durak','arschloch','neunern','poker']) {
    await page.locator('[data-card-game="'+slug+'"]').click();
    await expect(page.locator('[data-play-cards]')).toHaveAttribute('href','/kartenspiele/?spiel='+slug);
  }
});


test('only nearby letters move, then return to rest with reduced motion', async ({page}) => {
  await open(page);
  const letters = page.locator('[data-opening-letter]');
  const raised = letters.nth(1);
  await raised.hover();
  await expect.poll(() => raised.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42)).toBeLessThan(-2);
  await expect(letters.last()).toHaveCSS('transform', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(raised).toHaveCSS('transform', 'none');
  await page.locator('[data-opening-name]').click();
  await expect(page.locator('[data-opening-letter][style*="translateY"]')).toHaveCount(0);
});

test.describe('phone gestures', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('a tap sends a wave through the opening, which fully settles', async ({ page }) => {
    await open(page);
    const canvas = page.locator('[data-opening-threads]');
    await expect(page.locator('[data-opening-stage]')).not.toHaveAttribute('data-intro', '');
    const sample = () => canvas.evaluate(el => {
      const c = el as HTMLCanvasElement;
      // Read a copy. Repeated readback on the live canvas itself can switch
      // Chromium from GPU to software rasterization during the test.
      const copy = document.createElement('canvas');
      copy.width = c.width;
      copy.height = c.height;
      const ctx = copy.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(c, 0, 0);
      const pixels = ctx.getImageData(0, 0, c.width, c.height).data;
      let total = 0;
      for (let i = 3; i < pixels.length; i += 28) total += pixels[i];
      return total;
    });
    await expect.poll(sample).toBeGreaterThan(0);
    const rest = await sample();
    await page.touchscreen.tap(188, 416);
    await expect.poll(sample).not.toBe(rest);
    await expect.poll(sample).toBe(rest);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.touchscreen.tap(188, 416);
    await page.evaluate(afterFrame);
    expect(await sample()).toBe(rest);
  });

  test('the tablet switch retains the chapter and the phone switch stays in the footer', async ({page}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 768, height: 900 });
    await open(page, '/?lang=de#beruf');
    const chapter = page.locator('#vinyl');
    await chapter.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await page.locator('.site-header [data-language-switch]').tap();
    await expect(page).toHaveURL(/lang=en#vinyl$/);
    await expect(page.locator('#vinyl h3')).toBeInViewport();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.site-header [data-language-switch]')).toBeHidden();
    await page.locator('.nav-contact').tap();
    await expect(page.locator('.site-footer [data-language-switch]')).toBeInViewport();
    await page.locator('.site-footer [data-language-switch]').tap();
    await expect(page).toHaveURL(/lang=de#kontakt$/);
    await expect(page.locator('#contact-title')).toBeInViewport();
  });
});

test('native contact links, keyboard controls and the return to the opening work together', async ({ page }) => {
  await open(page, '/?lang=de#kontakt');
  const pigeon = page.locator('[data-pigeon-stage]');
  await pigeon.press('Enter');
  await expect.poll(() => page.locator('[data-pigeon]').evaluate(el => el.getAnimations().length)).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => page.locator('[data-pigeon]').evaluate(el => el.getAnimations().length)).toBe(0);
  await pigeon.press('Enter');
  await expect(pigeon).toHaveClass(/is-delivered/);
  await expect(page.locator('[data-route-kind=mail]')).toHaveAttribute('href','mailto:info@fabianderagisch.com');
  for (const network of ['linkedin', 'instagram']) {
    const link = page.locator('[data-route-kind=' + network + ']');
    await expect(link).toHaveAttribute('href', new RegExp('^https://[^/]*' + network + '\\.com/'));
    await expect(link).toHaveAttribute('rel', /noopener/);
  }
  await page.locator('.to-top').press('Enter');
  await expect(page.locator('[data-opening-name]')).toBeInViewport();
  await expect(page).toHaveURL(/#oben$/);
});

test('the English stock button retains its label and card count when rendered dynamically', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, '/kartenspiele/?lang=en&spiel=durak');
  const stock = page.locator('.cg-stock-stack');
  await expect(stock).toHaveAccessibleName(/^(Pile|Draw) \d+ cards?$/);
  await expect(stock.locator('.cg-stock-caption')).toHaveText(/^(Pile|Draw)$/);
  await stock.evaluate(el => el.append(document.createTextNode('  ')));
  await page.evaluate(afterFrame);
  expect(await stock.evaluate(el => el.textContent!.length)).toBeLessThan(20);
  expect(errors).toEqual([]);
});

test('the opening reveals whole words and yields immediately to navigation', async ({page}) => {
  await page.goto('/?lang=de', {waitUntil:'domcontentloaded'});
  const stage = page.locator('[data-opening-stage]');
  const timings = await page.locator('.opening-name-line').evaluateAll(words =>
    words.map(word => Array.from(word.querySelectorAll('.opening-letter > span'), letter =>
      getComputedStyle(letter).animationDelay)));
  expect(timings[0]).toEqual(Array(6).fill('0.3s'));
  expect(timings[1]).toEqual(Array(9).fill('0.4s'));
  await page.evaluate(() => scrollTo({top: 130, behavior: 'instant'}));
  await expect(stage).not.toHaveAttribute('data-intro', '', {timeout: 850});
  await page.evaluate(() => scrollTo({top: 0, behavior: 'instant'}));
  await page.evaluate(afterFrame);
  await expect(page.locator('.opening-letter > span').last()).toHaveCSS('transform', 'none');
  await page.locator('.site-header [data-language-switch]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(stage).not.toHaveAttribute('data-intro', '');
  await open(page, '/?lang=en#persoenlich');
  await expect(stage).not.toHaveAttribute('data-intro', '');
  await expect(page.locator('.chapter-title')).toBeInViewport();
  await page.emulateMedia({reducedMotion: 'reduce'});
  await open(page);
  await expect(stage).not.toHaveAttribute('data-intro', '');
  await expect(page.locator('.opening-threads')).toHaveCSS('animation-name', 'none');
});

test.describe('mobile photography', () => {
  test.use({ isMobile: true, hasTouch: true, deviceScaleFactor: 3, viewport: { width: 390, height: 844 } });

  test('the photo stays anchored through fast reversals and meets the camera without a jump', async ({ page }) => {
    await open(page);
    await goToProgress(page, -.4);
    await page.locator('.chapter-exposure img').evaluate(el => (el as HTMLImageElement).decode());
    const samples = await page.evaluate(async () => {
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const run = box('#kapitelwechsel');
      const origin = scrollY + run.top - box('.site-header').height;
      const results = [];
      for (const p of [.12,.35,.55,.72,.81,.87,.94,.55,.12,.87]) {
        scrollTo({ top:origin + run.height*p, behavior:'instant' });
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const img = box('.chapter-exposure img');
        const camera = box('.camera-frames');
        results.push({
          focus:img.top + img.height*.26, width: img.width, overflow: document.documentElement.scrollWidth - innerWidth,
          mismatch: Math.max(Math.abs(img.top-camera.top), Math.abs(img.left-camera.left), Math.abs(img.width-camera.width)),
        });
      }
      return results;
    });
    for (const sample of samples) expect(sample.overflow).toBe(0);
    for (const sample of samples.slice(0,5)) expect(Math.abs(sample.focus - samples[0].focus)).toBeLessThan(12);
    for (const sample of samples.slice(5,7)) expect(sample.mismatch).toBeLessThan(1);
    expect(samples[7]).toEqual(samples[2]);
    expect(samples[8]).toEqual(samples[0]);
    expect(samples[9]).toEqual(samples[5]);
  });
});
