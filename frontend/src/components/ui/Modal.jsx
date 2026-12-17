import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible native <dialog> modal wrapper following Modern Web Guidance.
 * Supports Esc dismissal, outside-click light dismiss, and scroll containment.
 */
const Modal = ({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children, footer }) => {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;

    const handleCancel = (e) => {
      e.preventDefault();
      onClose?.();
    };

    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const handlePointerDown = (e) => {
      pressedOutsideRef.current = isOutside(e);
    };

    const handlePointerUp = (e) => {
      if (pressedOutsideRef.current && isOutside(e)) {
        onClose?.();
      }
      pressedOutsideRef.current = false;
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={`w-full ${maxWidth} rounded-2xl bg-surface text-ink border border-hairline shadow-float-light dark:shadow-none p-0 overflow-hidden`}
    >
      <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-hairline">
        <div className="min-w-0">
          <h2 id={titleId} className="text-[16px] font-medium text-ink leading-snug">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[12px] text-ink-secondary mt-0.5 truncate">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-raised transition-colors shrink-0"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="p-6 max-h-[65dvh] overflow-y-auto">{children}</div>

      {footer && (
        <div className="px-6 py-4 border-t border-hairline bg-canvas flex items-center justify-end gap-3">
          {footer}
        </div>
      )}
    </dialog>
  );
};

export default Modal;
