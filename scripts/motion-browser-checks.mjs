import assert from 'node:assert/strict';

export async function runMotionBrowserChecks({ send, evaluate, waitFor, key, route }) {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  const activate = async selector => { await evaluate(`document.querySelector(${JSON.stringify(selector)}).focus()`); await key('Enter', 'Enter', 13); };
  await route('motion');
  await activate('.doc-preview button');
  await waitFor(() => evaluate(`document.querySelector('.doc-preview .evoker-motion').style.transform.includes('translate(24px')`), 'motion example reaches target');
  await activate('.doc-preview button');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await waitFor(() => evaluate(`document.querySelector('.doc-preview .evoker-motion').style.transform.includes('translate(0px')`), 'system reduced motion settles live playback');
  await route('presence');
  await activate('.doc-preview .motion-signal button');
  await waitFor(() => evaluate(`!document.querySelector('.doc-preview .motion-signal') && document.activeElement?.textContent === 'Show details'`), 'presence demo closes and restores trigger focus');
  await activate('.doc-preview > .doc-stack > button');
  await waitFor(() => evaluate(`!!document.querySelector('.doc-preview .motion-signal')`), 'presence demo reopens');
  await route('stagger');
  await activate('.doc-preview button:nth-child(2)');
  assert.equal(await evaluate(`document.querySelector('.doc-preview .evoker-stagger .motion-signal').textContent`), 'Launch');
  await route('motion-text');
  await activate('.doc-preview button:nth-child(2)');
  assert.equal(await evaluate(`document.querySelector('.doc-preview .evoker-motion-sr-only').textContent`), 'BUILD SOMETHING WITH CHARACTER.');
  await route('count-up');
  await activate('.doc-preview button');
  await waitFor(() => evaluate(`document.querySelector('.doc-preview .evoker-count-up [aria-hidden="true"]').textContent === '1,450'`), 'counter example updates');
  await activate('.doc-preview button:nth-child(2)');
  await waitFor(() => evaluate(`document.querySelector('.doc-preview .evoker-count-up [aria-hidden="true"]').textContent === '0'`), 'counter example resets');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await route('reveal');
  await waitFor(() => evaluate(`document.querySelector('.doc-preview .evoker-motion').style.opacity === '0'`), 'native observer waits for scroll');
  await evaluate(`document.querySelector('.motion-reveal-scroll').scrollTop = 500`);
  await waitFor(() => evaluate(`document.querySelector('.doc-preview .evoker-motion').style.opacity === '1'`), 'native observer reveals scrolled content');
  await evaluate(`document.querySelector('.motion-reveal-scroll').scrollTop = 0`);
  await waitFor(() => evaluate(`document.querySelector('.doc-preview .evoker-motion').style.opacity === '0'`), 'native observer repeats exit');
  await evaluate(`document.querySelector('.doc-preview .evoker-motion a').focus()`);
  await waitFor(() => evaluate(`document.querySelector('.doc-preview .evoker-motion').style.opacity === '1'`), 'keyboard focus reveals native observer content');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  console.log('Motion examples passed: real keyboard actions, focus return, live system preference, numeric totals and native scroll observation.');
}
