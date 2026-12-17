import { Fragment, type ReactNode } from "react";

/**
 * Renders the light markdown used in blog posts as React elements:
 *   ## Heading · ### Subheading · - list item · 1. numbered item
 *   **bold** · *italic* · [link](https://…) · blank line = new paragraph
 * Text is never injected as HTML, so posts can't run scripts.
 */
export function RichText({ source }: { source: string }) {
  const blocks = source.replace(/\r\n/g, "\n").split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split("\n").filter((l) => l.trim());
        if (!lines.length) return null;
        const first = lines[0];
        if (first.startsWith("### "))
          return <h3 key={i} className="font-display mt-8 text-xl font-semibold tracking-tight text-ink">{inline(first.slice(4))}</h3>;
        if (first.startsWith("## "))
          return (
            <Fragment key={i}>
              <h2 className="font-display mt-10 text-2xl font-semibold tracking-tight text-ink">{inline(first.slice(3))}</h2>
              {lines.length > 1 && <RichText source={lines.slice(1).join("\n")} />}
            </Fragment>
          );
        if (lines.every((l) => /^[-*] /.test(l)))
          return (
            <ul key={i} className="ms-5 list-disc space-y-1.5 marker:text-accent">
              {lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}
            </ul>
          );
        if (lines.every((l) => /^\d+\. /.test(l)))
          return (
            <ol key={i} className="ms-5 list-decimal space-y-1.5 marker:text-accent">
              {lines.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\. /, ""))}</li>)}
            </ol>
          );
        return <p key={i}>{inline(lines.join(" "))}</p>;
      })}
    </>
  );
}

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={m.index} className="font-semibold text-ink">{m[1]}</strong>);
    else if (m[2]) out.push(<em key={m.index}>{m[2]}</em>);
    else
      out.push(
        <a key={m.index} href={m[4]} className="text-accent underline underline-offset-4" {...(m[4].startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {m[3]}
        </a>,
      );
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
