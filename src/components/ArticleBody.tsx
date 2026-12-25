import type { ReactNode } from "react";
import type { TextBlock } from "@/lib/articles";

function safeHref(value?: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ["https:", "http:", "mailto:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function renderText(block: TextBlock): ReactNode {
  return (block.children || []).map((span, index) => {
    let child: ReactNode = span.text || "";
    for (const mark of span.marks || []) {
      if (mark === "strong") child = <strong>{child}</strong>;
      else if (mark === "em") child = <em>{child}</em>;
      else {
        const annotation = block.markDefs?.find((def) => def._key === mark && def._type === "link");
        const href = safeHref(annotation?.href);
        if (href) child = <a href={href} className="underline underline-offset-2">{child}</a>;
      }
    }
    return <span key={span._key || index}>{child}</span>;
  });
}

export function ArticleBody({ blocks }: { blocks: TextBlock[] }) {
  const elements: ReactNode[] = [];
  let i = 0;
  while (i < blocks.length) {
    const block = blocks[i];
    const key = block._key || i;
    if (block._type !== "block") { i++; continue; }
    if (block.listItem === "bullet" || block.listItem === "number") {
      const type = block.listItem;
      const items = [];
      while (i < blocks.length && blocks[i]._type === "block" && blocks[i].listItem === type) {
        const item = blocks[i];
        items.push(<li key={item._key || i}>{renderText(item)}</li>);
        i++;
      }
      elements.push(type === "number"
        ? <ol key={key} className="list-decimal space-y-2 pl-5">{items}</ol>
        : <ul key={key} className="list-disc space-y-2 pl-5">{items}</ul>);
      continue;
    }
    const content = renderText(block);
    if (block.style === "h2") elements.push(<h2 key={key} className="text-lg font-semibold text-ink">{content}</h2>);
    else if (block.style === "h3") elements.push(<h3 key={key} className="text-base font-semibold text-ink">{content}</h3>);
    else if (block.style === "blockquote") elements.push(<blockquote key={key} className="border-l-2 border-accent pl-4 italic">{content}</blockquote>);
    else elements.push(<p key={key} className="whitespace-pre-line">{content}</p>);
    i++;
  }
  return <div className="space-y-4 text-base leading-relaxed text-ink/80">{elements}</div>;
}
