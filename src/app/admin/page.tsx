import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Eye,
  FileCheck2,
  Users,
} from "lucide-react";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminPage } from "@/lib/firebase/session";
import { serializeFirestoreData } from "@/lib/repositories/helpers";
import type { College, Lead } from "@/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await requireAdminPage(["super_admin", "editor", "counsellor"]);
  const db = getAdminDb();

  const [collegesSnap, coursesSnap, domainsSnap, examsSnap, blogSnap, leadsSnap, dailySnap] =
    await Promise.all([
      db.collection("colleges").get(),
      db.collection("courses").get(),
      db.collection("domains").get(),
      db.collection("exams").get(),
      db.collection("blogPosts").get(),
      session.role === "editor"
        ? Promise.resolve(null)
        : db.collection("leads").orderBy("createdAt", "desc").limit(500).get(),
      db.collection("analyticsDaily").orderBy("date", "desc").limit(14).get(),
    ]);

  const colleges = collegesSnap.docs.map((d) =>
    serializeFirestoreData<College>({ id: d.id, ...d.data() })
  );
  const topViewedColleges = [...colleges]
    .sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))
    .slice(0, 5);

  const pendingCollections = [
    { label: "Colleges", href: "/admin/colleges", docs: collegesSnap.docs },
    { label: "Courses", href: "/admin/courses", docs: coursesSnap.docs },
    { label: "Domains", href: "/admin/domains", docs: domainsSnap.docs },
    { label: "Exams", href: "/admin/exams", docs: examsSnap.docs },
    { label: "Blog Posts", href: "/admin/blog", docs: blogSnap.docs },
  ].map((group) => {
    const statuses = group.docs.map((d) => String(d.data().status || "draft"));
    return {
      label: group.label,
      href: group.href,
      draftCount: statuses.filter((s) => s === "draft").length,
      reviewCount: statuses.filter((s) => s === "pending_review").length,
      publishedCount: statuses.filter((s) => s === "published").length,
    };
  });

  const leads = leadsSnap
    ? leadsSnap.docs.map((d) =>
        serializeFirestoreData<Lead>({ id: d.id, ...d.data() })
      )
    : [];

  const leadsByStatus = {
    new: leads.filter((l) => l.status === "new").length,
    contacted: leads.filter((l) => l.status === "contacted").length,
    converted: leads.filter((l) => l.status === "converted").length,
  };

  const dailyRows = dailySnap.docs
    .map((d) => ({
      date: String(d.data().date || d.id),
      leadsCount: Number(d.data().leadsCount || 0),
    }))
    .reverse();

  const maxDailyLeads = Math.max(1, ...dailyRows.map((r) => r.leadsCount));

  return (
    <AdminShell
      session={session}
      title="Admin Overview"
      subtitle="Monitor lead intake, content review queue, and top viewed campuses."
    >
      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {session.role !== "editor" ? (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Total Leads (Recent 500)</span>
                <Users className="h-4 w-4 text-brand-orange-600" aria-hidden="true" />
              </div>
              <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
                {leads.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {leadsByStatus.new} new • {leadsByStatus.contacted} contacted •{" "}
                {leadsByStatus.converted} converted
              </p>
            </div>
          </>
        ) : null}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Pending Review Queue</span>
            <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {pendingCollections.reduce((acc, c) => acc + c.reviewCount, 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {pendingCollections.reduce((acc, c) => acc + c.draftCount, 0)}{" "}
            total drafts awaiting review
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Published Colleges</span>
            <FileCheck2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {colleges.filter((c) => c.status === "published").length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            out of {colleges.length} total records
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Top Campus Views</span>
            <Eye className="h-4 w-4 text-brand-blue-800" aria-hidden="true" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {colleges.reduce((acc, c) => acc + (c.viewCount || 0), 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Deduplicated views tracked
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Leads Per Day */}
        {session.role !== "editor" ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-slate-900">
                Leads Per Day (Last 14 Days)
              </h2>
              <Link
                href="/admin/leads"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue-800 hover:underline"
              >
                Open Leads CRM
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {dailyRows.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No daily lead activity recorded yet.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {dailyRows.map((row) => (
                  <div key={row.date} className="flex items-center gap-3 text-xs">
                    <span className="w-24 font-mono text-slate-600">
                      {row.date}
                    </span>
                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-orange-600"
                        style={{
                          width: `${Math.max(
                            6,
                            Math.round((row.leadsCount / maxDailyLeads) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                    <span className="w-8 text-right font-bold text-slate-900">
                      {row.leadsCount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* Top Viewed Colleges */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading text-base font-bold text-slate-900">
            Top Viewed Colleges
          </h2>
          {topViewedColleges.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No colleges recorded yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 text-sm">
              {topViewedColleges.map((col) => (
                <li
                  key={col.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate font-semibold text-slate-900">
                      {col.shortName || col.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {col.location?.city}, {col.location?.state}
                    </p>
                  </div>
                  <Badge variant="blue">{col.viewCount || 0} views</Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Content Review Queue */}
      {session.role !== "counsellor" ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading text-base font-bold text-slate-900">
            Content Status &amp; Review Queue
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5">Collection</th>
                  <th className="py-2.5">Draft</th>
                  <th className="py-2.5">Pending Review</th>
                  <th className="py-2.5">Published</th>
                  <th className="py-2.5 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingCollections.map((row) => (
                  <tr key={row.label}>
                    <td className="py-3 font-semibold text-slate-900">
                      {row.label}
                    </td>
                    <td className="py-3">{row.draftCount}</td>
                    <td className="py-3 font-semibold text-amber-700">
                      {row.reviewCount}
                    </td>
                    <td className="py-3 font-semibold text-emerald-700">
                      {row.publishedCount}
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={row.href}
                        className="text-xs font-semibold text-brand-blue-800 hover:underline"
                      >
                        Open {row.label}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </AdminShell>
  );
}
