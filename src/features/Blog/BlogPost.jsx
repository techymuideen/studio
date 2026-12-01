import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useApi } from "../../api/useApi";
import Rainbow from "../../ui/Rainbow";
import Svg from "../../ui/Svg";
import { Empty, Loading, OfflineNote } from "../../ui/LoadState";
import { formatDate } from "../../utils/utils";

const markdownComponents = {
  a: ({ href, children }) => {
    const external = /^https?:\/\//.test(href ?? "");
    return external ? (
      <a href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    ) : (
      <Link to={href}>{children}</Link>
    );
  },
};

const BackLink = () => (
  <Link
    to="/blog"
    className="inline-flex items-center gap-1 rounded-full bg-ash px-4 py-2 text-sm font-medium uppercase text-gray-800 shadow-neum transition-all hover:bg-darkash hover:shadow-deneum dark:bg-black dark:text-white dark:shadow-neum-dark dark:hover:bg-neum-bg-dark"
  >
    <Svg name="arrow_left" size={20} /> All posts
  </Link>
);

const BlogPost = () => {
  const { slug } = useParams();
  const { data: post, loading, notFound, offline } = useApi(`/posts/${slug}`);

  return (
    <div className="min-h-page bg-[#F5F5F5] px-4 py-10 md:px-8 dark:bg-black">
      <div className="mx-auto max-w-[760px]">
        <BackLink />

        <div className="mt-6">
          <OfflineNote show={offline} />
          {loading && !post ? (
            <Loading />
          ) : notFound || !post ? (
            <Empty>That post doesn’t exist, or it hasn’t been published yet.</Empty>
          ) : (
            <article
              data-aos="fade-up"
              className="box overflow-hidden rounded-md bg-[#fff] p-0 dark:bg-[#1E1E1E]"
            >
              {post.coverImage ? (
                <img className="max-h-80 w-full object-cover" src={post.coverImage} alt="" />
              ) : (
                <div className="h-2">
                  <Rainbow />
                </div>
              )}
              <div className="px-6 py-8 md:px-12">
                <p className="text-xs font-medium uppercase tracking-wide text-[rgba(0,0,0,.5)] dark:text-[rgba(255,255,255,.5)]">
                  {formatDate(post.publishedAt)} · {post.readingMinutes} min read
                </p>
                <h1 className="mt-2 text-3xl font-light text-light-black md:text-5xl dark:text-[#fff]">
                  {post.title}
                </h1>
                <div className="mt-3 flex flex-wrap gap-3 text-sm font-medium text-pink">
                  {post.tags.map((tag) => (
                    <span key={tag}>#{tag}</span>
                  ))}
                </div>
                <div className="prose-studio mt-8">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                    {post.content}
                  </ReactMarkdown>
                </div>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlogPost;
