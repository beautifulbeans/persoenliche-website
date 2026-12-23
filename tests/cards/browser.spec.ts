import { test, expect } from '@playwright/test';
for (const kind of ['durak', 'arschloch', 'neunern', 'poker']) {
  test(`${kind}: legal human actions, rules, restart and mobile layout`, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(`/kartenspiele/?spiel=${kind}`);
    await expect(page.locator('[data-game-title]')).toHaveText(kind === 'arschloch' ? 'Arschloch' : kind === 'neunern' ? 'Neunerln' : kind[0]!.toUpperCase() + kind.slice(1));
    await expect(page.locator('[data-hand] .cg-card').first()).toBeVisible();
    await page.locator('[data-rules-open]').click();
    await expect(page.locator('[data-rules-dialog]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-rules-dialog]')).not.toBeVisible();
    if (kind === 'poker') {
      await page.getByRole('button', { name: 'Mitgehen', exact: false }).click();
    } else {
      await expect.poll(async () => await page.locator('[data-hand] button[data-playable="true"]').count() + await page.locator('[data-actions] button').count(), {timeout:10000}).toBeGreaterThan(0);
      const card = page.locator('[data-hand] button[data-playable="true"]').first();
      if (await card.count()) {
        await card.dispatchEvent('click');
        await expect(card).toHaveAttribute('aria-pressed', 'true');
        const suits = page.locator('.cg-suit-choice button');
        if (await suits.count()) await suits.first().click();
        else await page.locator('[data-actions] .cg-primary').click();
      } else await page.locator('[data-actions] button').first().click();
    }
    await page.locator('[data-new-game]').click();
    await page.locator('[data-restart-cancel]').click();
    await expect(page.locator('[data-restart-dialog]')).not.toBeVisible();
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
      const stage = await page.locator('.cg-table').boundingBox(); expect(stage!.x + stage!.width).toBeLessThanOrEqual(width);
      await expect(page.locator('[data-hand]')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBeTruthy();
      await expect.poll(() => page.locator('[data-hand]').evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy();
      const actions = await page.locator('[data-actions]').boundingBox(); expect(actions!.y + actions!.height).toBeLessThanOrEqual(844);
    }
    expect(errors).toEqual([]);
  });
}
test('Site copy, contact, card launcher and one gallery end card', async ({ page }) => {
  await page.goto('/');
  const identity = page.locator('[data-status-trigger]');
  const compactIdentity = await identity.boundingBox();
  await identity.click({ position: { x: 20, y: 20 } });
  await expect(page.locator('[data-status-trigger]')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#status-detail')).toBeVisible();
  expect((await identity.boundingBox())!.height).toBe(compactIdentity!.height);
  await identity.click({ position: { x: 20, y: 20 } });
  await expect(page.locator('a[href="mailto:info@fabianderagisch.com"]')).toHaveCount(1);
  await expect(page.locator('[data-card-game="schafkopf"]')).toHaveCount(0);
  await page.locator('[data-card-game="arschloch"]').click();
  await expect(page.locator('[data-play-cards]')).toHaveAttribute('href', '/kartenspiele/?spiel=arschloch');
  await expect(page.locator('[data-play-label]')).toHaveText('Arschloch starten');
  await expect(page.locator('[data-play-cards]')).toHaveAttribute('target', '_blank');
  for (let n = 0; n < 4; n++) await page.locator('[data-camera-next]').click();
  await expect(page.locator('.camera-gallery-slide.is-active')).toBeVisible();
  await expect(page.locator('.camera-gallery-end')).toHaveCount(1);
  await expect(page.locator('.camera-image-caption')).toHaveCSS('visibility', 'hidden');
  for (const path of ['/impressum/', '/datenschutz/']) {
    await page.goto(path); await expect(page.locator('a[href="mailto:info@fabianderagisch.com"]')).toHaveCount(1);
  }
});
test('Reduced motion omits pointer pressure and card-deal motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/kartenspiele/?spiel=arschloch');
  const card = page.locator('[data-hand] button[data-playable="true"]').first();
  await card.hover(); await page.mouse.down();
  expect(await card.evaluate(el => el.getAnimations().length)).toBe(0); await page.mouse.up();
});

