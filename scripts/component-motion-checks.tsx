import { StrictMode, createRef } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Button, Checkbox, Dialog, EvokerProvider, Input, Presence, Table, Theme, Animated, RecordCard, QuestBrief, motionCoverage, validateMotionConfig } from '@k2x/evoker';
import type { ComponentMotionProfile, MotionConfig } from '@k2x/evoker';

export async function runComponentMotionChecks() {
  const host = document.createElement('div'); document.body.append(host);
  const root = createRoot(host);
  const check = (condition: unknown, message: string) => { if (!condition) throw new Error(message); };
  const settle = async () => { await new Promise(resolve => setTimeout(resolve, 30)); flushSync(() => {}); };
  const render = async (node: ReactNode, profile?: ComponentMotionProfile | false, reduced = false) => {
    flushSync(() => root.render(<StrictMode><EvokerProvider reducedMotion={reduced} motionConfig={profile}>{node}</EvokerProvider></StrictMode>)); await settle();
  };
  const animations = (node: Element = host) => node.getAnimations({ subtree: true }).filter(animation => animation.id === 'evoker-component-motion');
  const finish = async (node: Element = host) => { node.getAnimations({ subtree: true }).filter(animation => animation.effect?.getComputedTiming().iterations !== Infinity).forEach(animation => animation.finish()); await settle(); };
  try {
    await render(<Button>Default</Button>);
    check(!animations().length, 'Unconfigured components must preserve legacy playback');
    let completed = 0, clicks = 0;
    const config: MotionConfig = { enter: { from: { opacity: 0, translateX: 0 }, to: { opacity: 1, translateX: 80 }, duration: 1000 }, onComplete: () => completed++ };
    await render(<Button key="configured" motionConfig={config} style={{ transform: 'rotate(5deg)' }} slotProps={{ label: { className: 'edited-label', style: { color: 'red' } } }} onClick={() => clicks++}>Configured</Button>);
    const button = host.querySelector('button')!;
    check(button.parentElement === host && button.querySelector('.edited-label')?.textContent === 'Configured', 'Motion and editable slots must keep native DOM structure');
    check(button.style.transform === 'rotate(5deg)', 'Motion must preserve authored transforms');
    check(animations(button).some(animation => (animation.effect as KeyframeEffect).composite === 'add'), 'Motion transforms must compose additively');
    button.click(); check(clicks === 1, 'Native events must remain intact');
    await finish(); check(completed === 1, 'Strict Mode must complete only the live animation');
    await render(<Button key="provider" motionConfig={{ animate: { translateX: 25 } }}>Provider</Button>, { defaults: { animate: { translateX: 5 } }, components: { button: { motionConfig: { animate: { translateX: 15 } } } } });
    await finish();
    const effect = animations()[0]?.effect as KeyframeEffect;
    check(effect?.getKeyframes().at(-1)?.transform?.includes('25px'), 'Component configuration must override provider settings');
    await render(<Button motionConfig={config}>Disabled motion</Button>, false);
    check(!animations().length, 'Provider false must disable descendant component motion');
    await render(<Button key="disabled" disabled motionConfig={{ hover: { to: { translateX: 30 } } }}>Disabled</Button>);
    host.querySelector('button')!.dispatchEvent(new PointerEvent('pointerenter'));
    check(!animations().length, 'Disabled controls must not animate pointer interaction');
    const moving = (x: number) => <Button key="retarget" motionConfig={{ animate: { translateX: x }, duration: 1000, easing: 'linear' }}>Retarget</Button>;
    await render(moving(100));
    animations().forEach(animation => { animation.pause(); animation.currentTime = 500; });
    await render(moving(200));
    check((animations()[0]?.effect as KeyframeEffect).getKeyframes()[0]?.transform?.includes('50px'), 'Retargeting must start at the displayed interrupted pose');
    const firstRef = createRef<HTMLElement>(), nextRef = createRef<HTMLElement>();
    await render(<Input key="ref-change" ref={firstRef} aria-label="Ref replacement" />);
    const sameInput = firstRef.current;
    await render(<Input key="ref-change" ref={nextRef} aria-label="Ref replacement" />);
    check(firstRef.current === null && nextRef.current === sameInput, 'Changing refs must clear the old ref without remounting the native control');
    const inputRef = createRef<HTMLElement>();
    await render(<form><Input ref={inputRef} name="signal" defaultValue="ready" motionConfig={{ focus: { to: { opacity: .8 } } }} /></form>);
    check(inputRef.current === host.querySelector('input') && new FormData(host.querySelector('form')!).get('signal') === 'ready', 'Motion must preserve refs and native form participation');
    await render(<Checkbox aria-label="Motion checkbox" motionConfig={{ states: { checked: { to: { scaleX: 1.2 }, duration: 500 } } }} />);
    (host.querySelector('[role="checkbox"]') as HTMLElement).click(); await settle(); await finish();
    check(animations().some(animation => ((animation.effect as KeyframeEffect).getKeyframes().at(-1)?.transform as string)?.includes('1.2')), 'Checked motion must follow the real control state');
    await render(<RecordCard label="Selected record" selected motionConfig={{ states: { selected: { to: { opacity: .6 } } } }} />);
    await finish();
    check((animations()[0]?.effect as KeyframeEffect).getKeyframes().at(-1)?.opacity === '0.6', 'Selected motion must follow aria-pressed records');
    await render(<QuestBrief title="Complete quest" requirements={[{ id: 'one', label: 'One', completed: true }]} motionConfig={{ states: { complete: { to: { translateX: 5 } } } }} />);
    await finish();
    check(animations().some(animation => ((animation.effect as KeyframeEffect).getKeyframes().at(-1)?.transform as string)?.includes('5px')), 'Quest complete motion must follow caller-supplied objective completion');
    const dialogRef = createRef<HTMLDivElement>();
    const dialog = (open: boolean) => <Dialog.Root open={open}><Dialog.Portal><Dialog.Backdrop /><Dialog.Content ref={dialogRef} motionConfig={{ enter: { from: { opacity: 0 }, to: { opacity: 1 }, duration: 300 }, exit: { to: { opacity: 0 }, duration: 500 } }}><Dialog.Title>Motion lifecycle</Dialog.Title><Dialog.Description>Native exit test</Dialog.Description></Dialog.Content></Dialog.Portal></Dialog.Root>;
    await render(dialog(true)); await settle();
    check(dialogRef.current && animations(dialogRef.current).length, 'Portalled popup must attach native motion and forward its ref');
    await finish(dialogRef.current!);
    await render(dialog(false)); await settle();
    check(document.querySelector('[data-motion-component="dialog.content"]'), 'Base UI must retain popup during configured exit');
    await finish(document.querySelector('[data-motion-component="dialog.content"]')!); await settle();
    check(!document.querySelector('[data-motion-component="dialog.content"]'), 'Base UI must unmount after native exit completes');
    await render(<Button key="reduced" motionConfig={config}>Reduced</Button>, undefined, true);
    await finish(); check(!animations().length || animations().every(animation => animation.playState === 'finished'), 'Reduced motion must settle without waiting');
    await render(<Table.Root motionConfig={config}><Table.Body><Table.Row><Table.Cell>Native table</Table.Cell></Table.Row></Table.Body></Table.Root>);
    check(host.querySelector('table > tbody > tr > td'), 'Motion must never introduce table wrappers');
    await render(<Theme motionConfig={{ animate: { translateX: 14 } }}><span>Theme scope</span></Theme>);
    check(animations().length > 0, 'Theme configuration must reach its DOM surface through its provider');
    await render(<Animated motionConfig={{ animate: { translateX: 10 } }}>Timeline surface</Animated>);
    check(animations().length > 0, 'Animated must support the same component configuration');
    let exited = 0;
    const presence = (show: boolean) => <Presence key="configured-presence" show={show} motionConfig={{ exit: { to: { opacity: 0 }, duration: 800 } }} onExitComplete={() => exited++}>Exit ownership</Presence>;
    await render(presence(true)); await render(presence(false));
    await new Promise(resolve => setTimeout(resolve,300));
    check(host.textContent === 'Exit ownership' && exited === 0, 'Presence must retain content beyond its legacy duration while configured exit runs');
    await finish(); await new Promise(resolve => setTimeout(resolve,550)); await settle();
    check(!host.textContent && exited === 1, 'Presence must finish after the configured exit, with one callback');
    const nativeAnimate = Element.prototype.animate;
    try {
      Element.prototype.animate = undefined as unknown as typeof nativeAnimate;
      await render(<Button key="fallback" style={{ transform: 'rotate(3deg)' }} motionConfig={{ animate: { translateX: 20, opacity: .6, clipRight: .2 } }}>Fallback</Button>);
      const fallback = host.querySelector('button')!;
      check(fallback.style.transform.includes('rotate(3deg) translate(20px') && fallback.style.opacity === '0.6' && fallback.style.clipPath.includes('20%'), 'Missing WAAPI must snap every configured channel and preserve authored geometry');
      await render(<Button key="fallback" style={{ transform: 'rotate(3deg)' }} motionConfig={false}>Fallback</Button>);
      check(fallback.style.transform === 'rotate(3deg)' && fallback.style.opacity === '' && fallback.style.clipPath === '', 'Disabling fallback motion must restore authored styling');
    } finally { Element.prototype.animate = nativeAnimate; }
    for (const invalid of [{ enter: null }, { states: null }, { press: false }, { duration: -1 }, { animate: { unknown: 1 } }, { enter: {} }, { states: { unknown: {} } }]) {
      let rejected = false; try { validateMotionConfig(invalid); } catch { rejected = true; } check(rejected, 'Invalid editor configuration must be rejected');
    }
    check(new Set(motionCoverage.map(item => item.id)).size === motionCoverage.length, 'Coverage identities must be unique');
    check(motionCoverage.some(item => item.id === 'dialog.content' && item.kind === 'element') && motionCoverage.some(item => item.id === 'dialog.portal' && item.kind === 'scope'), 'Coverage must distinguish DOM and configuration scopes');
    await render(null); check(!animations().length, 'Unmount must cancel configured animations');
    return 'Component motion passed: defaults, precedence, slots, additive transforms, native controls, refs, Strict Mode, popup exits, reduced motion and cleanup.';
  } finally { flushSync(() => root.unmount()); host.remove(); }
}
