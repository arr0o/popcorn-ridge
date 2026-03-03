import { PostForm } from "@/components/admin/PostForm";

export default function NewPostPage() {
  // postId "new" is a placeholder; actual ID set after first save
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">New Post</h1>
      <PostForm postId="new" />
    </div>
  );
}
