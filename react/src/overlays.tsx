'use client';
import { componentMotion, motionForwardRef, motionPart } from './component-motion.js';
import type { MotionComponentProps } from './component-motion.js';
import { createContext, forwardRef, useContext, useId, useLayoutEffect, useMemo, useState } from 'react';
import type { HTMLAttributes } from 'react';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import { Select as BaseSelect } from '@base-ui/react/select';
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import { Popover as BasePopover } from '@base-ui/react/popover';
import { Menu as BaseMenu } from '@base-ui/react/menu';
import { PortalTheme } from './theme.js';
import { cx, partClass } from './style-utils.js';

export const DialogParts = {
  Root: /* @__PURE__ */ motionPart(BaseDialog.Root, 'dialog'),
  Trigger: /* @__PURE__ */ motionPart(BaseDialog.Trigger, 'dialog.trigger'),
  Close: /* @__PURE__ */ motionPart(BaseDialog.Close, 'dialog.close'),
  Portal: /* @__PURE__ */ componentMotion(function DialogPortal({ children, ...props }: BaseDialog.Portal.Props) { return <BaseDialog.Portal {...props}><PortalTheme>{children}</PortalTheme></BaseDialog.Portal>; }, 'dialog.portal'),
  Backdrop: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseDialog.Backdrop.Props, 'dialog.backdrop'>(function DialogBackdrop({ className, ...props }, ref) { return <BaseDialog.Backdrop {...props} ref={ref} className={partClass('evoker-modal-backdrop', className)} />; }, 'dialog.backdrop'),
  Content: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseDialog.Popup.Props, 'dialog.content'>(function DialogContent({ className, ...props }, ref) { return <BaseDialog.Popup {...props} ref={ref} className={partClass('evoker-modal', className)} />; }, 'dialog.content'),
  Title: /* @__PURE__ */ motionForwardRef<HTMLHeadingElement, BaseDialog.Title.Props, 'dialog.title'>(function DialogTitle({ className, ...props }, ref) { return <BaseDialog.Title {...props} ref={ref} className={partClass('evoker-modal-title', className)} />; }, 'dialog.title'),
  Description: /* @__PURE__ */ motionForwardRef<HTMLParagraphElement, BaseDialog.Description.Props, 'dialog.description'>(function DialogDescription({ className, ...props }, ref) { return <BaseDialog.Description {...props} ref={ref} className={partClass('evoker-description', className)} />; }, 'dialog.description'),
  Footer: /* @__PURE__ */ motionForwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>, 'dialog.footer'>(function DialogFooter({ className, ...props }, ref) { return <div {...props} ref={ref} className={cx('evoker-modal-footer', className)} />; }, 'dialog.footer'),
};

export const TabsParts = {
  Root: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseTabs.Root.Props, 'tabs.root'>(function TabsRoot({ className, ...props }, ref) { return <BaseTabs.Root {...props} ref={ref} className={partClass('evoker-tabs-root', className)} />; }, 'tabs.root'),
  List: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseTabs.List.Props, 'tabs.list'>(function TabsList({ className, ...props }, ref) { return <BaseTabs.List {...props} ref={ref} className={partClass('evoker-tabs-list', className)} />; }, 'tabs.list'),
  Trigger: /* @__PURE__ */ motionForwardRef<HTMLElement, BaseTabs.Tab.Props, 'tabs.trigger'>(function TabsTrigger({ className, ...props }, ref) { return <BaseTabs.Tab {...props} ref={ref} className={partClass('evoker-tabs-trigger', className)} />; }, 'tabs.trigger'),
  Content: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseTabs.Panel.Props, 'tabs.content'>(function TabsContent({ className, ...props }, ref) { return <BaseTabs.Panel {...props} ref={ref} className={partClass('evoker-tabs-content', className)} />; }, 'tabs.content'),
  Indicator: /* @__PURE__ */ motionForwardRef<HTMLSpanElement, BaseTabs.Indicator.Props, 'tabs.indicator'>(function TabsIndicator({ className, ...props }, ref) { return <BaseTabs.Indicator {...props} ref={ref} className={partClass('evoker-tabs-indicator', className)} />; }, 'tabs.indicator'),
};

