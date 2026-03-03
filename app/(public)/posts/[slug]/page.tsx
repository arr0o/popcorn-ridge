import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PostRenderer } from "@/components/blog/PostRenderer";
import { formatDate } from "@/lib/utils";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    select: { slug: true },
  });
  return posts.map((p: { slug: string }) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findUnique({ where: { slug } });
  if (!post) return {};
  return {
    title: `${post.title} — Popcorn Ridge`,
    description: post.excerpt ?? undefined,
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;

  const post = await prisma.post.findUnique({
    where: { slug },
    include: { author: { select: { name: true, email: true } } },
  });

  if (!post || !post.published) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <article>
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 leading-tight">{post.title}</h1>
          <div className="flex items-center gap-2 mt-3 text-sm text-gray-500">
            <span>{post.author.name ?? post.author.email}</span>
            {post.publishedAt && (
              <>
                <span>·</span>
                <time dateTime={post.publishedAt.toISOString()}>
                  {formatDate(post.publishedAt)}
                </time>
              </>
            )}
          </div>
        </header>

        <PostRenderer content={post.content as object} />
      </article>
    </div>
  );
}
