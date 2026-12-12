'use client';
import { componentMotion, motionForwardRef, motionPart } from './component-motion.js';
import type { MotionComponentProps } from './component-motion.js';
import { forwardRef } from 'react';
import type { HTMLAttributes, TextareaHTMLAttributes } from 'react';
import { Input as BaseInput } from '@base-ui/react/input';
import { Field as BaseField } from '@base-ui/react/field';
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { Switch as BaseSwitch } from '@base-ui/react/switch';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { Radio as BaseRadio } from '@base-ui/react/radio';
import { Slider as BaseSlider } from '@base-ui/react/slider';
import { cx, partClass } from './style-utils.js';

export type InputProps = BaseInput.Props & MotionComponentProps<'input'>;
export const Input = /* @__PURE__ */ motionForwardRef<HTMLElement, InputProps, 'input'>(function Input({ className, ...props }, ref) {
  return <BaseInput {...props} ref={ref} className={partClass('evoker-input', className)} />;
}, 'input');
export const Textarea = /* @__PURE__ */ motionForwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>, 'textarea'>(function Textarea({ className, ...props }, ref) {
  return <textarea {...props} ref={ref} className={cx('evoker-input evoker-textarea', className)} />;
}, 'textarea');

export const Field = {
  Root: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseField.Root.Props, 'field.root'>(function FieldRoot({ className, ...props }, ref) { return <BaseField.Root {...props} ref={ref} className={partClass('evoker-field', className)} />; }, 'field.root'),
  Label: /* @__PURE__ */ motionForwardRef<HTMLLabelElement, BaseField.Label.Props, 'field.label'>(function FieldLabel({ className, ...props }, ref) { return <BaseField.Label {...props} ref={ref} className={partClass('evoker-label', className)} />; }, 'field.label'),
  Control: /* @__PURE__ */ motionForwardRef<HTMLElement, BaseField.Control.Props, 'field.control'>(function FieldControl({ className, ...props }, ref) { return <BaseField.Control {...props} ref={ref} className={partClass('evoker-input', className)} />; }, 'field.control'),
  Description: /* @__PURE__ */ motionForwardRef<HTMLParagraphElement, BaseField.Description.Props, 'field.description'>(function FieldDescription({ className, ...props }, ref) { return <BaseField.Description {...props} ref={ref} className={partClass('evoker-description', className)} />; }, 'field.description'),
  Error: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseField.Error.Props, 'field.error'>(function FieldError({ className, ...props }, ref) { return <BaseField.Error {...props} ref={ref} className={partClass('evoker-error', className)} />; }, 'field.error'),
  Validity: /* @__PURE__ */ motionPart(BaseField.Validity, 'field.validity'),
};

export type CheckboxProps = BaseCheckbox.Root.Props & MotionComponentProps<'checkbox'>;
export const Checkbox = /* @__PURE__ */ motionForwardRef<HTMLElement, CheckboxProps, 'checkbox'>(function Checkbox({ className, children, ...props }, ref) {
  return <BaseCheckbox.Root {...props} ref={ref} className={partClass('evoker-checkbox', className)}>
    <BaseCheckbox.Indicator className="evoker-checkbox-indicator">{children ?? '✓'}</BaseCheckbox.Indicator>
  </BaseCheckbox.Root>;
}, 'checkbox');
export type SwitchProps = BaseSwitch.Root.Props & MotionComponentProps<'switch'>;
export const Switch = /* @__PURE__ */ motionForwardRef<HTMLElement, SwitchProps, 'switch'>(function Switch({ className, children, ...props }, ref) {
  return <BaseSwitch.Root {...props} ref={ref} className={partClass('evoker-switch', className)}><BaseSwitch.Thumb className="evoker-switch-thumb" />{children}</BaseSwitch.Root>;
}, 'switch');

