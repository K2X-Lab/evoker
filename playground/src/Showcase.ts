import { questPage, dialoguePage } from './BlockPages.js';
import { partyPage } from './CompositionPages.js';
import { schedulePages } from './SchedulePages.js';

/** A curated front page; the full registry remains owned by documentation. */
const featured = (id: string) => schedulePages.find(page => page.id === id)!;
export const showcase = [
  featured('radial-menu'), dialoguePage, partyPage, questPage, featured('calendar'), featured('command-palette'),
];