test('Compact fanned hand stays clickable and history does not shift the table', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/kartenspiele/?spiel=arschloch');
  const hand = page.locator('[data-hand]');
  await expect(hand.locator('button')).toHaveCount(13);
  const card = hand.locator('button[data-playable="true"]').first();
  await expect(card).toBeVisible();
  await card.click({ position: { x: 10, y: 14 } });
  await expect(card).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-actions] .cg-primary')).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(740);
  const before = await hand.boundingBox();
  await page.locator('[data-history-open]').click();
  await expect(page.locator('[data-history-dialog]')).toBeVisible();
  await page.keyboard.press('Escape');
  expect(await hand.boundingBox()).toEqual(before);
});

test('Free sorting by keyboard and pointer preserves the hand through another turn', async ({ page }) => {
  await page.goto('/kartenspiele/?spiel=arschloch');
  const hand = page.locator('[data-hand]');
  await expect(hand.locator('.cg-card').first()).toBeVisible();
  const order = () => hand.locator('.cg-card').evaluateAll(cards=>cards.map(c=>(c as HTMLElement).dataset.cardId));
  const before = await order();
  await hand.locator('.cg-card').first().focus(); await page.keyboard.press('Alt+ArrowRight');
  const moved = await order(); expect(moved[1]).toBe(before[0]); expect(moved[0]).toBe(before[1]);
  const first = await hand.locator('.cg-card').first().boundingBox();
  const last = await hand.locator('.cg-card').last().boundingBox();
  await page.mouse.move(first!.x+10,first!.y+14); await page.mouse.down();
  await page.mouse.move(last!.x+last!.width-2,last!.y+30,{steps:12}); await page.mouse.up();
  const dragged = await order(); expect(dragged.at(-1)).toBe(moved[0]);
  const card=hand.locator('[data-playable="true"]').first();
  const played=await card.getAttribute('data-card-id'); await card.click({position:{x:10,y:14}});
  await page.locator('[data-actions] .cg-primary').click();
  expect(await order()).toEqual(dragged.filter(id=>id!==played));
});
test('Poker exposes a visual pot and raises only after confirming a chosen amount', async ({ page }) => {
  await page.setViewportSize({width:390,height:844}); await page.goto('/kartenspiele/?spiel=poker');
  await expect(page.locator('[data-game-info] .cg-chip-pile')).not.toHaveCount(0);
  await page.getByRole('button',{name:'Erhöhen',exact:true}).click();
  const panel=page.locator('[data-raise-panel]'); await expect(panel).toBeVisible();
  await panel.getByRole('button',{name:'Pot',exact:true}).click();
  const amount=await panel.locator('input').inputValue(); expect(Number(amount)).toBeGreaterThanOrEqual(40);
  await expect(page.locator('[data-player-meta]')).toContainText('990');
  await panel.getByRole('button',{name:`Setzen · ${amount}`,exact:true}).click();
  await expect(page.locator('[data-player-meta]')).toContainText(String(1000-Number(amount)));
});
test('Rules have a concise goal and independently expandable sections', async ({ page }) => {
  await page.goto('/kartenspiele/?spiel=neunern');await page.locator('[data-rules-open]').click();
  await expect(page.locator('[data-rules-body] details')).toHaveCount(4);
  await page.getByText('Die Sonderkarten',{exact:true}).click();
  await expect(page.locator('[data-rules-body]')).toContainText('7 →');
  await expect(page.locator('[data-rules-body]')).toContainText('9 →');
  await expect(page.locator('[data-rules-body] details[open]')).toHaveCount(2);
});

