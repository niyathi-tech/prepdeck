import { useEffect, useState, type RefObject } from 'react';

export type TextSelection = { text: string; rect: DOMRect | null };

// Tracks text selected inside `ref`. `rect` is null for selections inside a textarea,
// because the browser doesn't tell us where those are on screen.
export function useSelectionInside(ref: RefObject<HTMLElement | null>) {
  const [selection, setSelection] = useState<TextSelection | null>(null);

  useEffect(() => {
    function update() {
      const container = ref.current;
      if (!container) return setSelection(null);

      const active = document.activeElement;
      if (active instanceof HTMLTextAreaElement && container.contains(active)) {
        const text = active.value.slice(active.selectionStart, active.selectionEnd).trim();
        return setSelection(text ? { text, rect: null } : null);
      }

      const domSelection = window.getSelection();
      if (!domSelection || domSelection.isCollapsed || domSelection.rangeCount === 0) {
        return setSelection(null);
      }

      const range = domSelection.getRangeAt(0);
      const text = domSelection.toString().trim();
      if (!text || !container.contains(range.commonAncestorContainer)) return setSelection(null);

      setSelection({ text, rect: range.getBoundingClientRect() });
    }

    document.addEventListener('selectionchange', update);
    window.addEventListener('scroll', update, { capture: true, passive: true });
    window.addEventListener('resize', update);
    return () => {
      document.removeEventListener('selectionchange', update);
      window.removeEventListener('scroll', update, { capture: true });
      window.removeEventListener('resize', update);
    };
  }, [ref]);

  return selection;
}
