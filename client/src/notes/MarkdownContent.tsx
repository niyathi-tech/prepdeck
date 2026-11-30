import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import css from 'highlight.js/lib/languages/css';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Only the languages these notes use; the full set is over a megabyte
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);

const components: Components = {
  code({ className, children }) {
    const language = /language-(\w+)/.exec(className ?? '')?.[1];
    if (!language || !hljs.getLanguage(language))
      return <code className={className}>{children}</code>;

    // hljs escapes the source, so the HTML it returns is safe to insert
    const { value } = hljs.highlight(String(children).replace(/\n$/, ''), { language });
    return (
      <code className={`hljs language-${language}`} dangerouslySetInnerHTML={{ __html: value }} />
    );
  },
};

export default function MarkdownContent({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  );
}
