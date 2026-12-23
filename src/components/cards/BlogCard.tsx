import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import type { BlogPost } from "@/types";
import { formatDisplayDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-brand-blue-50">
        <Image
          src={post.coverImageUrl || "/images/campus-placeholder.svg"}
          alt={post.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <Badge variant="blue" className="bg-white/95">
            {post.category}
          </Badge>
          {post.isSample ? <Badge variant="sample">Sample Data</Badge> : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>{formatDisplayDate(post.publishedAt ?? post.updatedAt)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {post.readTimeMinutes} min read
          </span>
        </div>

        <h3 className="mt-2 font-heading text-lg font-bold leading-snug text-slate-900 group-hover:text-brand-blue-800">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>

        <p className="mt-2 line-clamp-3 text-sm text-slate-600">
          {post.excerpt}
        </p>

        <div className="mt-auto pt-4">
          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue-800 hover:text-brand-orange-700"
          >
            Read Guide
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
