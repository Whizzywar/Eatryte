import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { PortableText } from "@portabletext/react";
import PageHeader from "../components/PageHeader";
import { usePost } from "../lib/useSanity";
import { sized } from "../lib/sanity";
import NotFound from "./NotFound";

// Dates from Sanity ("2025-03-14T...") are shown as "14 March 2025"; other text is shown as it is.
const fmtDate = (d) =>
  /^\d{4}-\d{2}-\d{2}/.test(d || "")
    ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : d;

// How the story text written in Sanity looks on your site
const components = {
  block: {
    normal: ({ children }) => <p>{children}</p>,
    h2: ({ children }) => <h2 className="pt-6 font-display text-3xl font-bold text-ink">{children}</h2>,
    h3: ({ children }) => <h3 className="pt-4 font-display text-2xl font-bold text-ink">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-leaf pl-6 font-display text-2xl italic leading-snug text-ink">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc space-y-2 pl-6 marker:text-leaf">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal space-y-2 pl-6 marker:font-bold marker:text-leaf">{children}</ol>,
  },
  marks: {
    link: ({ value, children }) => {
      const external = /^https?:/.test(value?.href || "");
      return (
        <a
          href={value?.href}
          target={external ? "_blank" : undefined}
          rel={external ? "noreferrer" : undefined}
          className="font-bold text-leaf underline underline-offset-4 transition hover:text-pepper"
        >
          {children}
        </a>
      );
    },
  },
  types: {
    image: ({ value }) =>
      value?.url ? (
        <figure className="py-4">
          <img src={sized(value.url, 1400)} alt={value.alt || ""} loading="lazy" className="w-full rounded-3xl" />
          {value.caption && <figcaption className="mt-3 text-center text-sm text-ink/55">{value.caption}</figcaption>}
        </figure>
      ) : null,
  },
};

export default function BlogPost() {
  const { slug } = useParams();
  const { post, loading, error } = usePost(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  // Page title and description for browser tabs and search results
  useEffect(() => {
    if (!post) return;
    const prevTitle = document.title;
    const meta = document.querySelector('meta[name="description"]');
    const prevDesc = meta?.getAttribute("content");
    document.title = `${post.title} | Eatryte`;
    if (meta && post.excerpt) meta.setAttribute("content", post.excerpt);
    return () => {
      document.title = prevTitle;
      if (meta && prevDesc != null) meta.setAttribute("content", prevDesc);
    };
  }, [post]);

  if (loading) {
    return (
      <>
        <PageHeader title="Loading..." />
        <section className="bg-paper px-5 py-16 md:px-8 md:py-24" aria-busy="true">
          <div className="mx-auto max-w-3xl animate-pulse space-y-4">
            <div className="mb-10 aspect-[16/9] w-full rounded-3xl bg-ink/10" />
            <div className="h-4 w-full rounded bg-ink/10" />
            <div className="h-4 w-full rounded bg-ink/10" />
            <div className="h-4 w-4/5 rounded bg-ink/10" />
          </div>
        </section>
      </>
    );
  }

  if (error || !post) return <NotFound />;

  // Posts from Sanity have rich text. Old posts in data.js have a plain list of paragraphs. Both work.
  const plain = Array.isArray(post.body) && typeof post.body[0] === "string";

  return (
    <>
      <PageHeader title={post.title} subtitle={fmtDate(post.date)} />
      <article className="bg-paper px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-3xl">
          {post.img && (
            <img
              src={sized(post.img, 1600)}
              alt={post.alt || ""}
              className="mb-10 aspect-[16/9] w-full rounded-3xl object-cover"
            />
          )}
          <div className="space-y-5 text-lg leading-relaxed text-ink/80">
            {plain
              ? post.body.map((para, i) => <p key={i}>{para}</p>)
              : post.body && <PortableText value={post.body} components={components} />}
          </div>
          <Link
            to="/blog"
            className="mt-10 inline-block rounded-full border-2 border-leaf px-6 py-2.5 text-sm font-bold text-leaf transition hover:bg-leaf hover:text-white"
          >
            Back to the blog
          </Link>
        </div>
      </article>
    </>
  );
}
