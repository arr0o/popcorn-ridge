import { prisma } from "@/lib/prisma";
import { PostList } from "@/components/blog/PostList";
import { Pagination } from "@/components/blog/Pagination";

const PAGE_SIZE = 10;

interface HomePageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        author: { select: { name: true, email: true } },
        media: { select: { url: true, type: true }, take: 1 },
      },
    }),
    prisma.post.count({ where: { published: true } }),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Popcorn Ridge</h1>
        <p className="text-gray-500 mt-1">Documenting a backyard putting green build</p>
      </div>

      <PostList posts={posts} />
      <Pagination page={page} totalPages={totalPages} />
    </div>
  );
}
