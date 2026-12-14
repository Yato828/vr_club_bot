import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.VRCLUB_URL ?? 'http://127.0.0.1:4817';
const browser = await chromium.launch(process.env.VRCLUB_BROWSER_CHANNEL ? { channel: process.env.VRCLUB_BROWSER_CHANNEL } : {});
const output = new URL('../output/playwright/', import.meta.url);
const club = JSON.parse(await readFile(new URL('../data/club.json', import.meta.url), 'utf8'));
const routes = [
  ['home', '/'], ['play', '/play'], ['rental', '/rental'],
  ...club.rental.map(item => [({ 'oculus-quest': 'oculus', 'nintendo-switch': 'switch' })[item.slug] ?? item.slug, `/rental/${item.slug}`]),
  ['birthday', '/birthday'], ['contacts', '/contacts'], ['404', '/unknown'],
];
const concepts = ['a', 'b', 'c', 'd', 'e'].flatMap(variant =>
  ['home', 'play'].map(screen => [`concept-${variant}-${screen}`, `/design-preview?variant=${variant}&screen=${screen}`]),
);
const problems = [];
const clean = value => value.replace(/\s+/g, ' ').trim();

function monitor(page) {
  page.setDefaultTimeout(8500);
  page.on('pageerror', error => problems.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
  });
  page.on('request', request => {
    if (!request.url().startsWith(base)) problems.push(`Unexpected network request: ${request.url()}`);
  });
}

async function open(page, path) {
  const response = await page.goto(base + path);
  assert.equal(response.status(), 200, path);
  await page.locator('h1').waitFor();
  assert.equal(await page.locator('h1').count(), 1, path);
  const headings = await page.locator('h1, h2').allTextContents();
  assert.ok(headings.every(text => !/[.—]/u.test(text)), path);
  await page.evaluate(() => document.fonts.ready);
}

async function shot(page, name, width, fullPage = true) {
  const failed = await page.locator('img:visible').evaluateAll(async images => {
    await Promise.allSettled(images.map(async image => {
      image.loading = 'eager';
      await image.decode();
    }));
    return images.filter(image => !image.naturalWidth).map(image => image.src);
  });
  assert.deepEqual(failed, []);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.screenshot({
    path: new URL(`${name}-${width}.png`, output).pathname,
    fullPage,
    animations: 'disabled',
  });
}

async function assertTotal(page, value) {
  assert.equal(clean(await page.locator('.birthday-total strong').innerText()), value);
}

async function checkBirthday(page, width) {
  await open(page, '/birthday');
  await assertTotal(page, '200 BYN');
  await page.getByRole('radio', { name: '3 часа', exact: true }).check();
  await assertTotal(page, '270 BYN');
  await page.getByRole('radio', { name: '4 часа и больше' }).check();
  await assertTotal(page, 'Стоимость уточнит администратор');
  await shot(page, 'state-birthday-long', width);
  await page.getByRole('radio', { name: 'Без оформления' }).check();
  await assertTotal(page, '160 BYN');
  const select = page.getByLabel('Длительность, ч');
  const minus = page.getByRole('button', { name: 'Уменьшить длительность' });
  const plus = page.getByRole('button', { name: 'Увеличить длительность' });
  await plus.click();
  await assertTotal(page, '240 BYN');
  await select.selectOption('5');
  await assertTotal(page, '400 BYN');
  await shot(page, 'state-birthday-hourly', width);
  await select.selectOption('1');
  assert.ok(await minus.isDisabled());
  await assertTotal(page, '80 BYN');
  await select.selectOption('13');
  assert.ok(await plus.isDisabled());
  await page.getByRole('radio', { name: 'С оформлением' }).focus();
  await page.keyboard.press('Space');
  await assertTotal(page, 'Стоимость уточнит администратор');
}

