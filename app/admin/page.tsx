import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PostTable } from "@/components/admin/PostTable";
import { Button } from "@/components/ui/button";

export default async function AdminDashboardPage() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: { select: { name: true, email: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Posts</h1>
        <Button asChild>
          <Link href="/admin/posts/new">New Post</Link>
        </Button>
      </div>
      <PostTable posts={posts} />
    </div>
  );
}
