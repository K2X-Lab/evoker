// Screen visible preview text against solid CSS surfaces. Decorative planes in
// Evoker are siblings or pseudo-elements, so include those in the paint stack.
export function catalogContrast(palettes) {
  const sheet = document.createElement("style");
  const shell = document.querySelector('.doc-app');
  const initial = shell.dataset.evokerTheme;
  const failures = new Set();
  const elements = [...document.querySelectorAll('.doc-preview *')].filter(node =>
    [...node.childNodes].some(child => child.nodeType === 3 && child.textContent.trim()) &&
    node.getClientRects().length && !node.closest(':disabled,[aria-disabled="true"],[data-disabled]'));
  function luminance(rgb) {
    const channels = rgb.match(/[\d.]+/g).map(Number);
    return [0.2126, 0.7152, 0.0722].reduce((total, weight, i) => {
      const c = channels[i] / 255;
      return total + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    }, 0);
  }
  function surface(node) {
    for (let el = node; el; el = el.parentElement) {
      if (getComputedStyle(el).backgroundColor === "rgba(0, 0, 0, 0)" && el.matches('.evoker-menu-button[data-active="true"], .cursor-demo [aria-pressed="true"]')) {
        const plane = el.closest('.evoker-menu, .cursor-demo').querySelector('.evoker-selection b');
        return getComputedStyle(plane).backgroundColor;
      }
      const plane = el.matches('.evoker-panel') ? el.querySelector(':scope > .evoker-panel-plane') : el;
      const style = getComputedStyle(plane, el.matches('.evoker-record,.evoker-dialogue-message') ? '::before' : null);
      if (style.backgroundImage !== 'none') return;
      if (style.backgroundColor !== 'rgba(0, 0, 0, 0)') return style.backgroundColor;
    }
  }
  document.head.append(sheet);
  try {
    for (const [theme, css] of Object.entries({ light: '', dark: '', ...palettes })) {
      shell.dataset.evokerTheme = css ? 'dark' : theme;
      shell.classList.toggle('evoker-custom', !!css);
      sheet.textContent = css && css + '\n.evoker-custom .doc-preview { background: var(--evoker-surface); }';
      for (const el of elements) {
        const bg = surface(el);
        const style = getComputedStyle(el);
        if (!bg?.startsWith('rgb(') || !style.color.startsWith('rgb(')) continue;
        const surfaces = [bg];
        const panel = el.closest('.evoker-party-panel, .evoker-result-summary');
        if (panel && bg === getComputedStyle(panel).backgroundColor) {
          const tint = getComputedStyle(panel, '::before');
          const rgb = tint.backgroundColor.match(/\d+/g);
          const alpha = Number(tint.opacity);
          const blended = bg.match(/\d+/g).map((c, i) => Math.round(c * (1 - alpha) + rgb[i] * alpha));
          surfaces.push('rgb(' + blended.join(', ') + ')');
        }
        const size = parseFloat(style.fontSize);
        const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
        for (const color of surfaces) {
          const [a, b] = [luminance(color), luminance(style.color)].sort((x, y) => x - y);
          if ((b + .05) / (a + .05) < (large ? 3 : 4.5)) failures.add(theme + ' ' + (el.className || el.tagName) + ' ' + style.color + ' on ' + color);
        }
      }
    }
  } finally {
    sheet.remove();
    shell.classList.remove('evoker-custom');
    shell.dataset.evokerTheme = initial;
  }
  return [...failures];
}
