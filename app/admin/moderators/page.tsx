import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ModeratorTable } from "@/components/admin/ModeratorTable";

export default async function ModeratorsPage() {
  const session = await auth();
  const moderators = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, email: true, name: true, createdAt: true },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Moderators</h1>
      <ModeratorTable
        moderators={moderators}
        currentUserId={session?.user?.id ?? ""}
      />
    </div>
  );
}