test('Played bot cards visibly travel from their seat to the table', async ({ page }) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.addInitScript(() => {
    let seed=19;Math.random=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
    (window as any).__botFlight = null;
    const animate = Element.prototype.animate;
    Element.prototype.animate = function(frames,options) {
      if (this instanceof HTMLElement && this.matches('.cg-flight[data-to="board"]:not([data-from="hand-0"])'))
        (window as any).__botFlight = (frames as Keyframe[])[0]?.transform;
      return animate.call(this,frames,options);
    };
  });
  await page.goto('/kartenspiele/?spiel=arschloch');
  const hand=page.locator('[data-hand]');
  const id=await hand.locator('.cg-card').evaluateAll(cards=>cards.map(c=>(c as HTMLElement).dataset.cardId!).sort((a,b)=>{const rank=(id:string)=>Number(id.split('-')[1])===2?15:Number(id.split('-')[1]);return rank(a)-rank(b);})[0]);
  await hand.locator(`[data-card-id="${id}"]`).dispatchEvent('click');
  await page.locator('[data-actions] .cg-primary').click();
  await expect.poll(()=>page.evaluate(() => (window as any).__botFlight),{timeout:10000}).not.toBeNull();
  const transform=await page.evaluate(() => (window as any).__botFlight);
  expect(transform).toContain('translate('); expect(transform).not.toContain('translate(0px,0px)');
});

for (const kind of ['durak','arschloch','neunern','poker']) {
  test(`${kind}: an opponent comments on the actual move without overflowing mobile`, async ({ page }) => {
    await page.setViewportSize({width:390,height:844});
    await page.goto(`/kartenspiele/?spiel=${kind}`);
    for (let attempt=0;attempt<5 && !await page.locator('.cg-speech').count();attempt++) {
      const knock=page.getByRole('button',{name:'Auf den Tisch klopfen',exact:true});
      const card=page.locator('[data-hand] [data-playable="true"]').first();
      if (await knock.count()) await knock.click();
      else if (await card.count()) {
        await card.dispatchEvent('click');
        const suit=page.locator('.cg-suit-choice button').first();
        if (await suit.count()) await suit.click();
        else await page.locator('[data-actions] .cg-primary').click();
      } else {
        const primary=page.locator('[data-actions]>.cg-primary').first();
        const action=await primary.count()?primary:page.locator('[data-actions]>.cg-secondary').first();
        if (await action.count()) await action.click();
      }
      await page.waitForTimeout(1800);
    }
    await expect(page.locator('.cg-speech').first()).toBeVisible();
    for (const bubble of await page.locator('.cg-speech').all()) {
      const box=await bubble.boundingBox();expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(390);
      expect((await bubble.textContent())!.length).toBeLessThan(60);
    }
  });
}

test('Trumpf stays fully visible beside the stock on desktop and mobile', async ({page}) => {
  for(const width of [920,390,320]) {
    await page.setViewportSize({width,height:814});await page.goto('/kartenspiele/?spiel=durak');
    const trump=await page.locator('.cg-trump .cg-card').boundingBox();
    const stock=await page.locator('.cg-stock-stack').boundingBox();
    expect(trump!.width).toBeGreaterThanOrEqual(width===920?69:49);
    expect(trump!.x+trump!.width).toBeLessThanOrEqual(stock!.x+1);
  }
});

test('Arschloch stacks the current trick and explains that pairs need equal values', async ({page}) => {
  await page.addInitScript(() => {
    let seed=19;Math.random=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
    const native=window.setTimeout.bind(window);
    const fast=(fn:TimerHandler,delay=0,...args:any[])=>native(fn,delay>=1000&&delay<=1800?15:delay,...args);
    Object.defineProperty(window,'setTimeout',{value:fast});
  });
  await page.goto('/kartenspiele/?spiel=arschloch');
  for(let turn=0;turn<80;turn++) {
    if(await page.locator('.cg-play-pile .cg-card').count()>=2) break;
    const card=page.locator('[data-hand] [data-playable="true"]').first();
    if(await card.count()) { await card.click({position:{x:10,y:14}});const play=page.locator('[data-actions] .cg-primary');if(await play.count())await play.click(); }
    else { const pass=page.getByRole('button',{name:'Passen',exact:true});if(await pass.count())await pass.click(); }
    await page.waitForTimeout(50);
  }
  const cards=page.locator('.cg-play-pile .cg-card');await expect(cards).not.toHaveCount(0);
  // Bot turns can replace the pile between Playwright calls. Read one DOM snapshot.
  const pile = await page.locator('.cg-board').evaluate((board) => ({
    label: board.querySelector('.cg-pile-count')?.textContent ?? '',
    cards: Array.from(board.querySelectorAll('.cg-play-pile .cg-card'), (card) => {
      const box = card.getBoundingClientRect();
      return { x: box.x, width: box.width };
    }),
  }));
  expect(pile.cards.length).toBeGreaterThan(0);
  expect(pile.label).toContain(String(pile.cards.length));
  if(pile.cards.length>=2) {
    const [first,second] = pile.cards;
    expect(Math.abs(first!.x-second!.x)).toBeLessThan(first!.width*.7);
  }
});

