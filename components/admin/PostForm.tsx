"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { TiptapEditor } from "@/components/admin/TiptapEditor";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { createPost, updatePost } from "@/actions/posts";

interface PostFormProps {
  postId: string; // Required for media uploads (use "new" for new posts until created)
  initialData?: {
    id: string;
    title: string;
    content: object;
    excerpt: string | null;
    published: boolean;
  };
}

export function PostForm({ postId, initialData }: PostFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [content, setContent] = useState<object>(
    initialData?.content ?? { type: "doc", content: [] },
  );
  const [excerpt, setExcerpt] = useState(initialData?.excerpt ?? "");
  const [published, setPublished] = useState(initialData?.published ?? false);
  const [error, setError] = useState<string | null>(null);

  const [actualPostId, setActualPostId] = useState(initialData?.id ?? postId);

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    setError(null);

    startTransition(async () => {
      try {
        if (initialData) {
          await updatePost(initialData.id, {
            title,
            contentJson: JSON.stringify(content),
            excerpt,
            published,
          });
          router.push("/admin");
          router.refresh();
        } else {
          const post = await createPost({ title, contentJson: JSON.stringify(content), excerpt, published });
          setActualPostId(post.id);
          router.push("/admin");
          router.refresh();
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <p className="text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="My first post"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label>Content</Label>
        <TiptapEditor
          content={content}
          onChange={setContent}
          postId={actualPostId}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="excerpt">Excerpt (optional)</Label>
        <Textarea
          id="excerpt"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          rows={3}
          placeholder="Short summary shown on the blog homepage…"
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="published"
          type="checkbox"
          checked={published}
          onChange={(e) => setPublished(e.target.checked)}
          className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
        />
        <Label htmlFor="published">Publish immediately</Label>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : initialData ? "Update post" : "Create post"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin")}
          disabled={isPending}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
