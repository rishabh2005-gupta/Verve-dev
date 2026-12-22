import { useEffect } from 'react';
import { X } from 'lucide-react';

// Rounded-top bottom sheet matching the attached Instagram confirmation code options sheet.
export function IgActionSheet({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full sm:max-w-[430px] rounded-t-[26px] sm:rounded-[26px] bg-white dark:bg-[#232226] text-[#171619] dark:text-[#FAF3EC] px-4 pt-3 pb-7 shadow-2xl animate-verve-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-[#CFC2B8] dark:bg-[#6E6B73] mx-auto mb-3" />

        <div className="flex items-center justify-between mb-3 px-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#171619] dark:text-[#FAF3EC] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          {title && <h3 className="text-[15px] font-semibold pr-8">{title}</h3>}
          {!title && <span />}
        </div>

        {children}
      </div>
    </div>
  );
}
