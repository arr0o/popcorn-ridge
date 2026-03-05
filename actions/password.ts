"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const addSchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

export async function updatePassword(data: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ error?: string; success?: boolean } | null> {
  const id = await requireAuth();

  const parsed = addSchema.safeParse({
    currentPassword: data.currentPassword,
    newPassword: data.newPassword,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const existingUser = await prisma.user.findUnique({
    where: { id },
  });
  if (!existingUser) return { error: "Invalid user" };

  const isCurrentPasswordValid = await bcrypt.compare(
    parsed.data.currentPassword,
    existingUser.passwordHash,
  );

  if (isCurrentPasswordValid) {
    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await prisma.user.update({
      where: { id },
      data: {
        passwordHash,
      },
    });

    return { success: true };
  } else {
    return { error: "Invalid current password" };
  }
}
