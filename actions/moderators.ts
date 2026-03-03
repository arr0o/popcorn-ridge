"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const addSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

export async function addModerator(
  _prevState: { error?: string; success?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; success?: boolean } | null> {
  await requireAuth();

  const parsed = addSchema.safeParse({
    email: formData.get("email"),
    name: formData.get("name") || undefined,
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  if (existing) return { error: "A user with this email already exists." };

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await prisma.user.create({
    data: {
      email: parsed.data.email,
      name: parsed.data.name ?? null,
      passwordHash,
      role: "MODERATOR",
    },
  });

  revalidatePath("/admin/moderators");
  return { success: true };
}

export async function removeModerator(id: string) {
  const currentUserId = await requireAuth();

  if (id === currentUserId) {
    throw new Error("You cannot remove yourself.");
  }

  await prisma.user.delete({ where: { id } });
  revalidatePath("/admin/moderators");
}
