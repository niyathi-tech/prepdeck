import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';

export default function Markdown({ children }: { children: string }) {
  return (
    <div className="prose prose-base max-w-none font-serif prose-headings:text-ink prose-p:text-ink prose-a:text-moss prose-code:text-bark prose-code:before:content-none prose-code:after:content-none prose-pre:bg-lichen prose-pre:text-ink">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
