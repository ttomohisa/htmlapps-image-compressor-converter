import {execFileSync} from 'node:child_process';
function expandAboutSource() {
  const script = "$t=[IO.File]::ReadAllText((Join-Path $PWD 'src/index.template.html'));" +
    "$s=& ./scripts/expand-app-info.ps1 -Template $t;" +
    "[Console]::Write([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($s)))";
  const bytes = execFileSync('pwsh', ['-NoProfile','-Command',script],
    {cwd: new URL('../', import.meta.url), encoding:'utf8', maxBuffer: 12 * 1024 * 1024});
  return Buffer.from(bytes, 'base64').toString('utf8');
}

function normalizeAboutBuild(value) {
  return value.replace(/ data-built="\d{4}-\d\d-\d\d \d\d:\d\d UTC" data-revision="(?:[a-f0-9]{40})?"/g, ' data-built="BUILD_TIME" data-revision=""')
    .replace(/(https:\/\/github\.com\/ttomohisa\/htmlapps-image-compressor-converter)\/tree\/[0-9a-f]{40}(?=["<])/g, '$1')
    .replace(/(<span data-bk-en>Built<\/span><\/dt><dd(?: id="builtAt")?>)\d{4}-\d\d-\d\d \d\d:\d\d UTC<\/dd>/g, '$1BUILD_TIME</dd>');
}

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { createHash } from 'node:crypto';
import * as harness from './app-harness.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('the product spec and both quick starts document the configured version', () => {
  const {version} = JSON.parse(read('app.config.json'));
  assert.equal(read('APP_SPEC.md').match(/\*\*Version:\*\* (\d+\.\d+\.\d+)/)?.[1], version);
  assert.equal(read('README.md').match(/\bversion\s+(\d+\.\d+\.\d+)/i)?.[1], version);
  assert.equal(read('README.ja.md').match(/バージョン\s*(\d+\.\d+\.\d+)/)?.[1], version);
});

test('artifact overrides remain filesystem paths on both Windows and Unix', () => {
  assert.equal(typeof harness.appSourcePath, 'function');
  for (const path of ['C:\\work\\画像 tool\\dist\\index.html', '\\\\server\\share\\app.html', '/tmp/image tool/index.html']) assert.equal(harness.appSourcePath(path), path);
  assert.equal(harness.appSourcePath('').protocol, 'file:');
});
test('tracked root, readable and self-extract artifacts carry the exact current template', () => {
  const source = expandAboutSource(), release = read('dist/index.html');
  const normalize = text => normalizeAboutBuild(text).replace(/\r/g, '').replace(/const APP_CONFIG=.*?;/, 'const APP_CONFIG=CONFIG;').replace(/const BUILD_MANIFEST=.*?;/, 'const BUILD_MANIFEST=MANIFEST;').replace(/const EMBEDDED_ASSET_BUNDLE_BASE64=.*?;/, 'const EMBEDDED_ASSET_BUNDLE_BASE64=BUNDLE;');
  assert.equal(normalize(release), normalize(source));
  assert.equal(read('image-compressor-converter.html'), release);
  const encoded = read('dist/index.self-extract.html').match(/atob\('([^']+)'\)/)?.[1]; assert.ok(encoded, 'self-extract payload exists');
  assert.equal(gunzipSync(Buffer.from(encoded, 'base64')).toString(), release);
});

test('both downloads and embedded version information match their release manifests', () => {
  const config = JSON.parse(read('app.config.json'));
  const manifest = JSON.parse(read('dist/dependency-manifest.json'));
  const archive = JSON.parse(read('dist/self-extract-manifest.json'));
  const html = read('dist/index.html');
  assert.deepEqual(JSON.parse(html.match(/^const APP_CONFIG=(.*);$/m)[1]), config);
  assert.deepEqual(JSON.parse(html.match(/^const BUILD_MANIFEST=(.*);$/m)[1]), manifest);
  assert.equal(manifest.app.version, config.version);
  for (const key of ['source', 'output']) {
    const bytes = readFileSync(new URL('../dist/' + archive[key], import.meta.url));
    assert.equal(bytes.length, archive[key + 'Bytes']);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), archive[key + 'Sha256']);
  }
});
