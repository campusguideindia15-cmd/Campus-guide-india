export const siteConfig = {
  name: "Campus Guide.india",
  shortName: "Campus Guide",
  tagline: "Trusted Class 12 College & Career Guidance Across India",
  description:
    "Explore Indian colleges, courses, entrance exams, fees, cutoffs, and placements after Class 12 — plus personalized 1-on-1 admission counselling.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  
contact: {
  email: "campusguideindia15@gmail.com",
  phoneDisplay: "+91 78001 22304",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917800122304",
  whatsappDefaultMessage:
    "Hi Campus Guide.india team, I completed Class 12 and would like guidance on college admissions.",
  city: "Bengaluru & New Delhi, India",
},

  consent: {
    version: "v1.0-dpdp-2026",
    cookieStorageKey: "cgi_cookie_consent_v1",
  },
  analytics: {
    gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "",
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
  },
  navLinks: [
    { label: "Domains", href: "/domains" },
    { label: "Colleges", href: "/colleges" },
    { label: "Compare", href: "/compare" },
    { label: "Exams", href: "/exams" },
    { label: "Blog", href: "/blog" },
    { label: "About", href: "/about" },
  ],
  footerDomains: [
    { label: "Engineering & Tech", href: "/domains/engineering" },
    { label: "Medical & Allied", href: "/domains/medical" },
    { label: "Management & BBA", href: "/domains/management" },
    { label: "Law & Legal Studies", href: "/domains/law" },
    { label: "Design & Architecture", href: "/domains/design" },
    { label: "Commerce & Economics", href: "/domains/commerce" },
  ],
  footerCompany: [
    { label: "About Us", href: "/about" },
    { label: "Free Counselling", href: "/counselling" },
    { label: "College Recommender", href: "/recommender" },
    { label: "Contact Us", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Use", href: "/terms" },
    { label: "Disclaimer", href: "/disclaimer" },
    { label: "Admin Portal", href: "/admin" },
  ],
} as const;
