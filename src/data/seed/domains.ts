import type { Domain } from "@/types";

const NOW = "2026-12-01T00:00:00.000Z";

export const seedDomains: Domain[] = [
  {
    id: "dom-engineering",
    slug: "engineering",
    name: "Engineering & Technology",
    tagline:
      "B.Tech, B.E. & Integrated Tech programs across IITs, NITs, IIITs & private universities.",
    description:
      "Engineering remains one of India's most versatile post-Class 12 career paths for PCM students, spanning Computer Science, AI, Electronics, Mechanical, and Civil disciplines.",
    icon: "cpu",
    popularStreams: ["PCM", "PCMB"],
    featured: true,
    displayOrder: 1,
    status: "published",
    isSample: true,
    seo: {
      title: "Engineering Colleges & B.Tech Courses in India",
      description:
        "Explore sample engineering colleges, B.Tech specializations, entrance exams, and fee ranges after Class 12 PCM.",
    },
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "dom-medical",
    slug: "medical",
    name: "Medical & Allied Health",
    tagline:
      "MBBS, BDS, Physiotherapy & clinical healthcare degrees for PCB students.",
    description:
      "For Biology students aiming at clinical practice, dental surgery, rehabilitation, or diagnostics through NEET UG and institutional admissions.",
    icon: "stethoscope",
    popularStreams: ["PCB", "PCMB"],
    featured: true,
    displayOrder: 2,
    status: "published",
    isSample: true,
    seo: {
      title: "Medical & Allied Health Colleges in India",
      description:
        "Browse MBBS, BDS, and BPT programs, NEET UG cutoffs, and approximate tuition fees across India.",
    },
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "dom-management",
    slug: "management",
    name: "Management & BBA / IPM",
    tagline:
      "Undergraduate BBA, BMS & 5-year Integrated MBA pathways open to all Class 12 streams.",
    description:
      "Build foundations in finance, marketing, analytics, and entrepreneurship right after Class 12 through BBA, BMS, and IIM IPM programs.",
    icon: "briefcase",
    popularStreams: ["Commerce", "PCM", "Arts"],
    featured: true,
    displayOrder: 3,
    status: "published",
    isSample: true,
    seo: {
      title: "Top BBA & Integrated Management Colleges in India",
      description:
        "Compare BBA and IPM management programs, entrance tests, fees, and placement trends after Class 12.",
    },
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "dom-law",
    slug: "law",
    name: "Law & Legal Studies",
    tagline:
      "5-year integrated BA LLB and BBA LLB degrees through CLAT & university entrance tests.",
    description:
      "Combine humanities or business foundations with constitutional, corporate, and technology law at National Law Universities and leading private law schools.",
    icon: "scale",
    popularStreams: ["Arts", "Commerce", "PCM"],
    featured: true,
    displayOrder: 4,
    status: "published",
    isSample: true,
    seo: {
      title: "Law Colleges & Integrated LLB Programs in India",
      description:
        "Discover BA LLB and BBA LLB colleges, CLAT overview, fee bands, and career prospects after Class 12.",
    },
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "dom-design",
    slug: "design",
    name: "Design & Architecture",
    tagline:
      "B.Des in UI/UX & Product Design plus 5-year B.Arch programs for creative problem-solvers.",
    description:
      "Studio-led undergraduate degrees blending visual communication, digital product design, industrial design, and sustainable architecture.",
    icon: "palette",
    popularStreams: ["PCM", "Arts", "Commerce"],
    featured: true,
    displayOrder: 5,
    status: "published",
    isSample: true,
    seo: {
      title: "Design & Architecture Colleges in India",
      description:
        "Compare B.Des and B.Arch degrees, UCEED/NATA entrance paths, and studio-based colleges.",
    },
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "dom-commerce",
    slug: "commerce",
    name: "Commerce, Finance & Economics",
    tagline:
      "B.Com (Hons), Economics (Hons), and quantitative finance degrees across central & private universities.",
    description:
      "Strong quantitative and financial foundations preparing students for corporate finance, consulting, CA/CFA tracks, and policy research.",
    icon: "trending",
    popularStreams: ["Commerce", "PCM", "Arts"],
    featured: true,
    displayOrder: 6,
    status: "published",
    isSample: true,
    seo: {
      title: "Commerce & Economics Colleges in India",
      description:
        "Explore B.Com (Hons) and BA Economics (Hons) colleges, CUET UG routes, and career outcomes.",
    },
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "dom-computer-applications",
    slug: "computer-applications",
    name: "Computer Applications & IT",
    tagline:
      "Industry-focused BCA and B.Sc IT degrees for software, cloud, and cybersecurity careers.",
    description:
      "A practical 3-year undergraduate path into software development, full-stack engineering, and data analytics open to non-PCM students at many universities.",
    icon: "cpu",
    popularStreams: ["Commerce", "PCM", "Arts"],
    featured: false,
    displayOrder: 7,
    status: "published",
    isSample: true,
    seo: {
      title: "BCA & Computer Applications Colleges in India",
      description:
        "Compare BCA programs, eligibility across Class 12 streams, fees, and software career tracks.",
    },
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "dom-arts-humanities",
    slug: "arts-humanities",
    name: "Arts, Humanities & Social Sciences",
    tagline:
      "Liberal arts, Psychology, Journalism, and Public Policy undergraduate honors degrees.",
    description:
      "Interdisciplinary undergraduate education fostering critical thinking, research, media communication, and civil services preparation.",
    icon: "book",
    popularStreams: ["Arts", "Commerce", "PCM", "PCB"],
    featured: false,
    displayOrder: 8,
    status: "published",
    isSample: true,
    seo: {
      title: "Liberal Arts & Humanities Colleges in India",
      description:
        "Explore BA Honours programs, CUET admissions, and career paths in psychology, media, and policy.",
    },
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "dom-pharmacy",
    slug: "pharmacy",
    name: "Pharmacy & Life Sciences",
    tagline:
      "4-year B.Pharm & biotechnology programs bridging chemistry, healthcare, and pharma R&D.",
    description:
      "Prepare for roles in pharmaceutical formulation, clinical trials, regulatory affairs, and biotech innovation across India.",
    icon: "stethoscope",
    popularStreams: ["PCB", "PCM", "PCMB"],
    featured: false,
    displayOrder: 9,
    status: "published",
    isSample: true,
    seo: {
      title: "Pharmacy & Life Sciences Colleges in India",
      description:
        "Review B.Pharm colleges, PCI-approved curricula, fees, and pharma career options after Class 12.",
    },
    createdAt: NOW,
    updatedAt: NOW,
  },
];
