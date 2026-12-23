import { revalidatePath, revalidateTag } from "next/cache";

export type ContentCollectionName =
  | "colleges"
  | "courses"
  | "domains"
  | "exams"
  | "blogPosts";

export function revalidateContentCache(
  collection: ContentCollectionName,
  slug?: string
): void {
  revalidateTag(collection, { expire: 0 });
  revalidatePath("/");

  if (collection === "colleges") {
    revalidatePath("/colleges");
    revalidatePath("/compare");
    revalidatePath("/domains");
    if (slug) revalidatePath(`/colleges/${slug}`);
  } else if (collection === "courses") {
    revalidateTag("colleges", { expire: 0 });
    revalidatePath("/colleges");
    revalidatePath("/domains");
    if (slug) revalidatePath(`/courses/${slug}`);
  } else if (collection === "domains") {
    revalidatePath("/domains");
    revalidatePath("/colleges");
    revalidatePath("/exams");
    if (slug) revalidatePath(`/domains/${slug}`);
  } else if (collection === "exams") {
    revalidateTag("colleges", { expire: 0 });
    revalidatePath("/exams");
    revalidatePath("/colleges");
  } else if (collection === "blogPosts") {
    revalidatePath("/blog");
    if (slug) revalidatePath(`/blog/${slug}`);
  }
}
