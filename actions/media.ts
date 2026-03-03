"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function uploadMedia(
  postId: string,
  formData: FormData
): Promise<{ url: string }> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const file = formData.get("file") as File;
  if (!file) throw new Error("No file provided");

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filename = `${Date.now()}-${safeName}`;

  let url: string;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    // Production: use Vercel Blob
    const { put } = await import("@vercel/blob");
    const blob = await put(`posts/${postId}/${filename}`, file, {
      access: "public",
    });
    url = blob.url;
  } else {
    // Local dev: save to public/uploads/
    const { writeFile, mkdir } = await import("fs/promises");
    const { join } = await import("path");

    const relDir = `uploads/posts/${postId}`;
    const absDir = join(process.cwd(), "public", relDir);
    await mkdir(absDir, { recursive: true });
    const bytes = await file.arrayBuffer();
    await writeFile(join(absDir, filename), Buffer.from(bytes));
    url = `/${relDir}/${filename}`;
  }

  if (postId !== "new") {
    await prisma.postMedia.create({
      data: { postId, url, type: "IMAGE" },
    });
  }

  return { url };
}
