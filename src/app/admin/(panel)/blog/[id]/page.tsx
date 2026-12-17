import { notFound } from "next/navigation";
import type { Id } from "../../../../../../convex/_generated/dataModel";
import { api, fetchQuery } from "@/lib/convex-server";
import { deletePost, requireAdmin } from "../../../actions";
import { PostEditor } from "./post-editor";

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const secret = await requireAdmin();
  const { id } = await params;
  const post = id === "new" ? null : await fetchQuery(api.admin.getPost, { secret, id: id as Id<"posts"> }).catch(() => null);
  if (id !== "new" && !post) notFound();
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">{post ? post.text.en?.title : "New post"}</h1>
      {post?.published && (
        <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-muted underline underline-offset-4 hover:text-ink">
          View on site
        </a>
      )}
      <PostEditor post={post} />
      {post && (
        <form action={deletePost} className="mt-10 border-t border-line pt-6">
          <input type="hidden" name="id" value={post._id} />
          <button className="text-sm text-red-700 underline underline-offset-4">Delete this post</button>
        </form>
      )}
    </>
  );
}
