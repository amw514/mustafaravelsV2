import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/trip-request";

export type PostSummary = {
  slug: string;
  cover: string;
  date: string;
  text: Record<string, { title: string; excerpt: string }>;
};

export function PostCard({ post, locale }: { post: PostSummary; locale: string }) {
  const lang = post.text[locale] ? locale : "en";
  const text = post.text[lang];
  return (
    <Link href={`/blog/${post.slug}`} className="group block">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-sand">
        <Image src={post.cover} alt="" fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
      </div>
      <p className="tabular mt-4 text-xs text-muted">{formatDate(post.date, locale)}</p>
      <div lang={lang} dir={lang === locale ? undefined : "ltr"}>
        <h3 className="font-display mt-1 text-xl font-semibold leading-snug tracking-tight group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">
          {text.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{text.excerpt}</p>
      </div>
    </Link>
  );
}
