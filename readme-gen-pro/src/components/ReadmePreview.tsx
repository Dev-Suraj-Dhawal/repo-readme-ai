import ReactMarkdown from "react-markdown";
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import mermaid from "mermaid";
import { useEffect } from "react";

export function ReadmePreview({ markdown, theme }: { markdown: string; theme: string }) {
  useEffect(() => {
    mermaid.initialize({ startOnLoad: false, theme: 'dark' });
    setTimeout(() => {
      mermaid.init();
    }, 100);
  }, [markdown]);

  return (
    <div className={`readme-theme-${theme}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          code({ className, children }) {
            if (className === "language-mermaid") {
              return <div className="mermaid">{children}</div>;
            }
            return <code>{children}</code>;
          }
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
