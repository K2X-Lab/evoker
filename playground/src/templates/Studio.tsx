import { useState } from 'react';
import type { ReactNode } from 'react';
import { Button, RippleBackground, Theme } from '@k2x/evoker';
import './studio.css';

export function Studio({ title, children }: { title: string; children: ReactNode }) {
  const [light, setLight] = useState(false);
  const [still, setStill] = useState(false);
  return <Theme className={light ? 'studio' : 'studio evoker-custom'} appearance={light ? 'light' : 'dark'} reducedMotion={still || 'system'}>
    <main className="studio-page">
      <header className="studio-bar">
        <strong>FM / 84.6</strong>
        <Button variant="outline" size="sm" aria-pressed={light} onClick={() => setLight(!light)}>Light theme</Button>
        <Button variant="outline" size="sm" aria-pressed={still} onClick={() => setStill(!still)}>Reduce motion</Button>
      </header>
      <div className="studio-banner"><RippleBackground /><h1>{title}</h1></div>
      {children}
      <footer>Studio demo · Changes last until you leave this page.</footer>
    </main>
  </Theme>;
}
