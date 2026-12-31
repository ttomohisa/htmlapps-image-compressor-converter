import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { app, html } from './app-harness.mjs';

const config = JSON.parse(readFileSync(new URL('../app.config.json', import.meta.url), 'utf8'));
const versionLabel = 'v' + config.version;

test('Help names each disclosure before its controls in both languages', () => {
  const {I} = app([]);
  for (const copy of [I.ja, I.en]) {
    for (const [step, disclosure, control] of [
      [copy.helpChecked, copy.fileOptions, copy.saveChecked],
      [copy.helpRemove, copy.fileOptions, copy.removeSelected],
      [copy.helpFilename, copy.fileDetails, copy.saveFilename]
    ]) {
      assert.ok(step.includes(disclosure) && step.indexOf(control) > step.indexOf(disclosure), step);
    }
    assert.ok(copy.helpSettings.includes(copy.closeSettingsDone));
    assert.ok(copy.helpSettings.includes(copy.compressAction) && copy.helpSettings.includes(copy.processManual));
  }
});

test('only About this app and the informational footer show the configured release version', () => {
  assert.match(html, /"完全ローカル処理"/);
  assert.match(html, /"Fully local processing"/);
  const h = app([]);
  h.setLang('ja');
  assert.doesNotMatch(html.match(/<header\b[\s\S]*?<\/header>/)[0], /versionBadge|version-badge/);
  assert.equal(h.E.buildVersion.textContent, versionLabel);
  assert.equal(h.E.footerVersion.textContent, versionLabel);
});

test('header controls localize accessible names through repeated bound language clicks', () => {
  const h = app();
  const outputs = h.S.items.map(item => item.output);
  h.setLang('ja');
  for (const language of ['ja', 'en', 'ja', 'en']) {
    const japanese = language === 'ja';
    assert.equal(h.S.lang, language);
    assert.equal(h.document.documentElement.lang, language);
    assert.equal(h.E.languageButton.textContent, japanese ? 'EN' : 'JA');
    assert.equal(h.E.languageButton.getAttribute('aria-label'), japanese ? '英語に切り替え' : 'Switch to Japanese');
    assert.equal(h.E.languageButton.title, h.E.languageButton.getAttribute('aria-label'));
    assert.equal(h.E.helpButton.getAttribute('aria-label'), japanese ? '使い方と注意事項' : 'How to use & notes');
    assert.equal(h.E.helpButton.title, h.E.helpButton.getAttribute('aria-label'));
    assert.equal(h.E.buildVersion.textContent, versionLabel);
    assert.equal(h.saved.get('image-toolkit.lang'), language);
    h.S.items.forEach((item, index) => assert.equal(item.output, outputs[index]));
    h.E.languageButton.click();
  }
});