try {
  await mkdir(output, { recursive: true });
  for (const width of [1440, 390, 320, 360, 768, 1024]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 1440 ? 900 : 844 },
      isMobile: width <= 390,
      hasTouch: width <= 390,
      locale: 'ru-BY',
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    monitor(page);
    for (const [name, path] of [...routes, ...concepts]) {
      await open(page, path);
      assert.match(await page.title(), /VR Club Bot/);
      assert.ok(await page.locator('meta[name=description]').getAttribute('content'));
      assert.equal(await page.locator('form, dialog, input[type=date], input[type=time]').count(), 0, path);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${width}px ${path}`);
      if (name.startsWith('concept')) {
        assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex, nofollow');
      }
      if ([1440, 390].includes(width)) await shot(page, name, width);
    }
    if ([1440, 390].includes(width)) await checkBirthday(page, width);
    console.log(`All routes and variants at ${width}px passed`);
    await context.close();
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ru-BY' });
  const page = await context.newPage();
  monitor(page);
  await open(page, '/rental');
  assert.equal(await page.locator('.equipment-card').count(), 4);
  for (const product of club.rental) {
    const catalog = page.getByRole('link', { name: `Тарифы проката ${product.name}` });
    await catalog.click();
    const cardPrices = page.locator('.product-prices dd');
    await cardPrices.first().waitFor();
    assert.deepEqual((await cardPrices.allTextContents()).map(clean), [`${product.firstDay} BYN`, `${product.nextDay} BYN`]);
    const promos = page.locator('.product-offers li');
    assert.equal(await promos.count(), product.promos.length);
    for (const [index, promo] of product.promos.entries()) {
      const text = clean(await promos.nth(index).innerText());
      assert.match(text, new RegExp(`${promo.price} BYN.*${promo.days} сут`));
    }
    await page.getByRole('navigation', { name: 'Путь на сайте' }).getByRole('link', { name: 'Прокат' }).click();
    await page.getByRole('heading', { level: 1, name: 'Прокат домой' }).waitFor();
  }
  await open(page, '/rental/nonexistent');
  await page.getByRole('heading', { level: 1, name: 'Страница не найдена' }).waitFor();
  await open(page, '/play');
  for (const rate of club.play.rates) {
    const item = club.rental.find(product => product.slug === rate.slug);
    const row = page.getByRole('article').filter({ has: page.getByRole('heading', { name: item.name, exact: true }) });
    const amounts = rate.sessions ? rate.sessions.map(session => session.price) : [rate.hour];
    assert.deepEqual((await row.locator('.tariff-rates strong').allTextContents()).map(clean), amounts.map(amount => `${amount} BYN`));
  }
  console.log('Hourly, session, rental and birthday rates matched the project data');

  await open(page, '/');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'К содержимому');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
  const nav = page.getByRole('navigation', { name: 'Основная навигация' });
  await nav.getByRole('link', { name: 'Контакты' }).click();
  await page.getByRole('heading', { level: 1, name: 'Контакты' }).waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
  for (const [label, href] of [
    [/Позвонить/, 'tel:' + club.club.tel], [/^Telegram/, club.club.telegram], [/^WhatsApp/, club.club.whatsapp],
    [/^Instagram/, 'https://www.instagram.com/vrclub_bot/'],
  ]) {
    const link = page.locator('.contact-panel').getByRole('link', { name: label });
    assert.equal(await link.getAttribute('href'), href);
  }
  await page.goBack();
  await page.getByRole('heading', { level: 1, name: /VR и приставки в Витебске/ }).waitFor();
  await page.goForward();
  await page.getByRole('heading', { level: 1, name: 'Контакты' }).waitFor();
  await page.reload();
  await page.getByRole('heading', { level: 1, name: 'Контакты' }).waitFor();
  await open(page, '/design-preview');
  await page.getByRole('button', { name: /Афиша/ }).click();
  await page.getByRole('button', { name: 'Поиграть', exact: true }).click();
  await page.waitForURL('**/design-preview?variant=b&screen=play');
  await page.getByRole('heading', { level: 1, name: /Поиграть/ }).waitFor();
  await page.getByRole('button', { name: /Каталог/ }).click();
  await page.getByRole('heading', { level: 1, name: 'Тарифы посещения' }).waitFor();
  await page.goBack();
  await page.getByRole('heading', { level: 1, name: /Поиграть/ }).waitFor();
  await page.getByRole('button', { name: /Пульт выбора/ }).click();
  const selection = page.getByRole('group', { name: 'Выберите станцию' });
  const nintendo = selection.getByRole('button', { name: 'Nintendo Switch' });
  await nintendo.click();
  assert.equal(await nintendo.getAttribute('aria-pressed'), 'true');
  assert.match(clean(await page.locator('.station-prices').innerText()), /7 BYN \/ час/);
  await page.getByRole('button', { name: 'Главная', exact: true }).click();
  await page.getByRole('group', { name: 'Выберите услугу' }).getByRole('button', { name: 'День рождения' }).click();
  await page.getByRole('link', { name: 'Калькулятор праздника' }).click();
  await page.getByRole('heading', { name: 'Калькулятор праздника' }).waitFor();
  await assertTotal(page, '200 BYN');
  await context.close();

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ru-BY', reducedMotion: 'reduce' });
  const phone = await mobile.newPage();
  monitor(phone);
  const cdp = await mobile.newCDPSession(phone);
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 160, downloadThroughput: 180000, uploadThroughput: 70000,
  });
  await open(phone, '/');
  const services = phone.getByRole('navigation', { name: 'Услуги клуба' }).getByRole('link');
  for (const link of await services.all()) {
    const box = await link.boundingBox();
    assert.ok(box.y + box.height <= 844 && box.height >= 44);
  }
  assert.equal(await phone.locator('.route-content').evaluate(element => getComputedStyle(element).animationName), 'none');
  await phone.getByRole('button', { name: 'Открыть меню' }).click();
  assert.equal(await phone.evaluate(() => document.activeElement.textContent), 'Поиграть');
  await shot(phone, 'state-menu', 390, false);
  await phone.keyboard.press('Escape');
  assert.equal(await phone.getByRole('button', { name: 'Открыть меню' }).getAttribute('aria-expanded'), 'false');
  await services.filter({ hasText: 'День рождения' }).click();
  await phone.getByRole('heading', { name: 'Калькулятор праздника' }).waitFor();
  await assertTotal(phone, '200 BYN');
  await mobile.close();
  assert.deepEqual(problems, []);
  console.log(`Chromium ${browser.version()}: navigation, keyboard, reduced motion and slow connection passed with no browser warnings, errors or external requests.`);
} finally {
  await browser.close();
}
