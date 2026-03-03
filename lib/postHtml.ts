type JSONContent = {
  type?: string;
  content?: JSONContent[];
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>;
  attrs?: Record<string, unknown>;
  text?: string;
};

function toYouTubeEmbedUrl(src: string): string | null {
  const match = src.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null;
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function applyMark(
  html: string,
  mark: { type: string; attrs?: Record<string, unknown> }
): string {
  switch (mark.type) {
    case "bold":
      return `<strong>${html}</strong>`;
    case "italic":
      return `<em>${html}</em>`;
    case "strike":
      return `<s>${html}</s>`;
    case "code":
      return `<code>${html}</code>`;
    case "link": {
      const href = esc(String(mark.attrs?.href ?? ""));
      const target = String(mark.attrs?.target ?? "_blank");
      const rel = target === "_blank" ? ' rel="noopener noreferrer"' : "";
      return `<a href="${href}" target="${target}"${rel}>${html}</a>`;
    }
    default:
      return html;
  }
}

function serializeNode(node: JSONContent): string {
  const inner = node.content?.map(serializeNode).join("") ?? "";

  switch (node.type) {
    case "doc":
      return inner;
    case "paragraph":
      return `<p>${inner || "<br>"}</p>`;
    case "heading": {
      const level = Number(node.attrs?.level ?? 1);
      return `<h${level}>${inner}</h${level}>`;
    }
    case "bulletList":
      return `<ul>${inner}</ul>`;
    case "orderedList":
      return `<ol>${inner}</ol>`;
    case "listItem":
      return `<li>${inner}</li>`;
    case "blockquote":
      return `<blockquote>${inner}</blockquote>`;
    case "codeBlock": {
      const lang = node.attrs?.language;
      const langAttr = lang ? ` class="language-${String(lang)}"` : "";
      return `<pre><code${langAttr}>${inner}</code></pre>`;
    }
    case "hardBreak":
      return "<br>";
    case "horizontalRule":
      return "<hr>";
    case "image": {
      const src = esc(String(node.attrs?.src ?? ""));
      const alt = node.attrs?.alt ? ` alt="${esc(String(node.attrs.alt))}"` : "";
      const title = node.attrs?.title
        ? ` title="${esc(String(node.attrs.title))}"`
        : "";
      return `<img src="${src}"${alt}${title}>`;
    }
    case "youtube": {
      const embedUrl = toYouTubeEmbedUrl(String(node.attrs?.src ?? ""));
      if (!embedUrl) return "";
      return `<div class="youtube-embed"><iframe src="${embedUrl}" frameborder="0" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe></div>`;
    }
    case "text": {
      let html = esc(node.text ?? "");
      for (const mark of node.marks ?? []) {
        html = applyMark(html, mark);
      }
      return html;
    }
    default:
      return inner;
  }
}

export function postContentToHtml(content: object): string {
  return serializeNode(content as JSONContent);
}
