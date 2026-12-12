'use client';
import { componentMotion, motionForwardRef, motionPart } from './component-motion.js';
import type { MotionComponentProps } from './component-motion.js';
import { forwardRef } from 'react';
import { partClass } from './style-utils.js';
import { Toast as BaseToast } from '@base-ui/react/toast';
import { PortalTheme } from './theme.js';

export const Toast = {
  Provider: /* @__PURE__ */ motionPart(BaseToast.Provider, 'toast.provider'),
  useToastManager: BaseToast.useToastManager,
  createToastManager: BaseToast.createToastManager,
  Portal: /* @__PURE__ */ componentMotion(function ToastPortal({ children, ...props }: BaseToast.Portal.Props) { return <BaseToast.Portal {...props}><PortalTheme>{children}</PortalTheme></BaseToast.Portal>; }, 'toast.portal'),
  Viewport: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseToast.Viewport.Props, 'toast.viewport'>(function ToastViewport({ className, ...props }, ref) { return <BaseToast.Viewport {...props} ref={ref} className={partClass('evoker-toast-viewport', className)} />; }, 'toast.viewport'),
  Root: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseToast.Root.Props, 'toast.root'>(function ToastRoot({ className, ...props }, ref) { return <BaseToast.Root {...props} ref={ref} className={partClass('evoker-toast-root', className)} />; }, 'toast.root'),
  Content: /* @__PURE__ */ motionForwardRef<HTMLDivElement, BaseToast.Content.Props, 'toast.content'>(function ToastContent({ className, ...props }, ref) { return <BaseToast.Content {...props} ref={ref} className={partClass('evoker-toast-content', className)} />; }, 'toast.content'),
  Title: /* @__PURE__ */ motionForwardRef<HTMLHeadingElement, BaseToast.Title.Props, 'toast.title'>(function ToastTitle({ className, ...props }, ref) { return <BaseToast.Title {...props} ref={ref} className={partClass('evoker-toast-title', className)} />; }, 'toast.title'),
  Description: /* @__PURE__ */ motionForwardRef<HTMLParagraphElement, BaseToast.Description.Props, 'toast.description'>(function ToastDescription({ className, ...props }, ref) { return <BaseToast.Description {...props} ref={ref} className={partClass('evoker-toast-description', className)} />; }, 'toast.description'),
  Action: /* @__PURE__ */ motionForwardRef<HTMLButtonElement, BaseToast.Action.Props, 'toast.action'>(function ToastAction({ className, ...props }, ref) { return <BaseToast.Action {...props} ref={ref} className={partClass('evoker-toast-action', className)} />; }, 'toast.action'),
  Close: /* @__PURE__ */ motionForwardRef<HTMLButtonElement, BaseToast.Close.Props, 'toast.close'>(function ToastClose({ className, ...props }, ref) { return <BaseToast.Close {...props} ref={ref} className={partClass('evoker-toast-close', className)} />; }, 'toast.close'),
};
