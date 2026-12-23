import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Admin Portal | Campus Guide.india",
    template: "%s | Admin — Campus Guide.india",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
