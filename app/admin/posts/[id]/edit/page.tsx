import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PostForm } from "@/components/admin/PostForm";

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { id } = await params;

  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) notFound();

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Post</h1>
      <PostForm
        postId={post.id}
        initialData={{
          id: post.id,
          title: post.title,
          content: post.content as object,
          excerpt: post.excerpt,
          published: post.published,
        }}
      />
    </div>
  );
}
