"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { Domain } from "@/types";
import { Button } from "@/components/ui/Button";

export function HeroSearch({ domains }: { domains: Domain[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (query.trim()) sp.set("q", query.trim());
    if (domain) sp.set("domain", domain);
    const qs = sp.toString();
    router.push(qs ? `/colleges?${qs}` : "/colleges");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-7 flex flex-col gap-2.5 rounded-2xl bg-white p-2.5 text-slate-900 shadow-xl sm:flex-row sm:items-center"
    >
      <div className="flex flex-1 items-center gap-2.5 px-2">
        <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
        <input
          type="search"
          aria-label="Search colleges, courses, or cities"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search college, B.Tech, MBBS, BBA, Bengaluru..."
          className="w-full py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      <div className="border-t border-slate-200 pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2.5">
        <select
          aria-label="Filter by domain"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="w-full rounded-xl bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 sm:w-48"
        >
          <option value="">All Domains</option>
          {domains.map((d) => (
            <option key={d.id} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      <Button type="submit" variant="accent" size="md" className="shrink-0">
        Search Colleges
      </Button>
    </form>
  );
}
