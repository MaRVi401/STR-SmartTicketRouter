import { useEffect } from 'react';
import { IconX } from '@tabler/icons-react';

export default function Modal({ isOpen, onClose, title, subtitle, icon: Icon, iconClass = 'text-indigo-400', maxWidth = 'max-w-xl', actions, children }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div role="dialog" aria-modal="true" aria-label={title} className={`flex max-h-[92vh] w-full ${maxWidth} flex-col rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl`}>
        <header className="flex items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            {Icon && <Icon size={22} stroke={1.75} className={`shrink-0 ${iconClass}`} />}
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-white">{title}</h2>
              {subtitle && <p className="truncate text-[11px] text-slate-400">{subtitle}</p>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {actions}
            <button onClick={onClose} aria-label="Tutup" title="Tutup (Esc)" className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white">
              <IconX size={18} stroke={1.75} />
            </button>
          </div>
        </header>
        <div className="space-y-4 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}