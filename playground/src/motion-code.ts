import type { MotionComponentId, MotionConfig } from '@k2x/evoker';

/** Shared by the live editor and the independent consumer compiler. */
export function createMotionCode(id: MotionComponentId, part: string, config: MotionConfig | false, bezier?: readonly number[]) {
  const exported = config && bezier ? { ...config, easing: '__edited_curve__' } : config;
  const settings = part === 'root' || part.startsWith('@') ? { motionConfig: exported } : { slotProps: { [part]: { motionConfig: exported } } };
  const expression = (value: unknown) => JSON.stringify(value, null, 2).replace('"__edited_curve__"', `cubicBezier(${bezier?.join(', ')})`);
  const curveImport = bezier && config ? "import { cubicBezier } from '@k2x/evoker-core';\n" : '';
  return {
    component: `import type { MotionComponentProps } from '@k2x/evoker';\n${curveImport}\nexport const componentProps = ${expression(settings)} satisfies MotionComponentProps<'${id}'>;\n\n// Spread componentProps onto your existing component; retain its application data.`,
    provider: `import { EvokerProvider } from '@k2x/evoker';\nimport type { ComponentMotionProfile } from '@k2x/evoker';\n${curveImport}\nexport const motionProfile = ${expression({ components: { [id]: settings } })} satisfies ComponentMotionProfile;\n\n<EvokerProvider motionConfig={motionProfile}>\n  {null /* Replace with your existing application. */}\n</EvokerProvider>;`,
  };
}
