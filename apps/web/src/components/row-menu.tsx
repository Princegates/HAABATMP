'use client';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';

/** The "more" button at the end of a table row. Its children are the extra actions (use className="item", or "item danger"). */
export function RowMenu({ children, label = 'More actions' }: { children: React.ReactNode; label?: string }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const openedAt = useRef(0);
  function toggle() {
    if (!open && btn.current) { const r = btn.current.getBoundingClientRect(); setPos({ top: r.bottom + 6, right: window.innerWidth - r.right }); }
    openedAt.current = Date.now();
    setOpen((o) => !o);
  }
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (e.type === 'scroll' && Date.now() - openedAt.current < 250) return; const t = e.target as Node; if (box.current?.contains(t) || btn.current?.contains(t)) return; setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    const close = () => setOpen(false);
    document.addEventListener('mousedown', outside);
    document.addEventListener('keydown', key);
    window.addEventListener('scroll', outside, true);
    window.addEventListener('resize', close);
    return () => { document.removeEventListener('mousedown', outside); document.removeEventListener('keydown', key); window.removeEventListener('scroll', outside, true); window.removeEventListener('resize', close); };
  }, [open]);
  // The menu stays mounted (just hidden) so a confirmation opened from an item keeps working after the menu closes.
  return (
    <>
      <button ref={btn} type="button" className="icon-btn row-more" aria-haspopup="menu" aria-expanded={open} aria-label={label} onClick={toggle}><Icon name="more" /></button>
      <div ref={box} className="pop row-menu" role="menu" hidden={!open} style={pos ? { top: pos.top, right: pos.right } : undefined} onClick={() => setOpen(false)}>{children}</div>
    </>
  );
}
