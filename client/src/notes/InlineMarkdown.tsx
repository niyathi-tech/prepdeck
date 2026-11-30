import ReactMarkdown from 'react-markdown';

// For one-line text like card questions: keeps `code` and emphasis, drops block elements
export default function InlineMarkdown({ children }: { children: string }) {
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
