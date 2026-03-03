import Link from "next/link";
import Image from "next/image";
import { formatDate, truncate } from "@/lib/utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface PostCardProps {
  post: {
    title: string;
    slug: string;
    excerpt: string | null;
    publishedAt: Date | null;
    author: { name: string | null; email: string };
    media: { url: string; type: string }[];
  };
}

export function PostCard({ post }: PostCardProps) {
  const thumbnail = post.media.find((m) => m.type === "IMAGE");
  const displayDate = post.publishedAt ? formatDate(post.publishedAt) : "";

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      {thumbnail && (
        <div className="relative h-52 w-full">
          <Image
            src={thumbnail.url}
            alt={post.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      )}
      <CardHeader className="pb-2">
        <Link href={`/posts/${post.slug}`}>
          <h2 className="text-lg font-bold hover:text-primary transition-colors leading-snug">
            {post.title}
          </h2>
        </Link>
      </CardHeader>
      <CardContent className="space-y-2 pt-0">
        {post.excerpt && (
          <p className="text-sm text-muted-foreground leading-relaxed">
            {truncate(post.excerpt, 160)}
          </p>
        )}
        <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
          <span>{post.author.name ?? post.author.email}</span>
          {displayDate && (
            <>
              <span>·</span>
              <span>{displayDate}</span>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
