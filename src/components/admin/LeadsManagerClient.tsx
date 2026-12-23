"use client";

import { useMemo, useState } from "react";
import { Download, Save, Search } from "lucide-react";
import type { Lead, LeadStatus } from "@/types";
import { formatDisplayDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface LeadsManagerClientProps {
  initialLeads: Lead[];
}

export function LeadsManagerClient({ initialLeads }: LeadsManagerClientProps) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [domainFilter, setDomainFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [noteEdits, setNoteEdits] = useState<Record<string, string>>({});

  const uniqueDomains = useMemo(
    () =>
      Array.from(
        new Set(leads.map((l) => l.interestedDomain).filter(Boolean))
      ).sort(),
    [leads]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter && lead.status !== statusFilter) return false;
      if (domainFilter && lead.interestedDomain !== domainFilter) return false;
      if (fromDate && lead.createdAt.slice(0, 10) < fromDate) return false;
      if (toDate && lead.createdAt.slice(0, 10) > toDate) return false;
      if (q) {
        const hay = [
  lead.name,
  lead.phone,
  lead.email,
  lead.city,
  lead.state,
  lead.interestedCourse,
  lead.message,
  lead.leadType,
]
  .join(" ")
  .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, query, statusFilter, domainFilter, fromDate, toDate]);

  const exportUrl = useMemo(() => {
    const sp = new URLSearchParams();
    if (query.trim()) sp.set("q", query.trim());
    if (statusFilter) sp.set("status", statusFilter);
    if (domainFilter) sp.set("domain", domainFilter);
    if (fromDate) sp.set("from", fromDate);
    if (toDate) sp.set("to", toDate);
    const qs = sp.toString();
    return qs ? `/api/admin/leads/export?${qs}` : "/api/admin/leads/export";
  }, [query, statusFilter, domainFilter, fromDate, toDate]);

  const updateLead = async (
    leadId: string,
    patch: { status?: LeadStatus; notes?: string }
  ) => {
    setSavingId(leadId);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) return;
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                ...(patch.status !== undefined ? { status: patch.status } : {}),
                ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
              }
            : l
        )
      );
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters & Export */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <label htmlFor="lead-search" className="sr-only">
            Search leads
          </label>
          <div className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              id="lead-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, phone, email, city..."
              className="w-full text-sm focus:outline-none"
            />
          </div>
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="converted">Converted</option>
        </select>

        <select
          aria-label="Filter by domain"
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Domains</option>
          {uniqueDomains.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <input
          type="date"
          aria-label="From date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />

        <div className="flex items-center gap-2">
          <input
            type="date"
            aria-label="To date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <a href={exportUrl}>
            <Button variant="primary" size="sm" title="Export filtered CSV">
              <Download className="h-4 w-4" aria-hidden="true" />
              CSV
            </Button>
          </a>
        </div>
      </div>

      {/* Leads Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[920px] border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <th className="p-3.5">Contact / Student</th>
<th className="p-3.5">Enquiry / Academic Details</th>
<th className="p-3.5">Additional Details</th>
<th className="p-3.5">Status</th>
<th className="p-3.5">Counsellor Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-500">
                  No leads match the current filters.
                </td>
              </tr>
            ) : (
              filtered.map((lead) => {
                const draftNote =
                  noteEdits[lead.id] !== undefined
                    ? noteEdits[lead.id]
                    : lead.notes || "";
                return (
                  <tr key={lead.id} className="align-top">
                    <td className="p-3.5">
  <div className="flex flex-wrap items-center gap-1.5">
    <span className="font-bold text-slate-900">
      {lead.name}
    </span>

    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
      {lead.leadType === "contact" ? "Contact Enquiry" : "Counselling"}
    </span>

    {lead.isDuplicatePhone ? (
      <Badge variant="amber">Repeat Phone</Badge>
    ) : null}
  </div>

  <p className="mt-0.5 font-mono text-xs text-slate-700">
    {lead.phone || "Phone not provided"}
  </p>

  <p className="text-xs text-slate-500">{lead.email}</p>

  {(lead.city || lead.state) && (
    <p className="text-xs text-slate-500">
      {[lead.city, lead.state].filter(Boolean).join(", ")}
    </p>
  )}

  <p className="mt-1 text-[11px] text-slate-400">
    {formatDisplayDate(lead.createdAt)} • {lead.sourcePage}
  </p>
</td>

                    <td className="p-3.5 text-xs text-slate-700">
  {lead.leadType === "contact" ? (
    <div className="max-w-sm">
      <p className="font-semibold text-slate-800">
        General Enquiry
      </p>
      <p className="mt-2 whitespace-pre-wrap leading-relaxed">
        {lead.message || "No message provided"}
      </p>
    </div>
  ) : (
    <div className="space-y-1">
      <p>
        <strong>{lead.stream}</strong> ({lead.board}) —{" "}
        {lead.percentage12th ?? "N/A"}%
      </p>

      <p>
        Domain: <strong>{lead.interestedDomain}</strong>
      </p>

      {lead.interestedCourse ? (
        <p>Course: {lead.interestedCourse}</p>
      ) : null}

      {lead.entranceExams ? (
        <p className="text-slate-500">
          Exams: {lead.entranceExams}
        </p>
      ) : null}
    </div>
  )}
</td>

                    <td className="p-3.5 text-xs text-slate-700">
  {lead.leadType === "contact" ? (
    <span className="text-slate-500">General enquiry</span>
  ) : (
    <div className="space-y-1">
      <p>{lead.budgetRange}</p>

      <p className="text-slate-500">
        {lead.callbackPreference}
      </p>

      <p className="text-slate-500">
        Cities: {(lead.preferredCities ?? []).join(", ") || "Not provided"}
      </p>
    </div>
  )}
</td>

                    <td className="p-3.5">
                      <select
                        aria-label={`Status for ${lead.name}`}
                        value={lead.status}
                        disabled={savingId === lead.id}
                        onChange={(e) =>
                          updateLead(lead.id, {
                            status: e.target.value as LeadStatus,
                          })
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="converted">Converted</option>
                      </select>
                    </td>

                    <td className="p-3.5">
                      <div className="flex items-start gap-2">
                        <textarea
                          rows={2}
                          value={draftNote}
                          onChange={(e) =>
                            setNoteEdits((prev) => ({
                              ...prev,
                              [lead.id]: e.target.value,
                            }))
                          }
                          placeholder="Add callback notes..."
                          className="w-48 rounded-lg border border-slate-300 p-2 text-xs"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={savingId === lead.id}
                          onClick={() =>
                            updateLead(lead.id, { notes: draftNote })
                          }
                        >
                          <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
