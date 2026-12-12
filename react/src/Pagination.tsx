'use client';
import { componentMotion, motionForwardRef, motionPart } from './component-motion.js';
import type { MotionComponentProps } from './component-motion.js';
import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { cx } from './style-utils.js';

export interface PaginationLinkProps extends ComponentPropsWithoutRef<'a'> , MotionComponentProps<'pagination.link'> { active?: boolean; disabled?: boolean }
const PaginationLink = /* @__PURE__ */ motionForwardRef<HTMLAnchorElement, PaginationLinkProps, 'pagination.link'>(function PaginationLink({ active = false, disabled = false, className, href, tabIndex, onClick, ...props }, ref) {
  return <a {...props} ref={ref} href={disabled ? undefined : href} tabIndex={disabled ? -1 : tabIndex} aria-current={active ? 'page' : undefined} aria-disabled={disabled || undefined} className={cx('evoker-pagination-link', className)} onClick={event => { if (disabled) { event.preventDefault(); return; } onClick?.(event); }} />;
}, 'pagination.link');
export const Pagination = {
  Root: /* @__PURE__ */ motionForwardRef<HTMLElement, ComponentPropsWithoutRef<'nav'>, 'pagination.root'>(function PaginationRoot({ className, 'aria-label': label = 'Pagination', ...props }, ref) { return <nav {...props} ref={ref} aria-label={label} className={cx('evoker-pagination', className)} />; }, 'pagination.root'),
  Content: /* @__PURE__ */ motionForwardRef<HTMLUListElement, ComponentPropsWithoutRef<'ul'>, 'pagination.content'>(function PaginationContent({ className, ...props }, ref) { return <ul {...props} ref={ref} className={cx('evoker-pagination-content', className)} />; }, 'pagination.content'),
  Item: /* @__PURE__ */ motionForwardRef<HTMLLIElement, ComponentPropsWithoutRef<'li'>, 'pagination.item'>(function PaginationItem({ className, ...props }, ref) { return <li {...props} ref={ref} className={cx('evoker-pagination-item', className)} />; }, 'pagination.item'),
  Link: PaginationLink,
  Previous: /* @__PURE__ */ motionForwardRef<HTMLAnchorElement, PaginationLinkProps, 'pagination.previous'>(function PaginationPrevious({ children = 'Previous', 'aria-label': label = 'Previous page', ...props }, ref) { return <PaginationLink {...props} ref={ref} aria-label={label}>{children}</PaginationLink>; }, 'pagination.previous'),
  Next: /* @__PURE__ */ motionForwardRef<HTMLAnchorElement, PaginationLinkProps, 'pagination.next'>(function PaginationNext({ children = 'Next', 'aria-label': label = 'Next page', ...props }, ref) { return <PaginationLink {...props} ref={ref} aria-label={label}>{children}</PaginationLink>; }, 'pagination.next'),
  Ellipsis: /* @__PURE__ */ motionForwardRef<HTMLSpanElement, ComponentPropsWithoutRef<'span'>, 'pagination.ellipsis'>(function PaginationEllipsis({ className, children = '…', ...props }, ref) { return <span {...props} ref={ref} aria-hidden="true" className={cx('evoker-pagination-ellipsis', className)}>{children}</span>; }, 'pagination.ellipsis'),
};
