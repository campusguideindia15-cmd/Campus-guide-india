"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  Building2,
  ClipboardList,
  FileSpreadsheet,
  GraduationCap,
  History,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Newspaper,
  Users,
  X,
} from "lucide-react";
import type { AdminRole } from "@/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

interface AdminShellProps {
  session: {
    uid: string;
    email: string;
    displayName: string;
    role: AdminRole;
  };
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: AdminRole[];
}

const navItems: NavItem[] = [
  {
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
    roles: ["super_admin", "editor", "counsellor"],
  },
  {
    label: "Leads CRM",
    href: "/admin/leads",
    icon: Users,
    roles: ["super_admin", "counsellor"],
  },
  {
    label: "Colleges",
    href: "/admin/colleges",
    icon: Building2,
    roles: ["super_admin", "editor"],
  },
  {
    label: "Courses",
    href: "/admin/courses",
    icon: BookOpen,
    roles: ["super_admin", "editor"],
  },
  {
    label: "Domains",
    href: "/admin/domains",
    icon: Layers,
    roles: ["super_admin", "editor"],
  },
  {
    label: "Exams",
    href: "/admin/exams",
    icon: ClipboardList,
    roles: ["super_admin", "editor"],
  },
  {
    label: "Blog Posts",
    href: "/admin/blog",
    icon: Newspaper,
    roles: ["super_admin", "editor"],
  },
  {
    label: "Bulk Import",
    href: "/admin/import",
    icon: FileSpreadsheet,
    roles: ["super_admin", "editor"],
  },
  {
    label: "Chatbot Logs",
    href: "/admin/chatbot-logs",
    icon: ClipboardList,
    roles: ["super_admin", "editor"],
  },
  {
    label: "Audit Logs",
    href: "/admin/audit",
    icon: History,
    roles: ["super_admin", "editor"],
  },
];

export function AdminShell({
  session,
  title,
  subtitle,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const allowedLinks = navItems.filter((item) =>
    item.roles.includes(session.role)
  );

  const handleLogout = async () => {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  };

  const navList = (
    <nav aria-label="Admin navigation" className="space-y-1">
      {allowedLinks.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setDrawerOpen(false)}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-brand-blue-800 text-white"
                : "text-slate-700 hover:bg-slate-100"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-[80vh] bg-slate-50">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-blue-800 text-white">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {session.displayName}
                  </p>
                  <Badge variant="blue" className="mt-0.5 capitalize">
                    {session.role.replace("_", " ")}
                  </Badge>
                </div>
              </div>
            </div>

            {navList}

            <div className="mt-5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 flex-1 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
            <div>
              <h1 className="font-heading text-xl font-bold text-slate-900 sm:text-2xl">
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                  {subtitle}
                </p>
              ) : null}
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setDrawerOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"
              >
                {drawerOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
                Menu
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Logout
              </button>
            </div>
          </div>

          {drawerOpen ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:hidden">
              {navList}
            </div>
          ) : null}

          {children}
        </div>
      </div>
    </div>
  );
}
