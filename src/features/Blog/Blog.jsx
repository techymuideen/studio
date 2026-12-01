import { useState } from "react";
import { Link } from "react-router-dom";
import { useApi, useDebounced } from "../../api/useApi";
import Chip from "../../ui/Chip";
import PageShell from "../../ui/PageShell";
import PhoneIllustration from "../../ui/PhoneIllustration";
import Rainbow from "../../ui/Rainbow";
import Svg from "../../ui/Svg";
import { Empty, Loading, OfflineNote } from "../../ui/LoadState";
import { formatDate } from "../../utils/utils";

const PostCard = ({ post }) => (
  <Link
    data-aos="fade-up"
    to={`/blog/${post.slug}`}
    className="box group flex flex-col overflow-hidden rounded-md bg-[#fff] p-0 transition-all duration-200 hover:-translate-y-1 dark:bg-[#1E1E1E]"
  >
    {post.coverImage ? (
      <img className="h-44 w-full object-cover" src={post.coverImage} alt="" />
    ) : (
      <div className="h-2">
        <Rainbow />
      </div>
    )}
    <div className="flex flex-1 flex-col p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-[rgba(0,0,0,.5)] dark:text-[rgba(255,255,255,.5)]">
        {formatDate(post.publishedAt)} · {post.readingMinutes} min read
      </p>
      <h3 className="mt-2 text-2xl font-normal text-light-black group-hover:text-pink dark:text-[#fff]">
        {post.title}
      </h3>
      <p className="mt-2 text-sm text-[rgba(0,0,0,.6)] dark:text-[rgba(255,255,255,.7)]">
        {post.excerpt}
      </p>
      <div className="mt-auto flex flex-wrap gap-3 pt-4 text-xs font-medium text-pink">
        {post.tags.map((tag) => (
          <span key={tag}>#{tag}</span>
        ))}
      </div>
    </div>
  </Link>
);

const Blog = () => {
  const [tag, setTag] = useState("");
  const [search, setSearch] = useState("");
  const q = useDebounced(search.trim());

  const params = new URLSearchParams();
  if (tag) params.set("tag", tag);
  if (q) params.set("q", q);
  const query = params.toString();

  const posts = useApi(`/posts${query ? `?${query}` : ""}`);
  const tags = useApi("/posts/tags");

  return (
    <PageShell
      title="Blog"
      intro="Notes on what I'm building, what broke along the way, and what I learned fixing it."
      gradient="from-[#FFB300] to-pink"
      art={<PhoneIllustration className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" />}
      artBleed
    >
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center">
          <label className="relative flex-1 md:max-w-sm">
            <span className="sr-only">Search posts</span>
            <Svg
              name="search"
              size={20}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9e9e9e]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search posts"
              className="w-full rounded-full border-0 bg-[#fff] py-2 pl-10 pr-4 shadow-box focus:ring-2 focus:ring-pink dark:bg-[#1E1E1E] dark:text-white"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <Chip active={!tag} onClick={() => setTag("")}>
              All
            </Chip>
            {(tags.data ?? []).map((name) => (
              <Chip key={name} active={tag === name} onClick={() => setTag(name)}>
                #{name}
              </Chip>
            ))}
          </div>
        </div>

        <OfflineNote show={posts.offline} />

        {posts.loading && !posts.data ? (
          <Loading />
        ) : posts.data?.length ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {posts.data.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        ) : (
          <Empty>
            {q || tag ? "No posts match that yet." : "No posts yet. Check back soon."}
          </Empty>
        )}
      </div>
    </PageShell>
  );
};

export default Blog;
