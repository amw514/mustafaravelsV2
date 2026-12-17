import type { ReactNode } from "react";
import { parseDoc, type DocNode, type Mark } from "@/lib/article-doc";
import { RichText } from "./rich-text";

/**
 * Renders an article body. Editor content (TipTap JSON) is turned into React
 * elements from a fixed list of node types — never injected as HTML — so
 * pasted content can't run scripts. Older markdown bodies use RichText.
 */
export function ArticleBody({ body }: { body: string }) {
  const doc = parseDoc(body);
  if (!doc) return <RichText source={body} />;
  return <>{(doc.content ?? []).map((n, i) => block(n, i))}</>;
}

const safeHref = (href: unknown) =>
  typeof href === "string" && /^(https?:\/\/|mailto:|tel:|\/(?!\/))/i.test(href) ? href : undefined;
const safeSrc = (src: unknown) =>
  typeof src === "string" && /^(https?:\/\/|\/(?!\/))/i.test(src) ? src : undefined;

function block(n: DocNode, key: number): ReactNode {
  const kids = () => (n.content ?? []).map((c, i) => inlineOrBlock(c, i));
  switch (n.type) {
    case "paragraph":
      return n.content?.length ? <p key={key}>{kids()}</p> : null;
    case "heading": {
      const level = n.attrs?.level === 3 ? 3 : 2;
      return level === 2 ? (
        <h2 key={key} className="font-display !mt-10 text-2xl font-semibold tracking-tight text-ink">{kids()}</h2>
      ) : (
        <h3 key={key} className="font-display !mt-8 text-xl font-semibold tracking-tight text-ink">{kids()}</h3>
      );
    }
    case "bulletList":
      return <ul key={key} className="ms-5 list-disc space-y-1.5 marker:text-accent">{kids()}</ul>;
    case "orderedList":
      return <ol key={key} className="ms-5 list-decimal space-y-1.5 marker:text-accent">{kids()}</ol>;
    case "listItem":
      return <li key={key} className="[&>p]:inline">{kids()}</li>;
    case "blockquote":
      return (
        <blockquote key={key} className="border-s-4 border-accent/40 ps-5 font-display text-xl leading-snug text-ink">
          {kids()}
        </blockquote>
      );
    case "horizontalRule":
      return <hr key={key} className="!my-10 border-line" />;
    case "image": {
      const src = safeSrc(n.attrs?.src);
      if (!src) return null;
      const caption = typeof n.attrs?.title === "string" ? n.attrs.title : "";
      return (
        <figure key={key} className="!my-10">
          {/* eslint-disable-next-line @next/next/no-img-element -- article images have unknown dimensions */}
          <img src={src} alt={typeof n.attrs?.alt === "string" ? n.attrs.alt : ""} loading="lazy" className="w-full rounded-xl" />
          {caption && <figcaption className="mt-2 text-center text-sm text-muted">{caption}</figcaption>}
        </figure>
      );
    }
    default:
      return n.content ? <div key={key}>{kids()}</div> : null;
  }
}

function inlineOrBlock(n: DocNode, key: number): ReactNode {
  if (n.type === "text") return marked(n.text ?? "", n.marks ?? [], key);
  if (n.type === "hardBreak") return <br key={key} />;
  return block(n, key);
}

function marked(text: string, marks: Mark[], key: number): ReactNode {
  let node: ReactNode = text;
  for (const m of marks) {
    if (m.type === "bold") node = <strong className="font-semibold text-ink">{node}</strong>;
    else if (m.type === "italic") node = <em>{node}</em>;
    else if (m.type === "underline") node = <u>{node}</u>;
    else if (m.type === "link") {
      const href = safeHref(m.attrs?.href);
      if (href)
        node = (
          <a href={href} className="text-accent underline underline-offset-4" {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {node}
          </a>
        );
    }
  }
  return <span key={key}>{node}</span>;
}
