"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";

const STORAGE_KEY = "cgi_compare_slugs_v1";
const EVENT_NAME = "cgi-compare-updated";
const MAX_COMPARE = 3;
const EMPTY_ITEMS: CompareItem[] = [];

export interface CompareItem {
  slug: string;
  shortName: string;
}

interface CompareContextValue {
  items: CompareItem[];
  slugs: string[];
  maxItems: number;
  isCompared: (slug: string) => boolean;
  toggleCompare: (item: CompareItem) => void;
  removeCompare: (slug: string) => void;
  clearCompare: () => void;
  setCompareItems: (items: CompareItem[]) => void;
  compareHref: string;
}

const CompareContext = createContext<CompareContextValue | null>(null);

let cachedRaw: string | null = null;
let cachedParsed: CompareItem[] = EMPTY_ITEMS;

function readStorageSnapshot(): CompareItem[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_ITEMS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as CompareItem[];
    cachedParsed = Array.isArray(parsed)
      ? parsed.slice(0, MAX_COMPARE)
      : EMPTY_ITEMS;
    return cachedParsed;
  } catch {
    return EMPTY_ITEMS;
  }
}

function getServerSnapshot(): CompareItem[] {
  return EMPTY_ITEMS;
}

function subscribe(callback: () => void): () => void {
  window.addEventListener(EVENT_NAME, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT_NAME, callback);
    window.removeEventListener("storage", callback);
  };
}

function writeStorage(next: CompareItem[]): void {
  const limited = next.slice(0, MAX_COMPARE);
  try {
    const serialized = JSON.stringify(limited);
    cachedRaw = serialized;
    cachedParsed = limited;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // Ignore storage errors
  }
}

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribe,
    readStorageSnapshot,
    getServerSnapshot
  );

  const toggleCompare = (item: CompareItem) => {
    const exists = items.some((i) => i.slug === item.slug);
    if (exists) {
      writeStorage(items.filter((i) => i.slug !== item.slug));
      return;
    }
    if (items.length >= MAX_COMPARE) {
      writeStorage([...items.slice(1), item]);
      return;
    }
    writeStorage([...items, item]);
  };

  const removeCompare = (slug: string) => {
    writeStorage(items.filter((i) => i.slug !== slug));
  };

  const clearCompare = () => {
    writeStorage([]);
  };

  const setCompareItems = (next: CompareItem[]) => {
    writeStorage(next.slice(0, MAX_COMPARE));
  };

  const slugs = items.map((i) => i.slug);
  const compareHref =
    slugs.length > 0
      ? `/compare?c=${encodeURIComponent(slugs.join(","))}`
      : "/compare";

  return (
    <CompareContext.Provider
      value={{
        items,
        slugs,
        maxItems: MAX_COMPARE,
        isCompared: (slug: string) => slugs.includes(slug),
        toggleCompare,
        removeCompare,
        clearCompare,
        setCompareItems,
        compareHref,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error("useCompare must be used inside CompareProvider");
  }
  return ctx;
}
