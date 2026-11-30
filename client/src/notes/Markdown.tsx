import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';

type Props = { children: string; size?: 'base' | 'lg' };

export default function Markdown({ children, size = 'base' }: Props) {
  return (
    <div
      className={`prose ${size === 'lg' ? 'prose-lg' : 'prose-base'} max-w-none font-serif prose-headings:text-ink prose-p:text-ink prose-a:text-moss prose-code:text-bark prose-code:before:content-none prose-code:after:content-none prose-pre:bg-lichen prose-pre:text-ink`}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
        {children}
      </ReactMarkdown>
    </div>
  );
}

// For one-line text like card questions: keeps `code` and emphasis, drops block elements
export function InlineMarkdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      allowedElements={['p', 'code', 'strong', 'em']}
      unwrapDisallowed
      components={{
        p: ({ children }) => <>{children}</>,
        code: ({ children }) => (
          <code className="rounded bg-lichen px-1.5 font-mono text-[0.85em] text-bark">
            {children}
          </code>
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
