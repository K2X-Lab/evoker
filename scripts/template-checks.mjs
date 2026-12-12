import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

export async function runTemplateChecks({ send, route, evaluate, waitFor, key, click }) {
  const expect = (expression, label) => waitFor(() => evaluate(expression), label);
  const resize = async width => {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
    assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true, 'template width ' + width);
  };
  async function open(name) {
    await route('templates');
    await expect(`!!document.querySelector('a[href="#/templates/${name}"]')`, 'template links');
    await evaluate(`document.querySelector('a[href="#/templates/${name}"]').click()`);
    await expect(`!!document.querySelector('.studio-page')`, name + ' mount');
    async function capture(size) {
      if (!process.env.EVOKER_SCREENSHOTS) return;
      const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
      writeFileSync(resolve(process.env.EVOKER_SCREENSHOTS, 'evoker-' + name + '-' + size + '.png'), Buffer.from(data, 'base64'));
    }
    await resize(1440);
    if (name === 'dashboard') {
      await expect(`document.querySelector('.evoker-inspector-detail > div').style.clipPath === 'none' &&
        document.querySelector('.studio-metrics .evoker-count-up [aria-hidden]').textContent === '36'`, 'dashboard entrance settled');
    }
    await capture('desktop');
    await click('Light theme');
    await click('Reduce motion');
    await expect(`!!document.querySelector('.studio[data-evoker-theme="light"][data-reduced-motion="true"] .evoker-ripples[data-static="true"]')`, 'light and reduced motion');
    for (const width of [320, 390, 1440]) {
      await resize(width);
      if (width === 390) await capture('mobile');
    }
  }
  await open('dashboard');
  await evaluate(`document.querySelector('.studio [role=option][aria-selected=true]').focus()`);
  await key('ArrowDown', 'ArrowDown', 40);
  await key('Enter', 'Enter', 13);
  await expect(`document.activeElement.type === 'checkbox' && document.querySelector('.evoker-quest h3').textContent === 'Live session'`, 'keyboard checklist focus');
  await key(' ', 'Space', 32);
  await key('Tab', 'Tab', 9);
  await key(' ', 'Space', 32);
  await expect(`document.querySelectorAll('.studio-metrics .evoker-motion-sr-only')[2].textContent === '16'`, 'checklist updates ready minutes');
  await click('First unfinished');
  await expect(`document.activeElement.dataset.id === 'guest'`, 'jump to unfinished segment');
  await open('planner');
  const name = value => evaluate(`(() => {
    const input = document.querySelector('.studio-planner form input');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, ${JSON.stringify(value)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await name('Rehearsal');
  await click('Add session');
  await expect(`document.querySelectorAll('.studio-planner li')[1]?.textContent.includes('Rehearsal')`, 'new session in time order');
  await name('Conflict');
  await click('Add session');
  await expect(`document.querySelector('.studio-planner output').textContent.includes('already booked')`, 'conflicting session rejected');
  await evaluate(`document.querySelector('[aria-label="Edit Rehearsal"]').click()`);
  await name('Sound check');
  await click('Save changes');
  await evaluate(`document.querySelector('.evoker-calendar [aria-pressed=true]').focus()`);
  await key('ArrowRight', 'ArrowRight', 39);
  await key('Enter', 'Enter', 13);
  await expect(`document.querySelector('.studio-planner ol').textContent.includes('Vinyl session')`, 'selected day filters agenda');
  await key('ArrowLeft', 'ArrowLeft', 37);
  await key('Enter', 'Enter', 13);
  await evaluate(`document.querySelector('[aria-label="Edit Sound check"]').click()`);
  await click('Delete');
  await expect(`document.querySelectorAll('.studio-planner li').length === 2`, 'session removed');
  await route('templates');
  await expect(`!!document.querySelector('.doc-content .evoker-code-content')`, 'copyable template source');
  await click('Planner.tsx');
  await expect(`document.querySelector('.doc-content [role=tabpanel]:not([hidden]) code')?.textContent.includes('function Planner')`, 'actual planner source');
  console.log('Templates passed: keyboard rundown and totals, agenda CRUD and conflicts, responsive themes, reduced motion and code tabs.');
}
