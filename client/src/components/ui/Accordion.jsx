import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function Accordion({ header, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-2 px-4 py-3 text-left transition hover:bg-ink-50/70" aria-expanded={open}>
        {header}
        <ChevronDown size={16} className={`shrink-0 text-ink-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open ? <div className="border-t border-ink-100 bg-ink-50/40 px-4 py-3">{children}</div> : null}
    </div>
  );
}