test('Poker result names the winner and shows both best five-card hands', async ({page}) => {
  await page.addInitScript(() => {
    const native=window.setTimeout.bind(window);
    const fast=(fn:TimerHandler,delay=0,...args:any[])=>native(fn,delay>=1000&&delay<=1800?10:delay,...args);
    Object.defineProperty(window,'setTimeout',{value:fast});
  });
  await page.goto('/kartenspiele/?spiel=poker');
  for(let turn=0;turn<30&&!await page.locator('[data-result]').isVisible();turn++) {
    const check=page.getByRole('button',{name:'Checken',exact:true});const call=page.getByRole('button',{name:/Mitgehen/});
    if(await check.count())await check.click();else if(await call.count())await call.click();
    await page.waitForTimeout(40);
  }
  await expect(page.locator('[data-result]')).toBeVisible();
  await expect(page.locator('[data-result]')).toHaveAttribute('data-outcome',/win|loss|draw/);
  await expect(page.locator('.cg-result-emblem')).toBeVisible();
  await expect(page.locator('[data-result] h2')).toHaveText(/^(Du hast gewonnen|Mika hat gewonnen|Unentschieden)$/);
  await expect(page.locator('.cg-showdown-player')).toHaveCount(2);
  await expect(page.locator('.cg-showdown-player.is-winner')).not.toHaveCount(0);
  for(const row of await page.locator('.cg-showdown-player').all()) await expect(row.locator('.cg-card')).toHaveCount(5);
});

test('Neunerln keeps a visibly layered discard pile as play continues', async ({page}) => {
  await page.addInitScript(() => {
    let seed=31;Math.random=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
    const native=window.setTimeout.bind(window);
    const fast=(fn:TimerHandler,delay=0,...args:any[])=>native(fn,delay>=1000&&delay<=1800?12:delay,...args);
    Object.defineProperty(window,'setTimeout',{value:fast});
  });
  await page.goto('/kartenspiele/?spiel=neunern');
  for(let turn=0;turn<36&&await page.locator('.cg-discard-pile .cg-card').count()<2;turn++) {
    const knock=page.getByRole('button',{name:'Auf den Tisch klopfen',exact:true});
    const card=page.locator('[data-hand] [data-playable="true"]').first();
    if(await knock.count()) await knock.click();
    else if(await card.count()) {
      await card.click({position:{x:10,y:14}});
      const suit=page.locator('.cg-suit-choice button').first();
      if(await suit.count()) await suit.click(); else await page.locator('[data-actions] .cg-primary').click();
    } else {
      const action=page.locator('[data-actions] button').first(); if(await action.count()) await action.click();
    }
    await page.waitForTimeout(35);
  }
  const pile=page.locator('.cg-discard-pile');
  let visibleCards: Array<{ x: number; width: number }> = [];
  await expect.poll(async () => {
    visibleCards = await pile.locator('.cg-card').evaluateAll((cards) => cards.map((card) => {
      const box = card.getBoundingClientRect();
      return { x: box.x, width: box.width };
    }));
    return visibleCards.length;
  }).toBeGreaterThanOrEqual(2);
  const [first, second] = visibleCards;
  expect(Math.abs(first!.x-second!.x)).toBeLessThan(first!.width*.5);
  await expect(pile.locator('.cg-pile-count')).toHaveAttribute('aria-label',/Karten auf dem Stapel/);
});

