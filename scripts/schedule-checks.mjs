import assert from 'node:assert/strict';

export async function runScheduleChecks({ route, evaluate, key, waitFor, send, click }) {
  const expect = (expression, reason) => waitFor(() => evaluate(expression), reason);
  await route('calendar');
  await evaluate(`document.querySelector('.evoker-calendar [aria-pressed=true]').focus()`);
  await key('PageDown', 'PageDown', 34);
  await expect(`document.activeElement.getAttribute('aria-label')?.includes('January 18, 2027')`, 'year boundary preserves focus');
  assert.equal(await evaluate(`document.querySelector('.doc-preview output').textContent`), 'Selected 2026-12-18');
  await key('Enter', 'Enter', 13);
  await expect(`document.querySelector('.doc-preview output').textContent === 'Selected 2027-01-18'`, 'Enter commits date');
  await evaluate(`document.querySelector('.evoker-week button:last-child').focus(); document.activeElement.click()`);
  await key('PageDown', 'PageDown', 34);
  await expect(`document.activeElement.getAttribute('aria-label')?.includes('February 28, 2027')`, 'short month clamps cursor');
  await key('ArrowRight', 'ArrowRight', 39);
  await expect(`document.activeElement.getAttribute('aria-label')?.includes('March 1, 2027')`, 'day crosses month');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'PageDown', code: 'PageDown', modifiers: 8, windowsVirtualKeyCode: 34 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'PageDown', code: 'PageDown', windowsVirtualKeyCode: 34 });
  await key('ArrowLeft', 'ArrowLeft', 37);
  await expect(`document.activeElement.getAttribute('aria-label')?.includes('February 29, 2028')`, 'leap day after year jump');
  await route('command-palette');
  await click('Find action');
  await expect(`document.activeElement.getAttribute('aria-label') === 'Search commands'`, 'initial command focus');
  await send('Input.insertText', { text: 'journal' });
  await expect(`document.querySelectorAll('.evoker-commands [role=option]').length === 1`, 'filter actions');
  await key('Enter', 'Enter', 13);
  await expect(`document.querySelector('.doc-preview output').textContent === 'Selected Journal' && !document.querySelector('.evoker-commands')`, 'command activation');
  await click('Find action');
  await expect(`document.activeElement.getAttribute('aria-label') === 'Search commands'`, 'palette reopens');
  await send('Input.insertText', { text: 'no-match' });
  await expect(`document.querySelector('.evoker-commands').textContent.includes('No matching commands')`, 'empty results');
  await key('Escape', 'Escape', 27);
  await expect(`!document.querySelector('.evoker-commands') && document.activeElement.textContent === 'Find action'`, 'escape restores trigger');
  await route('radial-menu');
  await expect(`getComputedStyle(document.querySelector('.evoker-radial .evoker-menu-item')).position === 'absolute'`, 'desktop radial layout');
  await expect(`[...document.querySelectorAll('.evoker-radial .evoker-menu-item')].every(row => row.style.opacity === '1')`, 'ring entrance completes');
  assert.equal(await evaluate(`(() => {
    const ring = document.querySelector('.evoker-radial .evoker-menu').getBoundingClientRect();
    const actions = [...document.querySelectorAll('.evoker-radial [role=menuitem]')].map(b => b.getBoundingClientRect());
    return actions.length === 6 && actions.every((a, i) =>
      a.left >= ring.left && a.right <= ring.right && a.top >= ring.top && a.bottom <= ring.bottom &&
      actions.slice(i + 1).every(b => a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom));
  })()`), true, 'radial actions fit the ring without overlap');
  await evaluate(`document.querySelector('.evoker-radial [role=menuitem]').focus()`);
  await key('ArrowRight', 'ArrowRight', 39);
  await key('ArrowRight', 'ArrowRight', 39);
  assert.equal(await evaluate(`document.activeElement.dataset.id`), 'save', 'skip disabled action');
  await key('Enter', 'Enter', 13);
  await expect(`document.querySelector('.doc-preview output').textContent === 'Selected Save'`, 'radial command selected');
  await route('rank-notification');
  await click('Gain rank');
  await expect(`document.querySelector('.evoker-rank output').textContent === '4'`, 'rank increment');
  await evaluate(`document.querySelector('[aria-label="Dismiss rank notification"]').click()`);
  await expect(`!document.querySelector('.evoker-rank') && document.activeElement.textContent === 'Gain rank'`, 'dismissal restores focus');
  await route('animated-counter');
  await click('Collect points');
  await expect(`document.querySelector('.evoker-counter .evoker-motion-sr-only').textContent === '1,500'`, 'counter announces final total');
  await route('ripple-background');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await expect(`getComputedStyle(document.querySelector('.evoker-ripples i')).animationName === 'none'`, 'static reduced motion rings');
  await send('Emulation.setEmulatedMedia', { features: [] });
  console.log('Schedule checks passed: calendar paging, action filtering, focus, radial navigation, rank, counter and static rings.');
}
