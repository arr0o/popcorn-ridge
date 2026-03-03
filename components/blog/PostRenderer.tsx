import { postContentToHtml } from "@/lib/postHtml";

interface PostRendererProps {
  content: object;
}

export function PostRenderer({ content }: PostRendererProps) {
  const html = postContentToHtml(content);

  return (
    <div
      className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-a:text-green-700 prose-img:rounded-xl"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