test('Status island keeps its name, detail text and navigation anchored during motion', async ({page}) => {
  await page.setViewportSize({width:1440,height:814});
  await page.goto('/');
  await page.evaluate(()=>document.fonts.ready);
  const island=page.locator('[data-status-trigger]');
  const name=page.locator('.monogram');
  const copy=page.locator('[data-status-detail]');
  const nav=page.locator('.site-header nav');
  const before={name:await name.boundingBox(),nav:await nav.boundingBox()};
  await island.hover();
  expect(await island.evaluate(el=>getComputedStyle(el).cursor)).toBe('pointer');
  await island.click({position:{x:20,y:20}});
  await expect(island).toHaveAttribute('aria-expanded','true');
  for(const delay of [80,160,350]) {
    await page.waitForTimeout(delay);
    for(const [key,element] of [['name',name],['nav',nav]] as const) {
      const rect=await element.boundingBox();
      expect(Math.abs(rect!.x-before[key]!.x)).toBeLessThan(.5);
      expect(Math.abs(rect!.y-before[key]!.y)).toBeLessThan(.5);
    }
    await expect(name).toHaveCSS('opacity','1');
    await expect(copy).toBeVisible();
    await expect(copy).not.toHaveText('');
  }
  await page.keyboard.press('Escape');
  await expect(island).toHaveAttribute('aria-expanded','false');
  await expect(island).toBeFocused();
  await island.press('Enter');
  await expect(island).toHaveAttribute('aria-expanded','true');
  await island.press('Enter');
  await expect(island).toHaveAttribute('aria-expanded','false');
});

test('Mobile status and direct contact stay in reach, detail content is sharp after a turn', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await expect(page.locator('.site-header nav .nav-contact')).toBeVisible();
  await expect(page.locator('.site-header nav .nav-contact')).toHaveAttribute('href','#kontakt');
  const status=page.locator('[data-status-trigger]');
  await status.click();
  await expect(status).toHaveAttribute('aria-expanded','true');
  await expect(page.locator('.status-detail')).toHaveCSS('opacity','1');
  await expect(page.locator('.status-detail')).toHaveCSS('visibility','visible');
  await expect(page.locator('.status-detail')).toHaveCSS('transform','none');
  await expect(status.locator('.monogram')).toHaveText('FD');
  const card=page.locator('.journey-card.has-flip').first();
  await card.scrollIntoViewIfNeeded();
  await expect(status).toHaveAttribute('aria-expanded','false');
  await card.locator('[data-flip-open]').click();
  const copy=card.locator('.journey-card-back');
  await expect(copy).toHaveAttribute('aria-hidden','false');
  await expect(card).not.toHaveClass(/is-flipping/);
  await expect(copy).toHaveCSS('transform','none');
  const details=copy.locator('.journey-back-grid article');
  await expect(details).toHaveCount(4);
  for (const detail of await details.all()) {
    await expect(detail).toBeVisible();
    expect(await detail.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
  }
  await expect(card.locator('[data-flip-close]')).toBeFocused();
});

