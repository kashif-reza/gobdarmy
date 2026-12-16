import React, { useEffect, useRef } from 'react';

/**
 * Shared modal shell (Phase 5): Escape, backdrop click, role=dialog,
 * initial focus, focus trap, focus return and main-scroller lock.
 * Visual styling stays with each modal's existing classes.
 */
export const ModalShell: React.FC<{
  onClose: () => void;
  label: string;
  className?: string;
  align?: 'center' | 'start' | 'end';
  children: React.ReactNode;
}> = ({ onClose, label, className = '', align = 'center', children }) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const main = document.getElementById('app-main');
    const prevOverflow = main?.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    if (main) main.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    const panel = panelRef.current;
    const focusables = () =>
      panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>(
              'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            )
          ).filter((el) => !el.hasAttribute('disabled'))
        : [];
    // Prefer an autofocus/input, else first control, else the panel itself.
    const initial = panel?.querySelector<HTMLElement>('[data-autofocus], input, [data-modal-close]') ?? focusables()[0] ?? panel;
    initial?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'Tab') {
        const items = focusables();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      if (main) main.style.overflow = prevOverflow ?? '';
      document.body.style.overflow = prevBodyOverflow;
      previouslyFocused?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 flex ${align === 'start' ? 'items-start pt-3 sm:pt-16' : align === 'end' ? 'items-end sm:items-center p-0 sm:p-4' : 'items-center'} justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm animate-fadeIn overscroll-contain`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={className}
      >
        {children}
      </div>
    </div>
  );
};
