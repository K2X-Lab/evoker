import { runTemplateChecks } from './template-checks.mjs';
import { runScheduleChecks } from './schedule-checks.mjs';
import { catalogContrast } from './catalog-contrast.mjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { runResponsiveChecks } from './responsive-checks.mjs';
import { runDocumentationChecks } from './documentation-checks.mjs';
import { runMotionStudioChecks } from './motion-studio-checks.mjs';
import { runMotionBrowserChecks } from './motion-browser-checks.mjs';
import { runEssentialsBrowserChecks } from './essentials-browser-checks.mjs';

// Uses an installed Chromium browser and the native DevTools protocol; no test runtime dependency.
const executable = process.env.CHROME_PATH ?? ['/opt/google/chrome/chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(existsSync);
if (!executable) throw new Error('Set CHROME_PATH to an installed Chromium executable.');
const root = resolve(import.meta.dirname, '..');
const profile = mkdtempSync(resolve(tmpdir(), 'evoker-browser-'));
const server = spawn(process.execPath, [resolve(root, 'node_modules/vite/bin/vite.js'), '--host', '127.0.0.1', '--port', '5174', '--strictPort'], { cwd: resolve(root, 'playground'), stdio: ['ignore', 'pipe', 'pipe'] });
const browser = spawn(executable, ['--headless', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run', '--disable-gpu', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let socket;
let serverLog = '';
let browserLog = '';
server.stdout.on('data', (data) => { serverLog += data; });
server.stderr.on('data', (data) => { serverLog += data; });
browser.stderr.on('data', (data) => { browserLog += data; });
server.on('error', (error) => { serverLog += error.message; });
browser.on('error', (error) => { browserLog += error.message; });
async function waitFor(check, label, timeout = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await check()) return;
    await delay(50);
  }
  throw new Error(`Timed out: ${label}`);
}
try {
  await waitFor(async () => {
    if (server.exitCode !== null) throw new Error(`Vite exited before startup: ${serverLog}`);
    try {
      return (await fetch('http://127.0.0.1:5174/', { signal: AbortSignal.timeout(1000) })).ok;
    } catch { return false; }
  }, 'Vite startup');
  let endpoint;
  await waitFor(() => {
    if (browser.exitCode !== null) throw new Error(`Chromium exited before startup: ${browserLog}`);
    const activePort = resolve(profile, 'DevToolsActivePort');
    if (!existsSync(activePort)) return false;
    const [port, path] = readFileSync(activePort, 'utf8').trim().split(/\r?\n/);
    if (!/^\d+$/.test(port) || !path?.startsWith('/devtools/browser/')) return false;
    endpoint = `ws://127.0.0.1:${port}${path}`;
    return true;
  }, 'Chromium startup', 30000);
  socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let id = 0;
  let sessionId;
  const pending = new Map();
  const errors = [];
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const request = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) request?.reject(new Error(message.error.message));
      else request?.resolve(message.result);
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') errors.push(message.params.args.map((arg) => arg.value ?? arg.description).join(' '));
  });
  const send = (method, params = {}, useSession = true) => new Promise((resolve, reject) => {
    const requestId = ++id;
    pending.set(requestId, { resolve, reject });
    socket.send(JSON.stringify({ id: requestId, method, params, ...(sessionId && useSession ? { sessionId } : {}) }));
  });
  const target = await send('Target.createTarget', { url: 'about:blank' }, false);
  sessionId = (await send('Target.attachToTarget', { targetId: target.targetId, flatten: true }, false)).sessionId;
  await send('Page.enable');
  await send('Runtime.enable');
  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  const click = (text) => evaluate(`[...(document.querySelector('[role="dialog"]') ?? document).querySelectorAll('button')].find(element => element.textContent.includes(${JSON.stringify(text)})).click()`);
  const key = async (key, code, number) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: number, ...(key === 'Enter' ? { text: '\r', unmodifiedText: '\r' } : {}) });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: number });
  };
  const chooseOption = async (label, index) => {
    await evaluate(`(() => { const trigger = document.querySelector('[role="combobox"][aria-label=' + ${JSON.stringify(JSON.stringify(label))} + ']'); trigger.scrollIntoView({ block: 'center', behavior: 'instant' }); trigger.focus(); })()`);
    await key('Enter', 'Enter', 13);
    const options = '.evoker-select-content[data-open] [role="option"]';
    await waitFor(() => evaluate(`!!document.querySelector('${options}[data-highlighted]')`), `${label} opens with keyboard focus`);
    for (let option = 0; option <= index; option++) {
      if (option === 0) await key('Home', 'Home', 36);
      else await key('ArrowDown', 'ArrowDown', 40);
      await waitFor(() => evaluate(`document.querySelectorAll('${options}')[${option}]?.hasAttribute('data-highlighted')`), `${label} highlights option ${option}`);
    }
    await key('Enter', 'Enter', 13);
    await waitFor(() => evaluate(`document.activeElement.matches('[role="combobox"][aria-label=' + ${JSON.stringify(JSON.stringify(label))} + '][aria-expanded="false"]')`), `${label} selection closes`);
  };
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://127.0.0.1:5174/' });
  await waitFor(() => evaluate(`document.querySelectorAll('.hero-menu [role="menuitem"]').length === 4`), 'React menu mount');
  await waitFor(() => evaluate(`document.querySelector('.evoker-menu-item').style.opacity === '1'`), 'entrance completion');
  await waitFor(() => evaluate(`document.querySelectorAll('.wordmark img').length === 2 && [...document.querySelectorAll('.wordmark img')].every(image => image.complete && image.naturalWidth > 0)`), 'official vector logo loads');
  if (process.env.EVOKER_SCREENSHOTS) {
    writeFileSync(resolve(process.env.EVOKER_SCREENSHOTS, 'evoker-desktop.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true })).data, 'base64'));
  }
  assert.equal(await evaluate(`document.activeElement.dataset.id`), 'components');
  for (const id of ['components','motion','motion-studio','documentation']) {
    assert.equal(await evaluate(`document.activeElement.dataset.id`), id);
    assert.equal(await evaluate(`getComputedStyle(document.activeElement).outlineStyle`), 'none', 'source selection plane is retained');
    await key('ArrowDown','ArrowDown',40);
  }
  const themeNames = await evaluate(`[...document.querySelectorAll('.palette-bar button')].map(button => button.textContent)`);
  assert.deepEqual(themeNames, ['Reload', 'Midnight', 'Dark Hour', 'Crimson', 'Monochrome']);
  for (const [index, accent] of ['#51eefc', '#66f6ff', '#acff67', '#ffdae3', '#a3a3a3'].entries()) {
    await evaluate(`document.querySelectorAll('.palette-bar button')[${index}].click()`);
    await waitFor(() => evaluate(`document.querySelector('.palette-bar [aria-pressed="true"]').textContent === '${themeNames[index]}' &&
      ['.hero','.showcase-live','.curated-motion-stage'].every(selector =>
        getComputedStyle(document.querySelector(selector)).getPropertyValue('--evoker-accent').trim() === '${accent}')`), 'live palette ' + themeNames[index]);
  }
  await waitFor(() => evaluate(`document.getAnimations().some(animation => animation.animationName === 'palette-wave')`), 'palette wipe starts');
  await waitFor(() => evaluate(`!document.documentElement.matches(':active-view-transition')`), 'theme reveal complete');
  for (const id of ['components', 'motion']) {
    await evaluate(`document.querySelector('.hero-menu [data-id="${id}"]').click()`);
    await waitFor(() => evaluate(`scrollY > 0 && document.getElementById('${id}').getBoundingClientRect().top > 30`), 'smooth travel to ' + id);
    await waitFor(() => evaluate(`document.getElementById('${id}').getBoundingClientRect().top <= 26 && document.activeElement.closest('#${id}') !== null`), 'focus on ' + id);
    const control = id === 'components' ? '.showcase-selector [role="menuitem"]' : '.curated-motion-controls button';
    assert.equal(await evaluate(`document.activeElement.matches('${control}')`), true, 'focus lands on the live control');
    await evaluate('window.scrollTo({top:0,behavior:"instant"})');
  }
  await evaluate(`document.querySelector('.curated-motion-controls input[type=checkbox]').click()`);
  await waitFor(() => evaluate(`document.querySelector('.playground-theme').dataset.reducedMotion === 'true'`), 'reduce motion across playground');
  await evaluate(`document.querySelectorAll('.palette-bar button')[2].click()`);
  assert.equal(await evaluate(`!document.documentElement.matches(':active-view-transition')`), true, 'reduced motion skips palette wipe');
  for (const [width, height] of [[1280,720],[1920,1080],[2560,1440],[3440,1440],[390,844]]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await waitFor(() => evaluate(`document.querySelector('.hero').offsetHeight === innerHeight && document.querySelector('.hero').offsetWidth === document.documentElement.clientWidth`), 'opening fills ' + width);
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  if (process.env.EVOKER_SCREENSHOTS) {
    for (const [width, height] of [[1920,1080],[1440,900],[1024,768],[820,1180],[768,1024],[390,844],[320,568]]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
      await evaluate('window.scrollTo({top:0,behavior:"instant"}); new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
      writeFileSync(resolve(process.env.EVOKER_SCREENSHOTS, 'home-' + width + '.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    }
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  }
  await evaluate(`document.querySelector('.palette-bar button').click(); document.querySelector('.curated-motion-controls input[type=checkbox]').click()`);
  const featured = await evaluate(`[...document.querySelectorAll('.showcase-selector [role="menuitem"]')].map(item => item.dataset.id)`);
  assert.deepEqual(featured, ['dialogue','party-panel','quest-brief','calendar','command-palette']);
  assert.equal(await evaluate(`document.querySelectorAll('.showcase-preview').length === 1 && !document.querySelector('.component-index,.specimen-grid')`), true, 'one curated preview replaces the catalog wall');
  for (const id of featured) {
    await evaluate(`document.querySelector('.showcase-selector [data-id="${id}"]').click()`);
    await waitFor(() => evaluate(`document.querySelector('.showcase-preview').id === 'demo-${id}'`), 'showcase selection ' + id);
  }
  await evaluate(`document.querySelectorAll('.showcase-preview [role=tab]')[1].click()`);
  await waitFor(() => evaluate(`!!document.querySelector('.showcase-preview pre')`), 'showcase code');
  await evaluate(`document.querySelector('.showcase-preview pre').focus()`);
  await key('ArrowRight','ArrowRight',39);
  assert.equal(await evaluate(`document.activeElement.tagName`),'PRE','code keeps native scrolling');
  await key('Escape','Escape',27);
  assert.equal(await evaluate(`!!document.activeElement.closest('.showcase-selector')`),true,'Escape returns to the curated selector');
  await evaluate(`document.querySelector('.showcase-selector [data-id="quest-brief"]').click()`);
  await waitFor(() => evaluate(`!!document.querySelector('#demo-quest-brief')`),'quest showcase');
  for (let index = 0; index < 3; index++) await evaluate(`document.querySelectorAll('#demo-quest-brief input[type="checkbox"]')[${index}].click()`);
  await waitFor(() => evaluate(`document.querySelector('#demo-quest-brief [role="progressbar"]').getAttribute('aria-valuenow') === '3'`),'curated quest remains interactive');
  await evaluate(`document.querySelector('.hero-menu [data-id="documentation"]').click()`);
  await waitFor(() => evaluate(`!!document.querySelector('.doc-app')`),'separate docs');
  await waitFor(() => evaluate(`document.getAnimations().some(animation => animation.animationName === 'page-in')`), 'documentation slides in');
  await waitFor(() => evaluate(`!document.documentElement.matches(':active-view-transition')`), 'documentation slide complete');
  const catalogIds = await evaluate(`[...document.querySelectorAll('nav[aria-label="Component pages"] a')].map(item => item.hash.split('/').pop()).filter(id => !['introduction','installation','theming','templates','motion-studio'].includes(id))`);
  assert.ok(catalogIds.length >= 50, 'documentation retains the full catalog independently of featured examples');
  await evaluate(`location.hash = ''`);
  await waitFor(() => evaluate(`!!document.querySelector('.catalog')`),'return to curated front page');
  await evaluate(`document.querySelector('.hero-menu [data-id="motion-studio"]').click()`);
  await waitFor(() => evaluate(`!!document.querySelector('[data-doc-page="motion-studio"]') && !document.documentElement.matches(':active-view-transition')`), 'studio slide complete');
  await evaluate(`location.hash = ''`);
  await waitFor(() => evaluate(`!!document.querySelector('.catalog')`),'return from studio');
  console.log(await evaluate(`import('/@fs' + ${JSON.stringify(resolve(root, 'scripts/component-checks.tsx'))}).then(module => module.runComponentChecks())`));
  console.log(await evaluate(`import('/@fs' + ${JSON.stringify(resolve(root, 'scripts/expressive-block-checks.tsx'))}).then(module => module.runExpressiveBlockChecks())`));
  console.log(await evaluate(`import('/@fs' + ${JSON.stringify(resolve(root, 'scripts/primitive-checks.tsx'))}).then(module => module.runPrimitiveChecks())`));
  console.log(await evaluate(`import('/@fs' + ${JSON.stringify(resolve(root, 'scripts/composition-checks.tsx'))}).then(module => module.runCompositionChecks())`));
  console.log(await evaluate(`import('/@fs' + ${JSON.stringify(resolve(root, 'scripts/code-block-checks.tsx'))}).then(module => module.runCodeBlockChecks())`));
  console.log(await evaluate(`import('/@fs' + ${JSON.stringify(resolve(root, 'scripts/essentials-checks.tsx'))}).then(module => module.runEssentialsChecks())`));
  console.log(await evaluate(`import('/@fs' + ${JSON.stringify(resolve(root, 'scripts/motion-checks.tsx'))}).then(module => module.runMotionChecks())`));
  console.log(await evaluate(`import('/@fs' + ${JSON.stringify(resolve(root, 'scripts/component-motion-checks.tsx'))}).then(module => module.runComponentMotionChecks())`));
  const route = async (id) => {
    await evaluate(`location.hash = ${JSON.stringify('#/docs/' + id)}`);
    await waitFor(() => evaluate(`document.querySelector('[data-doc-page]')?.getAttribute('data-doc-page') === ${JSON.stringify(id.split('?')[0])}`), `documentation route ${id}`);
  };
  await runTemplateChecks({ route, evaluate, key, waitFor, send, click });
  await runScheduleChecks({ route, evaluate, key, waitFor, send, click });
  await route('date-badge');
  for (const [time, period] of [['04:59', 'Night'], ['05:00', 'Morning'], ['11:59', 'Morning'], ['12:00', 'Afternoon'], ['16:59', 'Afternoon'], ['17:00', 'Evening'], ['20:59', 'Evening'], ['21:00', 'Night']]) {
    await evaluate(`(() => { const input = document.querySelector('.doc-preview input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '2026-11-10T${time}'); input.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await waitFor(() => evaluate(`document.querySelector('.doc-preview time').getAttribute('aria-label').includes('${period}')`), `time-of-day preview ${time}`);
  }
  await delay(1100);
  assert.equal(await evaluate(`document.querySelector('.doc-preview input').value`), '2026-11-10T21:00', 'manual time preview stays fixed');
  await evaluate(`(() => { window.__realDate = Date; window.__clockTime = new Date(2026, 10, 10, 23, 59).getTime(); window.Date = class extends window.__realDate { constructor(...args) { if (args.length) super(...args); else super(window.__clockTime); } static now() { return window.__clockTime; } }; document.querySelector('.doc-preview button').click(); })()`);
  await waitFor(() => evaluate(`document.querySelector('.doc-preview input').value === '2026-11-10T23:59'`), 'current-time action uses live local time');
  await evaluate(`window.__clockTime = new window.__realDate(2026, 10, 11, 5, 0).getTime()`);
  await waitFor(() => evaluate(`document.querySelector('.doc-preview input').value === '2026-11-11T05:00' && document.querySelector('.doc-preview time').getAttribute('aria-label').includes('Morning')`), 'live clock updates date and period');
  await evaluate(`window.Date = window.__realDate; delete window.__realDate; delete window.__clockTime`);
  assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), true, 'desktop horizontal overflow');
  await evaluate('window.scrollTo(0, 0)');

  await route('contact-tile');
  await evaluate(`document.querySelector('.doc-preview .source-action').click()`);
  await waitFor(() => evaluate(`document.querySelector('.doc-preview [data-unread]').dataset.unread === 'true'`), 'Mark unread changes the documented contact');
  await evaluate(`document.querySelector('.doc-preview .evoker-contact').click()`);
  await waitFor(() => evaluate(`document.querySelector('.doc-preview [data-unread]').dataset.unread === 'false'`), 'opening documented contact marks it read');
  await route('panel');
  await evaluate(`document.querySelector('.doc-preview button').click()`);
  await waitFor(() => evaluate(`document.querySelector('.doc-preview [role="meter"]').getAttribute('aria-valuenow') === '3'`), 'Panel documented action updates content');

  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  await runDocumentationChecks({ send, evaluate, waitFor, key, route });
  await runEssentialsBrowserChecks({ send, evaluate, waitFor, key, route });
  await runMotionBrowserChecks({ send, evaluate, waitFor, key, route });
  await runMotionStudioChecks({ evaluate, waitFor, route });
  await route('theming');
  const palettes = {};
  const exportCss = () => evaluate(`document.querySelector('.doc-content pre code').textContent`);
  for (const preset of ['Reload', 'Midnight', 'Dark Hour', 'Crimson', 'Monochrome']) {
    await click(preset);
    palettes[preset] = await exportCss();
  }
  assert.equal(new Set(Object.values(palettes)).size, 5);
  for (const color of ['#ffffff', '#000000', '#777777']) {
    await evaluate(`(() => {
      for (const input of document.querySelectorAll('.theme-fields input[type=color]')) {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '${color}');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    })()`);
    await waitFor(() => evaluate(`document.querySelector('.theme-sample + [role=status]').textContent.includes('Low contrast')`), 'matching colors trigger fallback');
    palettes[color] = await exportCss();
    assert.ok(palettes[color].includes('--evoker-background: ' + color + ';'));
    assert.ok(palettes[color].includes('--evoker-blue: ' + color + ';'));
  }
  assert.ok(palettes['#777777'].includes('--evoker-highlight-mix: 0%;'), 'unsafe code tint removed');
  assert.ok(palettes.Reload.includes('--evoker-highlight-mix: 12%;'), 'safe code tint retained');
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.theme-sample')).backgroundColor`), 'rgb(119, 119, 119)');
  await evaluate(`document.querySelector('[aria-label="Reminder"]').focus()`);
  await key('Enter', 'Enter', 13);
  await waitFor(() => evaluate(`!!document.querySelector('.evoker-select-item[data-highlighted]')`), 'custom popup highlight');
  assert.equal(await evaluate(`(() => {
    const item = document.querySelector('.evoker-select-item[data-highlighted]');
    const popup = item.closest('.evoker-select-content');
    return !!popup.closest('.evoker-custom.evoker-portal-theme') &&
      getComputedStyle(popup).backgroundColor === 'rgb(119, 119, 119)' &&
      getComputedStyle(item).backgroundColor === 'rgb(0, 0, 0)' &&
      getComputedStyle(item).color === 'rgb(255, 255, 255)';
  })()`), true, 'portal inherits the edited surface and readable highlight');
  await key('Escape', 'Escape', 27);
  await waitFor(() => evaluate(`document.activeElement.getAttribute('aria-label') === 'Reminder'`), 'custom portal restores focus');
  // Optional screenshot passes can leave a desktop viewport active.
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  for (const id of catalogIds) {
    await route(id);
    if (id === 'radial-menu') assert.equal(await evaluate(`getComputedStyle(document.querySelector('.evoker-radial .evoker-menu-item')).position`), 'relative', 'narrow list fallback');
    if (id === 'quest-brief') await evaluate(`document.querySelector('.doc-preview .evoker-quest input').click()`);
    const contrast = await evaluate(`(${catalogContrast})(${JSON.stringify(palettes)})`);
    assert.deepEqual(contrast, [], `${id} preview contrast: ${contrast.join(', ')}`);
    assert.equal(await evaluate(`!!document.querySelector('.doc-api') && !document.querySelector('.catalog')`), true, `documentation covers playground component ${id}`);
    assert.equal(await evaluate(`[...document.querySelectorAll('.doc-content pre')].every(pre => pre.closest('.evoker-code-block'))`), true, `all ${id} documentation snippets use CodeBlock`);
    assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), true, `mobile block documentation ${id} overflow`);
  }
  console.log(`Contrast passed for solid text surfaces across ${catalogIds.length} catalog routes in light, dark and ${Object.keys(palettes).length} exported themes.`);
  for (const id of ['installation', 'input', 'textarea', 'field', 'checkbox', 'switch', 'select', 'slider', 'dialog', 'tabs', 'card', 'badge', 'tooltip', 'dropdown-menu', 'theming', 'button']) await route(id);
  await route('installation');
  assert.equal(await evaluate(`[...document.querySelectorAll('.doc-content code')].some(code => code.textContent.includes('npm install @k2x/evoker'))`), true, 'installation documents the stable npm command');
  assert.equal(await evaluate(`document.querySelector('#local-archives')?.textContent`), 'Build local archives', 'installation retains the contributor archive alternative');
  await route('theming');
  await click('Crimson');
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.theme-sample .evoker-panel-plane')).backgroundColor`), 'rgb(214, 21, 56)', 'palette reaches real Panel');
  assert.equal(await evaluate(`document.querySelector('.doc-content pre code').textContent.includes('--evoker-blue: #d61538')`), true, 'export uses selected primary');
  await chooseOption('Selection', 1);
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.theme-sample [role="tab"][aria-selected="true"]')).backgroundColor`), 'rgba(0, 0, 0, 0)', 'underline removes the active fill');
  await click('Tomorrow');
  await waitFor(() => evaluate(`document.querySelector('.theme-sample').textContent.includes('Opening night')`), 'second schedule panel');
  await evaluate(`document.querySelector('.theme-fields input[type="range"]').focus()`);
  await key('End', 'End', 35);
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.theme-sample .evoker-panel')).getPropertyValue('--evoker-cut').trim()`), '56px');
  assert.equal(await evaluate(`document.documentElement.scrollWidth <= innerWidth`), true, 'theme editor fits mobile');
  await key('Tab', 'Tab', 9);
  assert.equal(await evaluate(`document.activeElement === document.querySelectorAll('.theme-fields input[type="range"]')[1]`), true, 'duration follows panel cut');
  await key('End', 'End', 35);
  assert.ok((await exportCss()).includes('--evoker-motion: 800ms;'));
  await key('Tab', 'Tab', 9);
  assert.equal(await evaluate(`document.activeElement.textContent`), 'Reset theme');
  await key('Enter', 'Enter', 13);
  assert.equal(await evaluate(`document.querySelector('.theme-presets [aria-pressed="true"]').textContent`), 'Reload');
  assert.equal(await exportCss(), palettes.Reload, 'keyboard reset restores the complete preset');
  await chooseOption('Documentation motion', 1);
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.theme-sample')).getPropertyValue('--evoker-motion').trim()`), '0ms');
  await chooseOption('Documentation motion', 2);
  assert.equal(await evaluate(`document.querySelector('.doc-app').dataset.reducedMotion`), 'false', 'documentation motion uses the shared styled selector');
  await route('button');
  await evaluate(`document.querySelector('.doc-preview button').focus()`);
  await key('Tab', 'Tab', 9);
  assert.equal(await evaluate(`(() => {
    const button = document.activeElement;
    const style = getComputedStyle(button);
    const probe = document.createElement('span');
    probe.style.color = 'var(--evoker-focus)';
    button.after(probe);
    const focus = getComputedStyle(probe).color;
    probe.remove();
    return button.matches('.doc-preview button:focus-visible') && style.outlineStyle === 'solid' && style.outlineColor === focus;
  })()`), true, 'keyboard focus uses the theme ring independently of button text');
  await click('Save changes');
  await waitFor(() => evaluate(`document.querySelector('.doc-preview output')?.textContent === 'Saved 1 times'`), 'button documentation example');
  assert.equal(await evaluate(`document.querySelector('.doc-preview [aria-busy="true"]').disabled`), true, 'loading button disabled');
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.doc-preview [aria-busy="true"]')).cursor`), 'not-allowed', 'disabled action has a distinct pointer state');
  await route('input');
  await evaluate(`(() => { const input = document.querySelector('.doc-preview input[name="email"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'reader@example.com'); input.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await click('Create account');
  await waitFor(() => evaluate(`document.querySelector('.doc-preview output').textContent.includes('reader@example.com')`), 'real form submission example');
  await route('dialog');
  await evaluate(`document.querySelector('[aria-label="Toggle appearance"]').click()`);
  await click('Edit profile');
  await waitFor(() => evaluate(`!!document.querySelector('[role="dialog"]')`), 'compound documentation dialog');
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('[role="dialog"]')).backgroundColor`), 'rgb(255, 255, 255)', 'portalled light theme');
  await evaluate(`(() => { const input = document.querySelector('[role="dialog"] input[name="displayName"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'Reader'); input.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await click('Save profile');
  await waitFor(() => evaluate(`!document.querySelector('[role="dialog"]') && document.querySelector('.doc-preview output').textContent === 'Saved Reader'`), 'controlled dialog form saves caller data');
  await route('dropdown-menu');
  await click('Project actions');
  await waitFor(() => evaluate(`!!document.querySelector('.evoker-menu-action')`), 'dropdown opens');
  await evaluate(`[...document.querySelectorAll('.evoker-menu-action')].find(element => element.textContent === 'Export').click()`);
  await waitFor(() => evaluate(`document.querySelector('.doc-preview output').textContent === 'Project exported'`), 'dropdown action');
  await route('tooltip');
  await evaluate(`document.querySelector('.doc-content .evoker-tabs-content:not([hidden])').focus()`);
  await key('Tab', 'Tab', 9);
  await waitFor(() => evaluate(`document.querySelector('[role="tooltip"]')?.textContent === 'Use Tab to move between controls.'`), 'tooltip opens on real keyboard focus');
  await key('Escape', 'Escape', 27);
  assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), true, 'mobile documentation overflow');
  await route('button');
  await evaluate(`document.querySelector('[aria-label="Toggle appearance"]').click()`);
  const compositionRoutes = ['party-panel', 'result-summary', 'message-log', 'action-bar', 'status-dialog'];
  for (const id of compositionRoutes) {
    await route(id);
    assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), true, `mobile ${id} overflow`);
    await evaluate(`document.querySelector('[aria-label="Toggle appearance"]').click()`);
    assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), true, `mobile alternate theme ${id} overflow`);
    await evaluate(`document.querySelector('[aria-label="Toggle appearance"]').click()`);
  }
  await route('party-panel');
  await evaluate(`document.querySelector('[data-member-id="ren"] button').focus()`);
  await key('Enter', 'Enter', 13);
  await waitFor(() => evaluate(`document.querySelector('.doc-preview output')?.textContent === 'Selected: Ren'`), 'native party selection');
  await route('result-summary');
  await click('Accept results');
  await waitFor(() => evaluate(`document.querySelector('.doc-preview output')?.textContent === 'Results accepted'`), 'supplied result actions');
  await route('message-log');
  await click('Append message');
  await waitFor(() => evaluate(`document.querySelectorAll('.evoker-message-log li').length === 2`), 'history example appends');
  await route('action-bar');
  await evaluate(`document.querySelector('.evoker-action-bar button').focus()`);
  await key('Enter', 'Enter', 13);
  await waitFor(() => evaluate(`document.querySelector('.doc-preview output')?.textContent === 'Action: inspect'`), 'native action Enter');
  await key('Tab', 'Tab', 9);
  assert.equal(await evaluate(`document.activeElement.textContent.includes('Confirm')`), true, 'action group uses ordinary Tab order');
  await key(' ', 'Space', 32);
  await waitFor(() => evaluate(`document.querySelector('.doc-preview output')?.textContent === 'Action: confirm'`), 'native action Space');
  await route('status-dialog');
  await evaluate(`document.querySelector('.doc-preview button').focus()`);
  await key('Enter', 'Enter', 13);
  await waitFor(() => evaluate(`!!document.querySelector('.evoker-status-dialog')`), 'status example opens');
  await waitFor(() => evaluate(`document.activeElement.textContent.includes('Retry connection')`), 'status initial focus');
  await key('Tab', 'Tab', 9);
  await waitFor(() => evaluate(`document.querySelector('.evoker-status-dialog')?.contains(document.activeElement)`), 'status focus remains trapped');
  await click('Retry connection');
  await waitFor(() => evaluate(`document.querySelector('.doc-preview output')?.textContent === 'Connection restored'`), 'caller-owned status retry');
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 2, y: 2, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 2, y: 2, button: 'left', clickCount: 1 });
  await waitFor(() => evaluate(`!document.querySelector('.evoker-status-dialog')`), 'status outside press dismissal');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  for (const id of compositionRoutes) {
    await route(id);
    assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), true, `desktop ${id} overflow`);
    await evaluate(`document.querySelector('[aria-label="Toggle appearance"]').click()`);
    assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), true, `desktop alternate theme ${id} overflow`);
    await evaluate(`document.querySelector('[aria-label="Toggle appearance"]').click()`);
  }
  await evaluate(`(() => { const input = document.querySelector('[aria-label="Find a component"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'PartyPanel'); input.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await waitFor(() => evaluate(`document.querySelector('nav[aria-label="Component pages"] a[href="#/docs/party-panel"]') && !document.querySelector('nav[aria-label="Component pages"] a[href="#/docs/action-bar"]')`), 'composition search');
  await route('party-panel');
  assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), true, 'desktop documentation overflow');
  if (process.env.EVOKER_SCREENSHOTS) {
    writeFileSync(resolve(process.env.EVOKER_SCREENSHOTS, 'evoker-docs.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true })).data, 'base64'));
  }
  await route('contact-tile');
  await send('Page.reload');
  await waitFor(() => evaluate(`document.querySelector('[data-doc-page="contact-tile"]') && !document.querySelector('.catalog')`), 'direct documentation URL survives reload');
  await evaluate(`location.hash = '/panel'`);
  await waitFor(() => evaluate(`document.querySelector('[data-doc-page="panel"] h1')?.textContent === 'Panel'`), 'legacy component URL remains supported');
  await evaluate(`location.hash = ''`);
  await waitFor(() => evaluate(`!!document.querySelector('.catalog') && !document.querySelector('.doc-app') && document.activeElement?.dataset.id === 'components'`), 'return to standalone front page');
  await evaluate(`history.back()`);
  await waitFor(() => evaluate(`document.querySelector('[data-doc-page="panel"]') && !document.querySelector('.catalog')`), 'browser Back restores documentation');
  await evaluate(`history.forward()`);
  await waitFor(() => evaluate(`document.querySelector('.catalog') && !document.querySelector('.doc-app')`), 'browser Forward restores playground');
  await runResponsiveChecks({ send, evaluate, waitFor, key });
  assert.deepEqual(errors, [], 'browser runtime errors');
  console.log('Browser smoke passed: block interactions, primitive contracts, all documentation routes, real forms, compound dialog/theme, dropdown, reduced motion, desktop/mobile layout, no runtime errors.');
} catch (error) {
  console.error(error);
  if (!socket) console.error(serverLog.slice(-1000), browserLog.slice(-1000));
  process.exitCode = 1;
} finally {
  socket?.close();
  const exited = (child) => child.exitCode !== null || child.signalCode !== null ? Promise.resolve() : new Promise((resolve) => child.once('exit', resolve));
  const exits = [exited(server), exited(browser)];
  server.kill('SIGTERM'); browser.kill('SIGTERM');
  await Promise.all(exits);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