test('Every mobile game keeps table cards readable when several cards are showing', async ({page}) => {
  await page.setViewportSize({width:320,height:844});

  await page.goto('/kartenspiele/?spiel=durak');
  await page.locator('.cg-board').evaluate(board=>{
    board.innerHTML=Array.from({length:6},(_,index)=>`<section class="cg-table-group"><div class="cg-table-cards"><span class="cg-card">${index+6}</span><span class="cg-card">${index+7}</span></div></section>`).join('');
  });
  const durakWidths=await page.locator('.cg-board .cg-card').evaluateAll(cards=>cards.map(card=>card.getBoundingClientRect().width));
  expect(Math.min(...durakWidths)).toBeGreaterThanOrEqual(40);
  const durakRows=await page.locator('.cg-table-group').evaluateAll(groups=>new Set(groups.map(group=>Math.round(group.getBoundingClientRect().y))).size);
  expect(durakRows).toBe(2);

  await page.goto('/kartenspiele/?spiel=arschloch');
  await page.locator('.cg-board').evaluate(board=>{
    board.innerHTML='<div class="cg-card-pile cg-play-pile"><span class="cg-card">A</span><span class="cg-card">A</span></div>';
  });
  expect(await page.locator('.cg-card-pile .cg-card').first().evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThanOrEqual(48);

  await page.goto('/kartenspiele/?spiel=neunern');
  expect(await page.locator('.cg-discard-pile .cg-card').last().evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThanOrEqual(50);

  await page.goto('/kartenspiele/?spiel=poker');
  const pokerWidths=await page.locator('.cg-board .cg-card-slot').evaluateAll(cards=>cards.map(card=>card.getBoundingClientRect().width));
  expect(Math.min(...pokerWidths)).toBeGreaterThanOrEqual(43);
});

test('The visible name stays Fabian Deragisch in both languages, including its separate animated letters', async ({page}) => {
  await page.setViewportSize({width:484,height:814});
  for(const locale of ['de','en']) {
    await page.goto(`/?lang=${locale}`);
    await expect(page.locator('html')).toHaveAttribute('data-i18n-ready','true');
    await expect(page.locator('.opening-name-line').nth(0)).toHaveText('Fabian');
    await expect(page.locator('.opening-name-line').nth(1)).toHaveText('Deragisch');
    await expect(page.locator('.opening-name-line').nth(1).locator('[data-opening-letter]').first()).toHaveText('D');
    await page.locator('[data-status-trigger]').click();
    await expect(page.getByRole('heading', { level:1, name:'Fabian Deragisch' })).toBeVisible();
    await expect(page.locator('.monogram')).toHaveText('FD');
    await expect(page.locator('#status-detail')).toHaveCSS('opacity','1');
  }
});

test('English card ranks translate only inside playing cards, including cards rendered after load', async ({page}) => {
  await page.addInitScript(()=>{ Math.random=()=>0.999; });
  await page.goto('/kartenspiele/?spiel=arschloch&lang=en');
  for(const [rank,label] of [[11,'J'],[12,'Q']] as const) {
    const card=page.locator(`[data-hand] [data-card-id$="-${rank}"]`).first();
    await expect(card.locator('[data-card-rank]').first()).toHaveText(label);
    await expect(card).toHaveAttribute('aria-label',new RegExp(`^${label} of `));
  }
  await page.locator('[data-new-game]').click();
  await page.locator('[data-restart-confirm]').click();
  await expect(page.locator('[data-hand] [data-card-id$="-12"] [data-card-rank]').first()).toHaveText('Q');
});

test('Status remains usable at narrow widths and honors reduced motion', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?lang=en');
  for(const width of [320,390,768,820,1024]) {
    await page.setViewportSize({width,height:844});
    const status=page.locator('[data-status-trigger]');
    const nav=page.locator('.site-header nav');
    const navBefore=await nav.boundingBox();
    await status.click();
    await expect(status).toHaveAttribute('aria-expanded','true');
    const rect=await status.boundingBox();
    expect(rect!.x+rect!.width).toBeLessThanOrEqual(width);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    await expect(status).toHaveCSS('transition-duration','0s');
    const navAfter=await nav.boundingBox();
    expect(navAfter!.x).toBe(navBefore!.x);
    await page.keyboard.press('Escape');
    await expect(status).toHaveAttribute('aria-expanded','false');
  }
});

test('Every non-German browser language selects English and the footer switch keeps a manual German choice', async ({page}) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('language-test-initialized')) {
      localStorage.removeItem('fabian-language');
      sessionStorage.setItem('language-test-initialized','true');
    }
    Object.defineProperty(navigator, 'language', {configurable:true, get:()=> 'fr-FR'});
    Object.defineProperty(navigator, 'languages', {configurable:true, get:()=> ['fr-FR','fr']});
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  await expect(page.getByRole('link',{name:'Work experience',exact:true})).toBeVisible();
  await expect(page.locator('#journey-title')).toHaveText('Work and studies.');
  await expect(page.locator('.site-header [data-language-switch]')).toHaveText('DE');
  await expect(page.locator('.site-footer [data-language-switch]')).toHaveAttribute('aria-label','DE, Auf Deutsch wechseln');
  await expect(page.locator('[data-status-trigger]')).toHaveAttribute('aria-label','FD, open status');

  await page.goto('/kartenspiele/?spiel=durak');
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  await expect(page.locator('.cg-hand-heading h2')).toContainText('Your hand');
  await page.locator('[data-rules-open]').click();
  await expect(page.locator('[data-rules-body]')).toContainText('Get rid of all your cards');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-language-switch]')).toHaveCount(0);

  await page.goto('/');
  await page.locator('.site-footer [data-language-switch]').click();
  await expect(page).toHaveURL(/lang=de/);
  await expect(page.locator('html')).toHaveAttribute('lang','de');
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('fabian-language'))).toBe('de');
  await page.goto('/datenschutz/');
  await expect(page.locator('html')).toHaveAttribute('lang','de');
  await expect(page.getByRole('heading',{name:'Datenschutz'})).toBeVisible();
});

