'use client';
import { componentMotion, motionForwardRef, motionPart } from './component-motion.js';
import type { MotionComponentProps } from './component-motion.js';
import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { cx } from './style-utils.js';

export interface AlertProps extends ComponentPropsWithoutRef<'div'> { variant?: 'default' | 'destructive' }
export const Alert = {
  Root: /* @__PURE__ */ motionForwardRef<HTMLDivElement, AlertProps, 'alert.root'>(function AlertRoot({ variant = 'default', className, role = 'status', ...props }, ref) { return <div {...props} ref={ref} role={role} className={cx('evoker-alert', `evoker-alert--${variant}`, className)} />; }, 'alert.root'),
  Title: /* @__PURE__ */ motionForwardRef<HTMLHeadingElement, ComponentPropsWithoutRef<'h3'>, 'alert.title'>(function AlertTitle({ className, ...props }, ref) { return <h3 {...props} ref={ref} className={cx('evoker-alert-title', className)} />; }, 'alert.title'),
  Description: /* @__PURE__ */ motionForwardRef<HTMLParagraphElement, ComponentPropsWithoutRef<'p'>, 'alert.description'>(function AlertDescription({ className, ...props }, ref) { return <p {...props} ref={ref} className={cx('evoker-description', className)} />; }, 'alert.description'),
};

export const Table = {
  Container: /* @__PURE__ */ motionForwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>, 'table.container'>(function TableContainer({ className, ...props }, ref) { return <div {...props} ref={ref} className={cx('evoker-table-container', className)} />; }, 'table.container'),
  Root: /* @__PURE__ */ motionForwardRef<HTMLTableElement, ComponentPropsWithoutRef<'table'>, 'table.root'>(function TableRoot({ className, ...props }, ref) { return <table {...props} ref={ref} className={cx('evoker-table', className)} />; }, 'table.root'),
  Caption: /* @__PURE__ */ motionForwardRef<HTMLTableCaptionElement, ComponentPropsWithoutRef<'caption'>, 'table.caption'>(function TableCaption({ className, ...props }, ref) { return <caption {...props} ref={ref} className={cx('evoker-table-caption', className)} />; }, 'table.caption'),
  Header: /* @__PURE__ */ motionForwardRef<HTMLTableSectionElement, ComponentPropsWithoutRef<'thead'>, 'table.header'>(function TableHeader({ className, ...props }, ref) { return <thead {...props} ref={ref} className={cx('evoker-table-header', className)} />; }, 'table.header'),
  Body: /* @__PURE__ */ motionForwardRef<HTMLTableSectionElement, ComponentPropsWithoutRef<'tbody'>, 'table.body'>(function TableBody({ className, ...props }, ref) { return <tbody {...props} ref={ref} className={cx('evoker-table-body', className)} />; }, 'table.body'),
  Footer: /* @__PURE__ */ motionForwardRef<HTMLTableSectionElement, ComponentPropsWithoutRef<'tfoot'>, 'table.footer'>(function TableFooter({ className, ...props }, ref) { return <tfoot {...props} ref={ref} className={cx('evoker-table-footer', className)} />; }, 'table.footer'),
  Row: /* @__PURE__ */ motionForwardRef<HTMLTableRowElement, ComponentPropsWithoutRef<'tr'>, 'table.row'>(function TableRow({ className, ...props }, ref) { return <tr {...props} ref={ref} className={cx('evoker-table-row', className)} />; }, 'table.row'),
  Head: /* @__PURE__ */ motionForwardRef<HTMLTableCellElement, ComponentPropsWithoutRef<'th'>, 'table.head'>(function TableHead({ className, ...props }, ref) { return <th {...props} ref={ref} className={cx('evoker-table-head', className)} />; }, 'table.head'),
  Cell: /* @__PURE__ */ motionForwardRef<HTMLTableCellElement, ComponentPropsWithoutRef<'td'>, 'table.cell'>(function TableCell({ className, ...props }, ref) { return <td {...props} ref={ref} className={cx('evoker-table-cell', className)} />; }, 'table.cell'),
};

export const Skeleton = /* @__PURE__ */ motionForwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>, 'skeleton'>(function Skeleton({ className, ...props }, ref) { return <div {...props} ref={ref} aria-hidden="true" className={cx('evoker-skeleton', className)} />; }, 'skeleton');

export const Empty = {
  Root: /* @__PURE__ */ motionForwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>, 'empty.root'>(function EmptyRoot({ className, ...props }, ref) { return <div {...props} ref={ref} className={cx('evoker-empty-root', className)} />; }, 'empty.root'),
  Header: /* @__PURE__ */ motionForwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>, 'empty.header'>(function EmptyHeader({ className, ...props }, ref) { return <div {...props} ref={ref} className={cx('evoker-empty-header', className)} />; }, 'empty.header'),
  Media: /* @__PURE__ */ motionForwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>, 'empty.media'>(function EmptyMedia({ className, ...props }, ref) { return <div {...props} ref={ref} className={cx('evoker-empty-media', className)} />; }, 'empty.media'),
  Title: /* @__PURE__ */ motionForwardRef<HTMLHeadingElement, ComponentPropsWithoutRef<'h3'>, 'empty.title'>(function EmptyTitle({ className, ...props }, ref) { return <h3 {...props} ref={ref} className={cx('evoker-empty-title', className)} />; }, 'empty.title'),
  Description: /* @__PURE__ */ motionForwardRef<HTMLParagraphElement, ComponentPropsWithoutRef<'p'>, 'empty.description'>(function EmptyDescription({ className, ...props }, ref) { return <p {...props} ref={ref} className={cx('evoker-empty-description', className)} />; }, 'empty.description'),
  Content: /* @__PURE__ */ motionForwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>, 'empty.content'>(function EmptyContent({ className, ...props }, ref) { return <div {...props} ref={ref} className={cx('evoker-empty-content', className)} />; }, 'empty.content'),
};
