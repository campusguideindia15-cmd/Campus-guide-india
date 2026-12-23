import type { BlogPost } from "@/types";

const NOW = "2026-12-05T00:00:00.000Z";

export const seedBlogPosts: BlogPost[] = [
  {
    id: "blog-shortlist-after-12th",
    slug: "how-to-shortlist-colleges-after-class-12",
    title: "How to Shortlist Colleges After Class 12 Without Falling for Marketing Hype",
    excerpt:
      "A practical 5-step checklist covering accreditation, 3-year placement medians, total cost of attendance, and realistic cutoff tiers.",
    content: `Choosing a college right after Class 12 board exams can feel overwhelming—especially when every brochure promises 100% placement. Here is a grounded framework we use with families at Campus Guide.india.

1. Check Statutory Approvals First: Verify UGC/AICTE/BCI/NMC/PCI status and NAAC grade before paying any application fee.

2. Look Beyond Highest Package Headlines: One international offer skews the highest package. Always check the 3-year average or median package and placement percentage.

3. Build a 3-Tier Shortlist (Dream, Target, Safe): Apply to 2–3 aspirational campuses, 3–4 realistic match campuses based on your mock/exam percentile, and 2 confirmed backup options.

4. Calculate Total 4-Year Outflow: Add hostel, mess, exam fees, and city living expenses to annual tuition so there are zero financial surprises in Year 2.

5. Book an Unbiased Counselling Call: Before locking seats or paying refundable deposits, walk through your shortlist with an advisor who compares both government and private alternatives side-by-side.`,
    coverImageUrl: "/images/campus-placeholder.svg",
    category: "Admission Strategy",
    tags: ["Class 12", "Shortlisting", "Parents Guide"],
    domainIds: ["dom-engineering", "dom-management"],
    authorName: "Campus Guide Editorial Team",
    readTimeMinutes: 5,
    status: "published",
    isSample: true,
    publishedAt: NOW,
    updatedAt: NOW,
    seo: {
      title: "How to Shortlist Colleges After Class 12 in India",
      description:
        "Learn how Class 12 students can evaluate NAAC grades, placement medians, and total college fees.",
    },
    createdAt: NOW,
  },
  {
    id: "blog-govt-vs-private-roi",
    slug: "government-vs-private-colleges-roi-india",
    title: "Government vs Private Colleges in India: Fees, Curriculum & Real ROI",
    excerpt:
      "When does a top private university outperform a lower-tier state college, and when is a government seat unbeatable?",
    content: `One of the most frequent dilemmas Class 12 students bring to our counselling desk is choosing between a tier-2/3 government college and a well-funded private university.

Government Colleges Shine When: You secure admission to IITs, NITs, IIITs, AIIMS, NLUs, or top state universities (like DU North Campus or Jadavpur). Subsidized fees keep ROI exceptionally strong.

Private Universities Make Sense When: Your entrance rank misses top government branches, and you want updated industry labs, flexible electives, stronger corporate placement cells, or modern campus infrastructure—provided the annual fee fits your family budget without excessive debt.

Rule of Thumb: Compare total 3–4 year cost against realistic starting median salaries, and avoid borrowing more than 1.5x your expected first-year CTC.`,
    coverImageUrl: "/images/campus-placeholder.svg",
    category: "ROI & Fees",
    tags: ["ROI", "Government Colleges", "Private Universities"],
    domainIds: ["dom-engineering", "dom-commerce"],
    authorName: "Campus Guide Editorial Team",
    readTimeMinutes: 4,
    status: "published",
    isSample: true,
    publishedAt: NOW,
    updatedAt: NOW,
    seo: {
      title: "Government vs Private Colleges in India: Fees & ROI Comparison",
      description:
        "Compare government and private universities in India across fees, labs, and starting salaries.",
    },
    createdAt: NOW,
  },
  {
    id: "blog-cuet-ug-guide",
    slug: "cuet-ug-vs-direct-admissions-commerce-arts",
    title: "CUET UG vs Direct Merit Admissions: Guide for Commerce & Arts Students",
    excerpt:
      "How Class 12 Commerce and Humanities students can plan subject mapping in CUET while keeping strong private backups.",
    content: `CUET UG transformed undergraduate admissions for B.Com (Hons), BA Economics (Hons), BBA, and Liberal Arts across India's central universities.

Key Action Steps:
- Map CUET domain subjects strictly to the subjects you studied in Class 12, as top universities enforce subject-match rules.
- Don't wait until July results to explore backup universities—several leading private and autonomous colleges run separate aptitude tests or board-merit rounds in April–May.
- Keep your Class 12 pre-board and final revision balanced with NCERT-based MCQ practice for CUET.`,
    coverImageUrl: "/images/campus-placeholder.svg",
    category: "Exam Prep",
    tags: ["CUET UG", "Commerce", "Arts"],
    domainIds: ["dom-commerce", "dom-arts-humanities"],
    authorName: "Campus Guide Editorial Team",
    readTimeMinutes: 4,
    status: "published",
    isSample: true,
    publishedAt: NOW,
    updatedAt: NOW,
    seo: {
      title: "CUET UG vs Direct Admissions for Commerce & Arts",
      description:
        "Actionable CUET UG planning guide for Class 12 Commerce and Humanities students.",
    },
    createdAt: NOW,
  },
  {
    id: "blog-understanding-cutoffs",
    slug: "understanding-jee-neet-clat-cutoffs",
    title: "Understanding Entrance Exam Cutoffs: Qualifying Marks vs Admission Ranks",
    excerpt:
      "Why clearing the qualifying cutoff doesn't guarantee a seat—and how opening/closing ranks actually work across counselling rounds.",
    content: `Every May and June, thousands of students confuse the 'qualifying percentile' with the 'admission cutoff'.

Qualifying Cutoff: The minimum score needed to participate in counselling (for example, qualifying NEET UG or becoming eligible for JEE Advanced).

Admission Closing Rank: The actual rank of the last student admitted to a specific college, branch, and category in JoSAA, CSAB, MCC, or state counselling.

Pro Tip: Always look at Round 3 / Spot Round closing ranks alongside Round 1, and explore parallel branches (like Electronics, Data Science, or AI specializations) that offer similar placement outcomes.`,
    coverImageUrl: "/images/campus-placeholder.svg",
    category: "Exam Prep",
    tags: ["Cutoffs", "JEE Main", "NEET UG", "CLAT"],
    domainIds: ["dom-engineering", "dom-medical", "dom-law"],
    authorName: "Campus Guide Editorial Team",
    readTimeMinutes: 5,
    status: "published",
    isSample: true,
    publishedAt: NOW,
    updatedAt: NOW,
    seo: {
      title: "Qualifying Cutoff vs Admission Closing Rank Explained",
      description:
        "Learn how opening and closing ranks work across JoSAA, MCC, and CLAT counselling rounds.",
    },
    createdAt: NOW,
  },
];