test('Explicit English choice translates secondary pages without horizontal overflow', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  for(const path of ['/galerie/?lang=en','/impressum/?lang=en','/datenschutz/?lang=en','/tea-trail/?lang=en']) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang','en');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  }
  await page.goto('/galerie/?lang=en');
  await expect(page.getByRole('heading',{name:'Favorite Shots – photography by Fabian Deragisch'})).toBeAttached();
  await page.goto('/impressum/?lang=en');
  await expect(page.getByRole('link',{name:/Back to website/})).toBeVisible();
  await page.goto('/datenschutz/?lang=en');
  await expect(page.getByText('Fabian Deragisch, Vienna, Austria')).toBeVisible();
});

test('Site SEO stays German across language choices and initial HTML', async ({ page }) => {
  const readMetadata = () => page.evaluate(() => ({
    title: document.title,
    values: Array.from(document.head.querySelectorAll<HTMLMetaElement>(
      'meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]',
    ), (meta) => [meta.name || meta.getAttribute('property'), meta.content]),
  }));

  for (const route of ['/', '/galerie/', '/bachelorarbeit/', '/kartenspiele/', '/tea-trail/', '/impressum/', '/datenschutz/', '/404.html']) {
    await page.goto(`${route}?lang=de`);
    await expect(page.locator('html')).toHaveAttribute('data-i18n-ready', 'true');
    const german = await readMetadata();
    const response = await page.request.get(`${route}?lang=en`);
    const html = await response.text();
    const initial = await page.evaluate((source) => {
      const document = new DOMParser().parseFromString(source, 'text/html');
      return {
        title: document.title,
        values: Array.from(document.head.querySelectorAll<HTMLMetaElement>(
          'meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]',
        ), (meta) => [meta.name || meta.getAttribute('property'), meta.content]),
      };
    }, html);
    expect(initial, `${route}: initial HTML`).toEqual(german);

    await page.goto(`${route}?lang=en`);
    await expect(page.locator('html')).toHaveAttribute('data-i18n-ready', 'true');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    expect(await readMetadata(), `${route}: English interface`).toEqual(german);
  }

  await page.goto('/?lang=de');
  await expect(page.locator('html')).toHaveAttribute('data-i18n-ready', 'true');
  const german = await readMetadata();
  expect(german.title).toBe('Fabian Deragisch | Marketing, E-Commerce & Teeliebhaber');
  await page.locator('[data-language-switch]').first().click();
  await expect(page).toHaveURL(/lang=en/);
  await expect(page.locator('html')).toHaveAttribute('data-i18n-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.opening-statement,.opening-stage p,.opening-stage img')).toHaveCount(0);
  await expect(page.locator('.opening-scroll')).toHaveText('Experience');
  expect(await readMetadata()).toEqual(german);

  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-i18n-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(await readMetadata()).toEqual(german);
});

