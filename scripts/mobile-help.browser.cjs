'use strict';
// Run against the official generated files in the unprivileged PR build job.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const version = require('../app.config.json').version;
const buildSelector = '#buildInfo';

async function main() {
  const results = path.resolve(__dirname, '..', 'test-results', 'mobile-help');
  fs.mkdirSync(results, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const file of ['dist/index.html', 'dist/index.self-extract.html', 'image-compressor-converter.html']) {
      for (const language of ['ja', 'en']) {
        for (const [width, height, hasTouch = false] of [[1360, 900], [844, 390, true], [721, 568], [720, 568], [360, 640], [320, 568], [393, 252]]) {
          const context = await browser.newContext({ viewport: { width, height }, hasTouch, locale: language, reducedMotion: 'reduce' });
          const page = await context.newPage();
          const errors = [], requests = [];
          page.on('pageerror', error => errors.push(error.message));
          page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
          page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
          const label = `${file} ${language} ${width}x${height}`;
          try {
            await page.goto(pathToFileURL(path.resolve(__dirname, '..', file)).href);
            await page.locator('#helpButton').waitFor();
            if (await page.locator('html').getAttribute('lang') !== language) await page.locator('#languageButton').click();
            const description = page.locator('#inputPanel [data-i18n="startDescription"]');
            assert.ok(await description.isVisible(), label + ': description next to the image input');
            assert.match(await description.innerText(), language === 'en' ? /compress.*convert/i : /圧縮・変換/, label);
            assert.ok(await page.getByRole('heading', { level: 1, name: /画像圧縮・変換ツール|Image Compressor & Converter/ }).isVisible(), label);
            assert.equal(await page.locator('.start-kicker, #heroTitle, [data-i18n="startTitle"]').count(), 0, label);
            const badge = page.locator('.local-badge');
            const desktopDrop = width > 720 && !(hasTouch && height <= 600);
            const showBadge = desktopDrop && width > 820;
            assert.equal(await badge.isVisible(), showBadge, label + ': desktop privacy badge');
            if (showBadge) {
              assert.equal(await badge.innerText(), language === 'en' ? 'Fully local processing' : '完全ローカル処理', label);
              assert.ok(await badge.evaluate(el => {
                const box = el.getBoundingClientRect();
                const range = document.createRange();
                range.selectNodeContents(el.querySelector('[data-i18n="localBadge"]'));
                return box.left >= 0 && box.right <= innerWidth && el.scrollWidth <= el.clientWidth + 1
                  && [...range.getClientRects()].every(rect => rect.left >= box.left - 1 && rect.right <= box.right + 1 && rect.top >= box.top - 1 && rect.bottom <= box.bottom + 1);
              }), label + ': badge text fits');
            } else {
              assert.doesNotMatch(await page.locator('body').innerText(), /完全ローカル処理|Fully local processing/i, label);
            }
            assert.equal(await page.locator('main').locator(buildSelector).count(), 0, label);
            const footer = page.locator('footer');
            assert.equal(await footer.isVisible(), page.viewportSize().width > 820, label);
            assert.equal(await page.locator('header .version-badge, #versionBadge').count(), 0, label);
            assert.equal(await footer.locator('#footerVersion').textContent(), 'v' + version, label);
            assert.equal(await footer.getByRole('link', {name:'GitHub', includeHidden:true}).getAttribute('href'), 'https://github.com/ttomohisa/htmlapps-image-compressor-converter', label);
            assert.equal(await page.locator('.drop-copy-desktop').first().isVisible(), desktopDrop, label);
            assert.equal(await page.locator('#fileFallbackButton').isVisible(), width <= 767 || (hasTouch && height <= 600), label);

            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + ': page width');

            const opener = page.locator('#openSettingsButton');
            assert.equal(await page.locator('#autoCompressInput').isChecked(), true, label + ': automatic import by default');
            await opener.click();
            const settings = page.locator('#settingsPanel');
            assert.equal(await settings.evaluate(el => el.matches(':modal')), true, label);
            assert.ok(await settings.evaluate(el => {
              const r = el.getBoundingClientRect();
              return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1;
            }), label + ': settings fit');
            await page.keyboard.press('Escape');
            assert.ok(await opener.evaluate(el => el === document.activeElement), label + ': settings return focus');

            await page.locator('#helpButton').click();
            const body = page.locator('#helpDialog .dialog-body');
            assert.equal(await page.locator('#helpCloseButton').getAttribute('aria-label'), language === 'ja' ? '閉じる' : 'Close', label);
            const steps = body.locator('ol > li');
            assert.equal(await steps.count(), 3, label);
            const instructions = await steps.allInnerTexts();
            assert.match(instructions[1], language === 'ja' ? /自動.*プレビュー/ : /automatically.*preview/, label + ': automatic workflow');
            assert.ok(instructions.every(step => step.length <= (language === 'ja' ? 40 : 80)), label + ': concise steps');
            const topics = body.locator(':scope > details');
            assert.equal(await topics.count(), 4, label);
            for (const topic of await topics.all()) {
              const summary = topic.locator(':scope > summary');
              await summary.focus();
              await summary.press('Enter');
              assert.equal(await topic.evaluate(el => el.open), true, label);
              await summary.press('Enter');
              assert.equal(await topic.evaluate(el => el.open), false, label);
            }
            assert.ok(await body.evaluate(el => el.lastElementChild.matches('#buildInfo')), label);
            assert.equal(await page.locator(buildSelector).count(), 1, label);
            assert.equal(await page.locator(buildSelector).isVisible(), true, label);
            for (const id of ['buildInfo']) assert.equal(await page.locator('#' + id).count(), 1, label);

            const info = body.locator('#buildInfo');
            const infoToggle = info.locator(':scope > summary');
            assert.equal(await infoToggle.innerText(), language === 'ja' ? 'アプリ情報' : 'About this app', label);
            await infoToggle.click();
            assert.equal(await info.locator('#buildVersion').textContent(), 'v' + version, label);
            assert.match(await info.innerText(), /MIT License/, label);
            const manifest = JSON.parse(await page.locator('script:not([data-bk-info-actions])').last().textContent().then(s => s.match(/^const BUILD_MANIFEST=(.*);$/m)[1]));
            assert.equal(await info.locator('#builtAt').textContent(), new Date(manifest.generatedAtUtc).toISOString().slice(0,16).replace('T',' ')+' UTC', label);
            await infoToggle.click();
            await body.evaluate(el => { el.scrollTop = el.scrollHeight; });
            const finalItem = page.locator('#buildInfo');
            await finalItem.scrollIntoViewIfNeeded();
            const finalBox = await finalItem.boundingBox(), bodyBox = await body.boundingBox();
            assert.ok(finalBox && bodyBox && finalBox.y >= 0 && finalBox.y + finalBox.height <= height && finalBox.y >= bodyBox.y - 1 && finalBox.y + finalBox.height <= bodyBox.y + bodyBox.height + 1, label + ': final Help item reachable');
            assert.ok(await body.evaluate(el => el.scrollWidth <= el.clientWidth + 1), label + ': Help width');
            const headerBox = await page.locator('#helpDialog .dialog-header').boundingBox();
            assert.ok(headerBox && headerBox.y >= 0 && headerBox.y + headerBox.height <= height, label + ': header visible');
            if (file === 'dist/index.html' && [1360, 320].includes(width)) {
              await page.screenshot({ path: path.join(results, `help-${language}-${width}.png`) });
            }
            const beforeScroll = await page.evaluate(() => scrollY);
            await page.mouse.move(2, Math.floor(height / 2));
            await page.mouse.wheel(0, 400);
            await page.waitForTimeout(100);
            assert.equal(await page.evaluate(() => scrollY), beforeScroll, label + ': background locked');
            await page.keyboard.press('Escape');
            assert.equal(await page.locator('#helpDialog').isVisible(), false, label + ': Escape');
            await page.locator('#helpButton').click();
            await page.locator('#helpCloseButton').click();
            assert.equal(await page.locator('#helpDialog').isVisible(), false, label + ': reopen and Close');
            await page.locator('#helpButton').click();
            await page.mouse.click(2, 1);
            assert.equal(await page.locator('#helpDialog').isVisible(), false, label + ': backdrop');
            assert.deepEqual(errors, [], label + ': console errors');
            assert.deepEqual(requests, [], label + ': external runtime requests');
            console.log('PASS ' + label);
          } catch (error) {
            await page.screenshot({ path: path.join(results, `failure-${file.replace(/[^a-z0-9]/gi, '-')}-${language}-${width}x${height}.png`) }).catch(() => {});
            throw error;
          } finally {
            await context.close();
          }
        }
      }
    }
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
