import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogPostById, blogPosts } from "@/data/blogPosts";
import BlogPostDetailClient from "./BlogPostDetailClient";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return blogPosts.map((post) => ({
    id: post.id.toString(),
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const post = getBlogPostById(resolvedParams.id);

  if (!post) {
    return {
      title: "Article Not Found | Srinivasa Computers",
    };
  }

  return {
    title: `${post.title} | Srinivasa Computers Blog`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [{ url: post.image }],
      type: "article",
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const resolvedParams = await params;
  const post = getBlogPostById(resolvedParams.id);

  if (!post) {
    notFound();
  }

  return (
    <main className="bg-[#0A0A0A] min-h-screen text-white relative">
      <BlogPostDetailClient post={post} />
    </main>
  );
}
