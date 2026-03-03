"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateUniqueSlug } from "@/lib/slug";
import { del } from "@vercel/blob";
import { revalidatePath } from "next/cache";

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

export async function createPost(data: {
  title: string;
  contentJson: string;
  excerpt?: string;
  published: boolean;
}) {
  const authorId = await requireAuth();
  const slug = await generateUniqueSlug(data.title);

  // Content is sent as a JSON string from the client so it passes through
  // the RSC boundary as a primitive (avoiding the Turbopack dev-mode proxy
  // that wraps object arguments and drops nested properties like attrs).
  const content = JSON.parse(data.contentJson);

  const post = await prisma.post.create({
    data: {
      title: data.title,
      slug,
      content,
      excerpt: data.excerpt ?? null,
      published: data.published,
      publishedAt: data.published ? new Date() : null,
      authorId,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin");
  return { id: post.id };
}

export async function updatePost(
  id: string,
  data: {
    title: string;
    contentJson: string;
    excerpt?: string;
    published: boolean;
  }
) {
  await requireAuth();

  const existing = await prisma.post.findUniqueOrThrow({ where: { id } });
  const slug = await generateUniqueSlug(data.title, id);

  const wasPublished = existing.published;
  const nowPublished = data.published;

  const content = JSON.parse(data.contentJson);

  const post = await prisma.post.update({
    where: { id },
    data: {
      title: data.title,
      slug,
      content,
      excerpt: data.excerpt ?? null,
      published: nowPublished,
      publishedAt:
        !wasPublished && nowPublished ? new Date() : existing.publishedAt,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath(`/posts/${post.slug}`);
  return post;
}

export async function deletePost(id: string) {
  await requireAuth();

  const media = await prisma.postMedia.findMany({ where: { postId: id } });

  await prisma.post.delete({ where: { id } });

  // Clean up Blob storage
  await Promise.allSettled(media.map((m: { url: string }) => del(m.url)));

  revalidatePath("/");
  revalidatePath("/admin");
}

export async function togglePublish(id: string, published: boolean) {
  await requireAuth();

  const existing = await prisma.post.findUniqueOrThrow({ where: { id } });

  const post = await prisma.post.update({
    where: { id },
    data: {
      published,
      publishedAt:
        !existing.published && published ? new Date() : existing.publishedAt,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath(`/posts/${post.slug}`);
  return post;
}
