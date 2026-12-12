'use client';
import { componentMotion, motionForwardRef, motionPart } from './component-motion.js';
import type { MotionComponentProps } from './component-motion.js';
import { forwardRef } from 'react';
import { partClass } from './style-utils.js';
import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { PortalTheme } from './theme.js';

export const Combobox = {
  Root: /* @__PURE__ */ motionPart(BaseCombobox.Root, 'combobox') as <Value, Multiple extends boolean | undefined = false, Item = Value>(props: BaseCombobox.Root.Props<Value, Multiple, Item> & MotionComponentProps<'combobox'>) => React.JSX.Element,
  Value: /* @__PURE__ */ motionPart(BaseCombobox.Value, 'combobox.value'),
  List: /* @__PURE__ */ motionPart(BaseCombobox.List, 'combobox.list'),
  Portal: /* @__PURE__ */ componentMotion(function ComboboxPortal({ children, ...props }: BaseCombobox.Portal.Props) { return <BaseCombobox.Portal {...props}><PortalTheme>{children}</PortalTheme></BaseCombobox.Portal>; }, 'combobox.portal'),
  Input: /* @__PURE__ */ motionForwardRef<HTMLInputElement, BaseCombobox.Input.Props, 'combobox.input'>(function ComboboxInput({ className, ...props }, ref) { return <BaseCombobox.Input {...props} ref={ref} className={partClass('evoker-input evoker-combobox-input', className)} />; }, 'combobox.input'),
  Trigger: /* @__PURE__ */ motionForwardRef<HTMLButtonElement, BaseCombobox.Trigger.Props, 'combobox.trigger'>(function ComboboxTrigger({ className, ...props }, ref) { return <BaseCombobox.Trigger {...props} ref={ref} className={partClass('evoker-combobox-trigger', className)} />; }, 'combobox.trigger'),
  Clear: /* @__PURE__ */ motionForwardRef<HTMLButtonElement, BaseCombobox.Clear.Props, 'combobox.clear'>(function ComboboxClear({ className, ...props }, ref) { return <BaseCombobox.Clear {...props} ref={ref} className={partClass('evoker-combobox-clear', className)} />; }, 'combobox.clear'),
  Positioner: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseCombobox.Positioner.Props, 'combobox.positioner'>(function ComboboxPositioner({ className, ...props }, ref) { return <BaseCombobox.Positioner {...props} ref={ref} className={partClass('evoker-popover-positioner', className)} />; }, 'combobox.positioner'),
  Content: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseCombobox.Popup.Props, 'combobox.content'>(function ComboboxContent({ className, ...props }, ref) { return <BaseCombobox.Popup {...props} ref={ref} className={partClass('evoker-combobox-content', className)} />; }, 'combobox.content'),
  Item: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseCombobox.Item.Props, 'combobox.item'>(function ComboboxItem({ className, ...props }, ref) { return <BaseCombobox.Item {...props} ref={ref} className={partClass('evoker-combobox-item', className)} />; }, 'combobox.item'),
  ItemIndicator: /* @__PURE__ */ motionForwardRef<HTMLSpanElement, BaseCombobox.ItemIndicator.Props, 'combobox.item-indicator'>(function ComboboxItemIndicator({ className, ...props }, ref) { return <BaseCombobox.ItemIndicator {...props} ref={ref} className={partClass('evoker-combobox-indicator', className)} />; }, 'combobox.item-indicator'),
  Empty: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseCombobox.Empty.Props, 'combobox.empty'>(function ComboboxEmpty({ className, ...props }, ref) { return <BaseCombobox.Empty {...props} ref={ref} className={partClass('evoker-combobox-empty', className)} />; }, 'combobox.empty'),
};