test('Approved mobile header and tea layout stay aligned and usable in both languages', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    for (const locale of ['de', 'en']) {
      await page.goto(`/?lang=${locale}`);
      await expect(page.locator('html')).toHaveAttribute('data-i18n-ready', 'true');
      await page.evaluate(() => document.fonts.ready);
      const status = page.locator('[data-status-trigger]');
      const navigation = page.locator('.site-header nav');
      const nav = (await navigation.boundingBox())!;
      const identity = (await status.boundingBox())!;
      expect(Math.abs(nav.height - identity.height)).toBeLessThan(0.5);
      expect(Math.abs(nav.y - identity.y)).toBeLessThan(0.5);
      await status.click();
      await expect(status).toHaveAttribute('aria-expanded', 'true');
      expect((await navigation.boundingBox())!.y).toBe(nav.y);
      await page.keyboard.press('Escape');
      await expect(status).toHaveAttribute('aria-expanded', 'false');

      const tea = page.locator('.tea-ritual');
      await tea.scrollIntoViewIfNeeded();
      const intro = (await tea.locator('.tea-intro').boundingBox())!;
      const pot = (await tea.locator('[data-teapot]').boundingBox())!;
      const profile = (await tea.locator('.tea-profile-heading').boundingBox())!;
      expect(pot.width).toBeGreaterThanOrEqual(220);
      expect(pot.y).toBeGreaterThanOrEqual(intro.y + intro.height);
      expect(profile.y).toBeGreaterThanOrEqual(pot.y + pot.height);
      const choices = await tea.locator('[data-tea-kind]').evaluateAll((buttons) => buttons.map((button) => {
        const box = button.getBoundingClientRect();
        return { y: box.y, height: box.height };
      }));
      expect(new Set(choices.map((choice) => choice.y)).size).toBe(1);
      expect(Math.min(...choices.map((choice) => choice.height))).toBeGreaterThanOrEqual(44);
      await tea.locator('[data-tea-kind="jasmine"]').click();
      await expect(tea.locator('[data-tea-kind="jasmine"]')).toHaveAttribute('aria-pressed', 'true');
      await expect(tea.locator('[data-tea-value]')).toContainText(locale === 'de' ? 'Jasmin' : 'Jasmine');
      await tea.locator('[data-teapot]').click();
      await expect(tea.locator('[data-tea-kind="genmaicha"]')).toHaveAttribute('aria-pressed', 'true');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    }
  }
});

test('Photo and tea choices share geometry, readable states and a visible keyboard focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=de');
  const photo = page.locator('#fotografie [data-film-simulation="classic"]');
  const tea = page.locator('[data-tea-kind="jasmine"]');
  for (const choice of [photo, tea]) {
    await choice.click();
    await expect(choice).toHaveAttribute('aria-pressed', 'true');
    await expect(choice).toHaveCSS('font-weight', '650');
    await expect(choice).toHaveCSS('border-radius', '3px');
    await expect(choice.locator('..')).toHaveCSS('border-radius', '5px');
    await choice.focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(choice).toBeFocused();
    await expect(choice).toHaveCSS('outline-width', '3px');
    const ratio = await choice.evaluate((button) => {
      const color = getComputedStyle(button).color;
      const indicator = button.parentElement!.querySelector('.selection-indicator')!;
      const background = getComputedStyle(indicator).backgroundColor;
      const luminance = (value: string) => {
        const rgb = value.match(/[\d.]+/g)!.slice(0, 3).map(Number).map((channel) => {
          const normalized = channel / 255;
          return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
        });
        return rgb[0]! * 0.2126 + rgb[1]! * 0.7152 + rgb[2]! * 0.0722;
      };
      const a = luminance(color), b = luminance(background);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    });
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  }
  await expect(page.locator('.opening-threads')).toBeAttached();
  await expect(page.locator('.opening-eyebrow, .section-eyebrow, .contact-eyebrow')).toHaveCount(0);
});

test('Work details settle without rotations or scaling and preserve their accessible toggle', async ({ page }) => {
  await page.goto('/?lang=de');
  const card = page.locator('.journey-card.has-flip').first();
  for (let repeat = 0; repeat < 2; repeat++) {
    await card.locator('[data-flip-open]').click();
    await expect(card.locator('[data-flip-front]')).toHaveAttribute('aria-hidden', 'true');
    await expect(card.locator('[data-flip-back]')).toHaveAttribute('aria-hidden', 'false');
    await expect(card.locator('.journey-card-inner')).toHaveCSS('transform', 'none');
    await expect(card.locator('[data-flip-back]')).toHaveCSS('transform', 'none');
    await expect(card.locator('[data-flip-back]')).toHaveCSS('filter', 'none');
    await expect(card.locator('[data-flip-close]')).toBeFocused();
    await card.locator('[data-flip-close]').click();
    await expect(card.locator('[data-flip-back]')).toHaveAttribute('inert', '');
    await expect(card.locator('[data-flip-open]')).toBeFocused();
  }
});