export const Slider = {
  Root: /* @__PURE__ */ motionPart(BaseSlider.Root, 'slider'),
  Label: /* @__PURE__ */ motionPart(BaseSlider.Label, 'slider.label'),
  Value: /* @__PURE__ */ motionPart(BaseSlider.Value, 'slider.value'),
  Control: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseSlider.Control.Props, 'slider.control'>(function SliderControl({ className, ...props }, ref) { return <BaseSlider.Control {...props} ref={ref} className={partClass('evoker-slider-control', className)} />; }, 'slider.control'),
  Track: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseSlider.Track.Props, 'slider.track'>(function SliderTrack({ className, ...props }, ref) { return <BaseSlider.Track {...props} ref={ref} className={partClass('evoker-slider-track', className)} />; }, 'slider.track'),
  Indicator: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseSlider.Indicator.Props, 'slider.indicator'>(function SliderIndicator({ className, ...props }, ref) { return <BaseSlider.Indicator {...props} ref={ref} className={partClass('evoker-slider-indicator', className)} />; }, 'slider.indicator'),
  Thumb: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseSlider.Thumb.Props, 'slider.thumb'>(function SliderThumb({ className, ...props }, ref) { return <BaseSlider.Thumb {...props} ref={ref} className={partClass('evoker-slider-thumb', className)} />; }, 'slider.thumb'),
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> , MotionComponentProps<'badge'> { variant?: 'solid' | 'outline' }
export const Badge = /* @__PURE__ */ motionForwardRef<HTMLSpanElement, BadgeProps, 'badge'>(function Badge({ variant = 'solid', className, ...props }, ref) {
  return <span {...props} ref={ref} className={cx('evoker-badge', `evoker-badge--${variant}`, className)} />;
}, 'badge');
export const Separator = /* @__PURE__ */ motionForwardRef<HTMLHRElement, HTMLAttributes<HTMLHRElement>, 'separator'>(function Separator({ className, ...props }, ref) { return <hr {...props} ref={ref} className={cx('evoker-separator', className)} />; }, 'separator');

export const Card = {
  Root: /* @__PURE__ */ motionForwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>, 'card.root'>(function CardRoot({ className, ...props }, ref) { return <div {...props} ref={ref} className={cx('evoker-card', className)} />; }, 'card.root'),
  Header: /* @__PURE__ */ motionForwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>, 'card.header'>(function CardHeader({ className, ...props }, ref) { return <div {...props} ref={ref} className={cx('evoker-card-header', className)} />; }, 'card.header'),
  Title: /* @__PURE__ */ motionForwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>, 'card.title'>(function CardTitle({ className, ...props }, ref) { return <h3 {...props} ref={ref} className={cx('evoker-card-title', className)} />; }, 'card.title'),
  Description: /* @__PURE__ */ motionForwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>, 'card.description'>(function CardDescription({ className, ...props }, ref) { return <p {...props} ref={ref} className={cx('evoker-description', className)} />; }, 'card.description'),
  Content: /* @__PURE__ */ motionForwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>, 'card.content'>(function CardContent({ className, ...props }, ref) { return <div {...props} ref={ref} className={cx('evoker-card-content', className)} />; }, 'card.content'),
  Footer: /* @__PURE__ */ motionForwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>, 'card.footer'>(function CardFooter({ className, ...props }, ref) { return <div {...props} ref={ref} className={cx('evoker-card-footer', className)} />; }, 'card.footer'),
};

export const RadioGroup = {
  Root: /* @__PURE__ */ motionPart(BaseRadioGroup, 'radio-group') as <Value>(props: BaseRadioGroup.Props<Value> & MotionComponentProps<'radio-group'>) => React.JSX.Element,
  Item: /* @__PURE__ */ motionForwardRef<HTMLElement, BaseRadio.Root.Props, 'radio-group.item'>(function RadioItem({ className, ...props }, ref) { return <BaseRadio.Root {...props} ref={ref} className={partClass('evoker-radio', className)} />; }, 'radio-group.item'),
  Indicator: /* @__PURE__ */ motionForwardRef<HTMLSpanElement, BaseRadio.Indicator.Props, 'radio-group.indicator'>(function RadioIndicator({ className, ...props }, ref) { return <BaseRadio.Indicator {...props} ref={ref} className={partClass('evoker-radio-indicator', className)} />; }, 'radio-group.indicator'),
};

export { Combobox } from './Combobox.js';