export const Select = {
  Root: /* @__PURE__ */ motionPart(BaseSelect.Root, 'select') as <Value, Multiple extends boolean | undefined = false>(props: BaseSelect.Root.Props<Value, Multiple> & MotionComponentProps<'select'>) => React.JSX.Element,
  Value: /* @__PURE__ */ motionPart(BaseSelect.Value, 'select.value'),
  Icon: /* @__PURE__ */ motionPart(BaseSelect.Icon, 'select.icon'),
  Trigger: /* @__PURE__ */ motionForwardRef<HTMLButtonElement, BaseSelect.Trigger.Props, 'select.trigger'>(function SelectTrigger({ className, ...props }, ref) { return <BaseSelect.Trigger {...props} ref={ref} className={partClass('evoker-select-trigger', className)} />; }, 'select.trigger'),
  Portal: /* @__PURE__ */ componentMotion(function SelectPortal({ children, ...props }: BaseSelect.Portal.Props) { return <BaseSelect.Portal {...props}><PortalTheme>{children}</PortalTheme></BaseSelect.Portal>; }, 'select.portal'),
  Positioner: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseSelect.Positioner.Props, 'select.positioner'>(function SelectPositioner({ className, alignItemWithTrigger = false, sideOffset = 6, ...props }, ref) { return <BaseSelect.Positioner {...props} ref={ref} sideOffset={sideOffset} alignItemWithTrigger={alignItemWithTrigger} className={partClass('evoker-popover-positioner', className)} />; }, 'select.positioner'),
  Content: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseSelect.Popup.Props, 'select.content'>(function SelectContent({ className, ...props }, ref) { return <BaseSelect.Popup {...props} ref={ref} className={partClass('evoker-select-content', className)} />; }, 'select.content'),
  List: /* @__PURE__ */ motionPart(BaseSelect.List, 'select.list'),
  Item: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseSelect.Item.Props, 'select.item'>(function SelectItem({ className, ...props }, ref) { return <BaseSelect.Item {...props} ref={ref} className={partClass('evoker-select-item', className)} />; }, 'select.item'),
  ItemText: /* @__PURE__ */ motionPart(BaseSelect.ItemText, 'select.item-text'),
  ItemIndicator: /* @__PURE__ */ motionPart(BaseSelect.ItemIndicator, 'select.item-indicator'),
  Group: /* @__PURE__ */ motionPart(BaseSelect.Group, 'select.group'),
  GroupLabel: /* @__PURE__ */ motionPart(BaseSelect.GroupLabel, 'select.group-label'),
};

const TooltipDescription = createContext<{
  defaultId: string;
  content: { id: string; present: boolean };
  setContent: React.Dispatch<React.SetStateAction<{ id: string; present: boolean }>>;
} | null>(null);
function TooltipRoot<Payload>(props: BaseTooltip.Root.Props<Payload>) {
  const defaultId = useId();
  const [content, setContent] = useState({ id: defaultId, present: false });
  const value = useMemo(() => ({ defaultId, content, setContent }), [defaultId, content]);
  return <TooltipDescription.Provider value={value}><BaseTooltip.Root {...props} /></TooltipDescription.Provider>;
}
const TooltipTrigger = /* @__PURE__ */ motionForwardRef<HTMLButtonElement, BaseTooltip.Trigger.Props, 'tooltip.trigger'>(function TooltipTrigger({ 'aria-describedby': describedBy, ...props }, ref) {
  const context = useContext(TooltipDescription);
  return <BaseTooltip.Trigger {...props} ref={ref} aria-describedby={[describedBy, context?.content.present ? context.content.id : ''].filter(Boolean).join(' ') || undefined} />;
}, 'tooltip.trigger');
const TooltipContent = /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseTooltip.Popup.Props, 'tooltip.content'>(function TooltipContent({ className, id: suppliedId, role = 'tooltip', ...props }, ref) {
  const context = useContext(TooltipDescription);
  const generated = useId();
  const id = suppliedId ?? context?.defaultId ?? generated;
  const register = context?.setContent;
  useLayoutEffect(() => {
    register?.({ id, present: true });
    return () => register?.(value => value.id === id ? { ...value, present: false } : value);
  }, [id, register]);
  return <BaseTooltip.Popup {...props} id={id} role={role} ref={ref} className={partClass('evoker-tooltip', className)} />;
}, 'tooltip.content');
export const Tooltip = {
  Provider: /* @__PURE__ */ motionPart(BaseTooltip.Provider, 'tooltip.provider'),
  Root: /* @__PURE__ */ motionPart(TooltipRoot, 'tooltip') as <Payload>(props: BaseTooltip.Root.Props<Payload> & MotionComponentProps<'tooltip'>) => React.JSX.Element,
  Trigger: TooltipTrigger,
  Portal: /* @__PURE__ */ componentMotion(function TooltipPortal({ children, ...props }: BaseTooltip.Portal.Props) { return <BaseTooltip.Portal {...props}><PortalTheme>{children}</PortalTheme></BaseTooltip.Portal>; }, 'tooltip.portal'),
  Positioner: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseTooltip.Positioner.Props, 'tooltip.positioner'>(function TooltipPositioner({ className, sideOffset = 8, ...props }, ref) { return <BaseTooltip.Positioner {...props} ref={ref} sideOffset={sideOffset} className={partClass('evoker-popover-positioner', className)} />; }, 'tooltip.positioner'),
  Content: TooltipContent,
};

