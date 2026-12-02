import type { CSSProperties } from 'react';
import { PlusIcon } from '../components/icons';
import type { TextSelection } from './useSelectionInside';

const GAP = 10;
const EDGE = 72;

export default function MakeCardButton({
  selection,
  onClick,
}: {
  selection: TextSelection;
  onClick: () => void;
}) {
  const { rect } = selection;
  let style: CSSProperties | undefined;

  if (rect) {
    // Phones show their own copy menu above the selection, so go below it there
    const touch = window.matchMedia('(pointer: coarse)').matches;
    const below = touch || rect.top < 80;
    const centre = rect.left + rect.width / 2;

    style = {
      left: Math.min(Math.max(centre, EDGE), window.innerWidth - EDGE),
      top: below ? rect.bottom + GAP : rect.top - GAP,
      transform: below ? 'translateX(-50%)' : 'translate(-50%, -100%)',
    };
  }

  return (
    <button
      type="button"
      // Keeps the text selected while the button is pressed
      onPointerDown={(e) => e.preventDefault()}
      onClick={onClick}
      style={style}
      className={`fixed z-20 flex items-center gap-1.5 rounded-full bg-moss px-4 py-2 font-medium whitespace-nowrap text-white shadow-lg hover:bg-moss-dark ${
        rect ? '' : 'bottom-24 left-1/2 -translate-x-1/2 md:bottom-8'
      }`}
    >
      <PlusIcon className="h-[18px] w-[18px]" />
      Make card
    </button>
  );
}
