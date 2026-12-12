import { useRef, useState } from 'react';
import { AnimatedCounter, Button, InspectorList, QuestBrief } from '@k2x/evoker';
import { Studio } from './Studio.js';

const rundown = [
  { id: 'opening', label: 'Opening track', minutes: 4, owner: 'Nia', tasks: ['Cue the station ID', 'Check the mix'] },
  { id: 'guest', label: 'Guest interview', minutes: 18, owner: 'Ren', tasks: ['Test the guest mic', 'Confirm recording consent', 'Load the intro'] },
  { id: 'session', label: 'Live session', minutes: 12, owner: 'Sol', tasks: ['Tune the guitar', 'Set monitor levels'] },
  { id: 'signoff', label: 'Closing credits', minutes: 2, owner: 'Nia', tasks: ['Verify artist names', 'Cue the outro'] },
].map(segment => ({ ...segment, tasks: segment.tasks.map((label, index) => ({
  id: segment.id + '-' + index, label, completed: segment.id === 'opening',
})) }));

export default function Dashboard() {
  const [segments, setSegments] = useState(rundown);
  const [selected, setSelected] = useState('guest');
  const order = useRef<HTMLDivElement>(null);
  const ready = segments.filter(item => item.tasks.every(task => task.completed));
  const unfinished = segments.find(item => !ready.includes(item));
  const minutes = segments.reduce((sum, item) => sum + item.minutes, 0);

  return <Studio title="Run of show">
    <section className="studio-metrics" aria-label="Broadcast totals">
      <AnimatedCounter format={{ maximumFractionDigits: 0 }} label="Minutes on air" value={minutes} />
      <AnimatedCounter format={{ maximumFractionDigits: 0 }} label="Segments ready" value={ready.length} />
      <AnimatedCounter format={{ maximumFractionDigits: 0 }} label="Minutes ready" value={ready.reduce((sum, item) => sum + item.minutes, 0)} />
    </section>
    <div className="studio-line"><h2>Running order</h2>
      <Button variant="outline" size="sm" disabled={!unfinished}
        onClick={() => {
          if (!unfinished) return;
          setSelected(unfinished.id);
          order.current?.querySelectorAll<HTMLButtonElement>('[role="option"]')[segments.indexOf(unfinished)]?.focus();
        }}>First unfinished</Button>
    </div>
    <p>Use ↑ and ↓ to browse. Press Enter to work on a segment.</p>
    <div ref={order}><InspectorList label="Running order" value={selected}
      items={segments.map(item => ({ id: item.id, label: item.label, description: item.owner + ' / ' + item.minutes + ' min', meta: ready.includes(item) ? 'Ready' : 'In prep' }))}
      onValueChange={setSelected} onActivate={() => requestAnimationFrame(() => order.current?.querySelector('input')?.focus())}
      detail={item => {
        const segment = segments.find(entry => entry.id === item.id)!;
        return <QuestBrief title={segment.label} status={item.meta} requirements={segment.tasks}
          onRequirementChange={(id, completed) => setSegments(current => current.map(entry => entry.id !== segment.id ? entry : {
            ...entry, tasks: entry.tasks.map(task => task.id === id ? { ...task, completed } : task),
          }))} />;
      }} /></div>
    <p role="status">{ready.length === segments.length ? 'All segments ready. Start the broadcast.' : (segments.length - ready.length) + ' segments left to prepare.'}</p>
  </Studio>;
}
