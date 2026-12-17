// Article bodies are stored as TipTap JSON (a string starting with
// {"type":"doc"). Older posts were light markdown; mdToDoc converts them so
// the editor can open them, and the renderer still accepts both.

export type Mark = { type: "bold" | "italic" | "underline" | "link"; attrs?: { href?: string } };
export type DocNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: DocNode[];
  text?: string;
  marks?: Mark[];
};

export const isDocJson = (body: string) => body.trimStart().startsWith('{"type":"doc"');

export function parseDoc(body: string): DocNode | null {
  if (!isDocJson(body)) return null;
  try {
    const doc = JSON.parse(body) as DocNode;
    return doc.type === "doc" ? doc : null;
  } catch {
    return null;
  }
}

/** Plain text of a document, for word counts and search snippets. */
export function docText(node: DocNode): string {
  if (node.text) return node.text;
  return (node.content ?? []).map(docText).join(node.type === "doc" ? "\n" : " ");
}

function inline(text: string): DocNode[] {
  const out: DocNode[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ type: "text", text: text.slice(last, m.index) });
    if (m[1]) out.push({ type: "text", text: m[1], marks: [{ type: "bold" }] });
    else if (m[2]) out.push({ type: "text", text: m[2], marks: [{ type: "italic" }] });
    else out.push({ type: "text", text: m[3], marks: [{ type: "link", attrs: { href: m[4] } }] });
    last = re.lastIndex;
  }
  if (last < text.length) out.push({ type: "text", text: text.slice(last) });
  return out.filter((n) => n.text);
}

export function mdToDoc(md: string): DocNode {
  const content: DocNode[] = [];
  for (const block of md.replace(/\r\n/g, "\n").split(/\n{2,}/)) {
    const lines = block.split("\n").filter((l) => l.trim());
    if (!lines.length) continue;
    let rest = lines;
    const h = /^(#{2,3}) (.*)$/.exec(lines[0]);
    if (h) {
      content.push({ type: "heading", attrs: { level: h[1].length }, content: inline(h[2]) });
      rest = lines.slice(1);
      if (!rest.length) continue;
    }
    const img = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(rest[0]);
    if (rest.length === 1 && img) {
      content.push({ type: "image", attrs: { src: img[2], alt: img[1], title: img[1] } });
    } else if (rest.every((l) => /^[-*] /.test(l))) {
      content.push({
        type: "bulletList",
        content: rest.map((l) => ({ type: "listItem", content: [{ type: "paragraph", content: inline(l.slice(2)) }] })),
      });
    } else if (rest.every((l) => /^\d+\. /.test(l))) {
      content.push({
        type: "orderedList",
        content: rest.map((l) => ({
          type: "listItem",
          content: [{ type: "paragraph", content: inline(l.replace(/^\d+\. /, "")) }],
        })),
      });
    } else {
      content.push({ type: "paragraph", content: inline(rest.join(" ")) });
    }
  }
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}
