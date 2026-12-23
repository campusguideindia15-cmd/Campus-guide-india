import type { Metadata } from "next";
import { getVerifiedPublishedDatabase } from "@/lib/ai/grounding";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CollegeRecommender } from "@/components/ai/CollegeRecommender";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Smart College Recommender After Class 12",
  description:
    "Match your Class 12 stream, board percentage, budget, and preferred state against verified published Indian colleges.",
  path: "/recommender",
});

export default async function RecommenderPage() {
  const verified = await getVerifiedPublishedDatabase();
  const hasVerifiedData = verified.colleges.length > 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "College Recommender" }]} />
      <CollegeRecommender hasVerifiedData={hasVerifiedData} />
    </div>
  );
}
