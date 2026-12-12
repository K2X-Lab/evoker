import assert from 'node:assert/strict';

export async function runMotionStudioChecks({ evaluate, waitFor, route }) {
  await route('motion-studio?component=button');
  await waitFor(() => evaluate(`!!document.querySelector('.motion-studio textarea')`), 'lazy motion editor');
  assert.equal(await evaluate(`[...document.querySelectorAll('.doc-toc nav a')].every(link => document.getElementById(new URLSearchParams(link.hash.split('?')[1]).get('section')))`), true, 'Studio section links target real editor regions');
  assert.equal(await evaluate(`document.querySelectorAll('.studio-preview button').length > 0 && !document.querySelector('.studio-controls select')`), true, 'Studio uses a real Button preview and Evoker selectors');
  const edit = async text => {
    await evaluate(`(() => { const input = document.querySelector('[aria-label="Editable motion JSON"]'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(input, ${JSON.stringify(text)}); input.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  };
  await edit('{"animate":{"translateX":37},"duration":100}');
  await waitFor(() => evaluate(`document.querySelector('.motion-studio #export code').textContent.includes('37')`), 'validated editor updates export');
  await edit('{"animate":{"unknown":37}}');
  await waitFor(() => evaluate(`document.querySelector('.motion-studio [role="alert"]')?.textContent.includes('Invalid motion property')`), 'invalid pose error');
  assert.equal(await evaluate(`document.querySelector('.motion-studio #export code').textContent.includes('37') && !document.querySelector('.motion-studio #export code').textContent.includes('unknown')`), true, 'invalid JSON retains last valid preview and export');
  await edit('false');
  await waitFor(() => evaluate(`document.querySelector('.motion-studio #export code').textContent.includes('false')`), 'motion false exports');
  await evaluate(`[...document.querySelectorAll('.studio-playback button')].find(button => button.textContent === 'Reset configuration').click()`);
  await waitFor(() => evaluate(`!document.querySelector('.motion-studio [role="alert"]') && document.querySelector('.motion-studio textarea').value.includes('translateY')`), 'reset valid preset');
  await evaluate(`[...document.querySelectorAll('.motion-studio label')].find(label => label.textContent.includes('Custom cubic bezier')).querySelector('input').click()`);
  await waitFor(() => evaluate(`document.querySelector('.motion-studio #export code').textContent.includes('cubicBezier(0.2, 0.8, 0.2, 1)')`), 'custom easing export is executable code');
  await evaluate(`[...document.querySelectorAll('.studio-playback button')].find(button => button.textContent === 'Pause preview').click()`);
  await waitFor(() => evaluate(`!![...document.querySelectorAll('.studio-playback button')].find(button => button.textContent === 'Resume preview')`), 'pause control');
  await evaluate(`[...document.querySelectorAll('.studio-playback button')].find(button => button.textContent === 'Replay entrance').click()`);
  await waitFor(() => evaluate(`!![...document.querySelectorAll('.studio-playback button')].find(button => button.textContent === 'Pause preview')`), 'replay clears pause');
  await route('motion-studio?component=dialogue');
  await waitFor(() => evaluate(`!!document.querySelector('[data-studio-component="dialogue"] .evoker-dialogue')`), 'source dialogue has its own live editor context');
  console.log('Motion Studio passed: real preview, custom selectors, validated JSON, last-valid recovery, reset, easing exports and playback controls.');
}
