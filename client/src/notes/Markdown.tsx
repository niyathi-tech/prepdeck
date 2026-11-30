import { lazy, Suspense } from 'react';

// Markdown + code highlighting only download when a note or card is on screen
const MarkdownContent = lazy(() => import('./MarkdownContent'));

type Props = { children: string; size?: 'base' | 'lg' };

export default function Markdown({ children, size = 'base' }: Props) {
  return (
    <div
      className={`prose ${size === 'lg' ? 'prose-lg' : 'prose-base'} max-w-none font-serif prose-headings:text-ink prose-p:text-ink prose-a:text-moss prose-code:text-bark prose-code:before:content-none prose-code:after:content-none prose-pre:bg-lichen prose-pre:text-ink`}
    >
      <Suspense fallback={<p className="whitespace-pre-wrap">{children}</p>}>
        <MarkdownContent>{children}</MarkdownContent>
      </Suspense>
    </div>
  );
}
