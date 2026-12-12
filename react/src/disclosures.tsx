'use client';
import { componentMotion, motionForwardRef, motionPart } from './component-motion.js';
import type { MotionComponentProps } from './component-motion.js';
import { forwardRef } from 'react';
import { partClass } from './style-utils.js';
import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';

export const Accordion = {
  Root: /* @__PURE__ */ motionPart(BaseAccordion.Root, 'accordion') as <Value = any>(props: BaseAccordion.Root.Props<Value> & MotionComponentProps<'accordion'>) => React.JSX.Element,
  Item: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseAccordion.Item.Props, 'accordion.item'>(function AccordionItem({ className, ...props }, ref) { return <BaseAccordion.Item {...props} ref={ref} className={partClass('evoker-accordion-item', className)} />; }, 'accordion.item'),
  Header: /* @__PURE__ */ motionForwardRef<HTMLHeadingElement, BaseAccordion.Header.Props, 'accordion.header'>(function AccordionHeader({ className, ...props }, ref) { return <BaseAccordion.Header {...props} ref={ref} className={partClass('evoker-accordion-header', className)} />; }, 'accordion.header'),
  Trigger: /* @__PURE__ */ motionForwardRef<HTMLElement, BaseAccordion.Trigger.Props, 'accordion.trigger'>(function AccordionTrigger({ className, ...props }, ref) { return <BaseAccordion.Trigger {...props} ref={ref} className={partClass('evoker-accordion-trigger', className)} />; }, 'accordion.trigger'),
  Content: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseAccordion.Panel.Props, 'accordion.content'>(function AccordionContent({ className, ...props }, ref) { return <BaseAccordion.Panel {...props} ref={ref} className={partClass('evoker-accordion-content', className)} />; }, 'accordion.content'),
};

export const Collapsible = {
  Root: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseCollapsible.Root.Props, 'collapsible.root'>(function CollapsibleRoot({ className, ...props }, ref) { return <BaseCollapsible.Root {...props} ref={ref} className={partClass('evoker-collapsible-root', className)} />; }, 'collapsible.root'),
  Trigger: /* @__PURE__ */ motionForwardRef<HTMLButtonElement, BaseCollapsible.Trigger.Props, 'collapsible.trigger'>(function CollapsibleTrigger({ className, ...props }, ref) { return <BaseCollapsible.Trigger {...props} ref={ref} className={partClass('evoker-collapsible-trigger', className)} />; }, 'collapsible.trigger'),
  Content: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseCollapsible.Panel.Props, 'collapsible.content'>(function CollapsibleContent({ className, ...props }, ref) { return <BaseCollapsible.Panel {...props} ref={ref} className={partClass('evoker-collapsible-content', className)} />; }, 'collapsible.content'),
};