export const DropdownMenu = {
  Root: /* @__PURE__ */ motionPart(BaseMenu.Root, 'dropdown-menu'),
  Trigger: /* @__PURE__ */ motionPart(BaseMenu.Trigger, 'dropdown-menu.trigger'),
  Portal: /* @__PURE__ */ componentMotion(function MenuPortal({ children, ...props }: BaseMenu.Portal.Props) { return <BaseMenu.Portal {...props}><PortalTheme>{children}</PortalTheme></BaseMenu.Portal>; }, 'dropdown-menu.portal'),
  Positioner: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseMenu.Positioner.Props, 'dropdown-menu.positioner'>(function MenuPositioner({ className, sideOffset = 6, ...props }, ref) { return <BaseMenu.Positioner {...props} ref={ref} sideOffset={sideOffset} className={partClass('evoker-popover-positioner', className)} />; }, 'dropdown-menu.positioner'),
  Content: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseMenu.Popup.Props, 'dropdown-menu.content'>(function MenuContent({ className, ...props }, ref) { return <BaseMenu.Popup {...props} ref={ref} className={partClass('evoker-menu-content', className)} />; }, 'dropdown-menu.content'),
  Item: /* @__PURE__ */ motionForwardRef<HTMLElement, BaseMenu.Item.Props, 'dropdown-menu.item'>(function MenuItem({ className, ...props }, ref) { return <BaseMenu.Item {...props} ref={ref} className={partClass('evoker-menu-action', className)} />; }, 'dropdown-menu.item'),
  Group: /* @__PURE__ */ motionPart(BaseMenu.Group, 'dropdown-menu.group'),
  GroupLabel: /* @__PURE__ */ motionPart(BaseMenu.GroupLabel, 'dropdown-menu.group-label'),
  Separator: /* @__PURE__ */ motionPart(BaseMenu.Separator, 'dropdown-menu.separator'),
};

export const Popover = {
  Root: /* @__PURE__ */ motionPart(BasePopover.Root, 'popover'),
  Trigger: /* @__PURE__ */ motionPart(BasePopover.Trigger, 'popover.trigger'),
  Close: /* @__PURE__ */ motionPart(BasePopover.Close, 'popover.close'),
  Portal: /* @__PURE__ */ componentMotion(function PopoverPortal({ children, ...props }: BasePopover.Portal.Props) { return <BasePopover.Portal {...props}><PortalTheme>{children}</PortalTheme></BasePopover.Portal>; }, 'popover.portal'),
  Positioner: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BasePopover.Positioner.Props, 'popover.positioner'>(function PopoverPositioner({ className, ...props }, ref) { return <BasePopover.Positioner {...props} ref={ref} className={partClass('evoker-popover-positioner', className)} />; }, 'popover.positioner'),
  Content: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BasePopover.Popup.Props, 'popover.content'>(function PopoverContent({ className, ...props }, ref) { return <BasePopover.Popup {...props} ref={ref} className={partClass('evoker-popover-content', className)} />; }, 'popover.content'),
  Title: /* @__PURE__ */ motionForwardRef<HTMLHeadingElement, BasePopover.Title.Props, 'popover.title'>(function PopoverTitle({ className, ...props }, ref) { return <BasePopover.Title {...props} ref={ref} className={partClass('evoker-popover-title', className)} />; }, 'popover.title'),
  Description: /* @__PURE__ */ motionForwardRef<HTMLParagraphElement, BasePopover.Description.Props, 'popover.description'>(function PopoverDescription({ className, ...props }, ref) { return <BasePopover.Description {...props} ref={ref} className={partClass('evoker-description', className)} />; }, 'popover.description'),
  Arrow: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BasePopover.Arrow.Props, 'popover.arrow'>(function PopoverArrow({ className, ...props }, ref) { return <BasePopover.Arrow {...props} ref={ref} className={partClass('evoker-popover-arrow', className)} />; }, 'popover.arrow'),
};

export interface SheetContentProps extends BaseDialog.Popup.Props , MotionComponentProps<'sheet.content'> { side?: 'top' | 'right' | 'bottom' | 'left' }
export const Sheet = {
  ...DialogParts,
  Content: /* @__PURE__ */ motionForwardRef<HTMLDivElement, SheetContentProps, 'sheet.content'>(function SheetContent({ side = 'right', className, ...props }, ref) { return <BaseDialog.Popup {...props} ref={ref} data-side={side} className={partClass('evoker-sheet', className)} />; }, 'sheet.content'),
  Header: /* @__PURE__ */ motionForwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>, 'sheet.header'>(function SheetHeader({ className, ...props }, ref) { return <div {...props} ref={ref} className={cx('evoker-sheet-header', className)} />; }, 'sheet.header'),
  Close: /* @__PURE__ */ motionForwardRef<HTMLButtonElement, BaseDialog.Close.Props, 'sheet.close'>(function SheetClose({ className, ...props }, ref) { return <BaseDialog.Close {...props} ref={ref} className={partClass('evoker-sheet-close', className)} />; }, 'sheet.close'),
};
