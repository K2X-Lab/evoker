'use client';
import { createContext, useContext, useEffect, useState } from 'react';

export const MotionPreference = createContext<boolean | 'system'>('system');
export function useReducedMotion(): boolean {
  const preference = useContext(MotionPreference);
  const [system, setSystem] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setSystem(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return preference === 'system' ? system : preference;
}

