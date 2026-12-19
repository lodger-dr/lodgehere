import React from "react";
import { ArrowUpRight } from "lucide-react";
import { BlogContentBlock } from "../../types/blog";

interface BlogContentRendererProps {
  blocks: BlogContentBlock[];
  onNavigate?: (path: string) => void;
}

const INLINE_LINK_REGEX = /\[([^\]]+)\]\(([^)]+)\)/g;

function renderInlineText(
  text: string,
  onNavigate?: (path: string) => void
): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  INLINE_LINK_REGEX.lastIndex = 0;
  while ((match = INLINE_LINK_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const label = match[1];
    const href = match[2];
    const isInternal = href.startsWith("/");

    parts.push(
      <a
        key={`${href}-${match.index}`}
        href={href}
        target={isInternal ? undefined : "_blank"}
        rel={isInternal ? undefined : "noopener noreferrer"}
        onClick={(e) => {
          if (!isInternal || !onNavigate) return;
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          onNavigate(href);
          if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }}
        className="font-semibold text-brand-orange-text underline decoration-brand-orange/40 underline-offset-2 hover:decoration-brand-orange transition-colors"
      >
        {label}
      </a>
    );

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex === 0) return text;
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export const BlogContentRenderer: React.FC<BlogContentRendererProps> = ({
  blocks,
  onNavigate
}) => {
  return (
    <div className="space-y-5 text-base sm:text-[17px] text-gray-700 leading-[1.75]">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "h2":
            return (
              <h2
                key={`${block.id}-${index}`}
                id={block.id}
                className="scroll-mt-24 pt-6 pb-1 font-display font-extrabold text-xl sm:text-2xl text-brand-charcoal tracking-tight leading-snug"
              >
                {block.text}
              </h2>
            );

          case "h3":
            return (
              <h3
                key={`${block.id}-${index}`}
                id={block.id}
                className="scroll-mt-24 pt-4 font-display font-bold text-lg sm:text-xl text-brand-charcoal leading-snug"
              >
                {block.text}
              </h3>
            );

          case "paragraph":
            return <p key={index}>{renderInlineText(block.text, onNavigate)}</p>;

          case "list":
            if (block.ordered) {
              return (
                <ol key={index} className="list-decimal pl-6 space-y-2 text-gray-700">
                  {block.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="pl-1">
                      {renderInlineText(item, onNavigate)}
                    </li>
                  ))}
                </ol>
              );
            }
            return (
              <ul key={index} className="list-disc pl-6 space-y-2 text-gray-700">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="pl-1">
                    {renderInlineText(item, onNavigate)}
                  </li>
                ))}
              </ul>
            );

          case "callout": {
            const calloutHref = block.linkHref;
            const isInternalCallout = Boolean(calloutHref?.startsWith("/"));
            return (
              <aside
                key={index}
                className="my-6 p-5 sm:p-6 rounded-xl bg-gray-50 border border-gray-200 border-l-4 border-l-brand-orange space-y-3"
              >
                <p className="text-sm sm:text-base text-brand-charcoal leading-relaxed font-medium">
                  {renderInlineText(block.text, onNavigate)}
                </p>
                {block.linkText && calloutHref && (
                  <a
                    href={calloutHref}
                    target={isInternalCallout ? undefined : "_blank"}
                    rel={isInternalCallout ? undefined : "noopener noreferrer"}
                    onClick={(e) => {
                      if (!isInternalCallout || !onNavigate) return;
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      onNavigate(calloutHref);
                      if (typeof window !== "undefined") {
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-orange-text hover:underline underline-offset-2"
                  >
                    <span>{block.linkText}</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
              </aside>
            );
          }
        }
      })}
    </div>
  );
};
