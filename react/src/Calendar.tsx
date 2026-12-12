import { useLayoutEffect, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent } from 'react';
import { componentMotion } from './component-motion.js';
import type { MotionComponentProps } from './component-motion.js';
import { Button } from './button.js';
import { Motion } from './MotionComponents.js';

export interface CalendarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, MotionComponentProps<'calendar'> {
  /** Controlled Gregorian date in YYYY-MM-DD format. */
  value: string;
  onValueChange: (date: string) => void;
  locale?: string;
  duration?: number;
}

function iso(date: Date) { return date.toISOString().slice(0, 10); }

function page(date: Date, months: number) {
  const next = new Date(date);
  next.setUTCMonth(next.getUTCMonth() + months + 1, 0);
  next.setUTCDate(Math.min(date.getUTCDate(), next.getUTCDate()));
  return next;
}

export const Calendar = /* @__PURE__ */ componentMotion(function Calendar({
  value, onValueChange, locale = 'en', duration = 200, className = '', ...props
}: CalendarProps) {
  const selected = new Date(value + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(+selected) || iso(selected) !== value || !selected.getUTCFullYear()) {
    throw new Error('Calendar requires a valid YYYY-MM-DD date from year 0001 through 9999');
  }
  const [view, setView] = useState({ value, cursor: value, direction: 0 });
  if (view.value !== value) setView({ value, cursor: value, direction: Math.sign(value.localeCompare(view.cursor)) });
  const grid = useRef<HTMLDivElement>(null);
  const focusDay = useRef(false);
  useLayoutEffect(() => {
    if (focusDay.current) grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
    focusDay.current = false;
  }, [view.cursor]);
  const date = new Date(view.cursor + 'T00:00:00Z');
  const first = new Date(date);
  first.setUTCDate(1);
  const count = (+page(first, 1) - +first) / 86400000;
  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, calendar: 'gregory', timeZone: 'UTC' });
  const title = format({ month: 'long', year: 'numeric' }).format(first);
  const full = format({ dateStyle: 'full' });
  const weekday = format({ weekday: 'short' });
  function move(next: Date, focus: boolean) {
    if (next.getUTCFullYear() < 1 || next.getUTCFullYear() > 9999 || +next === +date) return;
    focusDay.current = focus;
    setView({ value, cursor: iso(next), direction: Math.sign(+next - +date) });
  }
  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.metaKey || event.ctrlKey || event.defaultPrevented) return;
    const steps: Record<string, number> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7,
      Home: -date.getUTCDay(), End: 6 - date.getUTCDay(),
    };
    const step = steps[event.key];
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      move(page(date, (event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1)), true);
    } else if (step !== undefined) {
      move(new Date(+date + step * 86400000), true);
    } else return;
    event.preventDefault();
  }
  return <div {...props} className={`evoker-calendar ${className}`}>
    <header>
      <Button size="icon" aria-label="Previous month" disabled={view.cursor.startsWith('0001-01')} onClick={() => move(page(date, -1), false)}>‹</Button>
      <strong aria-live="polite">{title}</strong>
      <Button size="icon" aria-label="Next month" disabled={view.cursor.startsWith('9999-12')} onClick={() => move(page(date, 1), false)}>›</Button>
    </header>
    <div className="evoker-week" aria-hidden="true">{Array.from({ length: 7 }, (_, i) =>
      <span key={i}>{weekday.format(Date.UTC(2023, 0, 1 + i))}</span>)}</div>
    <div ref={grid} role="group" aria-label={title}>
      <Motion key={view.cursor.slice(0, 7)} className="evoker-week" duration={duration}
        initial={view.direction ? { translateX: view.direction * 12, opacity: .4 } : false} animate={{}}>
        {Array.from({ length: count }, (_, i) => {
          const day = new Date(+first + i * 86400000);
          const key = iso(day);
          return <button type="button" key={key} aria-label={full.format(day)} aria-pressed={key === value}
            style={i === 0 ? { gridColumnStart: first.getUTCDay() + 1 } : undefined}
            tabIndex={key === view.cursor ? 0 : -1} onKeyDown={navigate}
            onClick={() => { move(day, false); onValueChange(key); }}>{i + 1}</button>;
        })}
      </Motion>
    </div>
  </div>;
}, 'calendar');
