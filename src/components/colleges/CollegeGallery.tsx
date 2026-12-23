"use client";

import Image from "next/image";
import type { CollegeGalleryItem } from "@/types";

export function CollegeGallery({
  gallery,
  collegeName,
}: {
  gallery: CollegeGalleryItem[];
  collegeName: string;
}) {
  if (!gallery || gallery.length === 0) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {gallery.map((item, idx) => (
        <figure
          key={`${item.url}-${idx}`}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        >
          <div className="relative aspect-[16/9] w-full bg-slate-100">
            <Image
              src={item.url || "/images/campus-placeholder.svg"}
              alt={item.caption || `${collegeName} campus photo ${idx + 1}`}
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          {item.caption ? (
            <figcaption className="px-4 py-2.5 text-xs font-medium text-slate-600">
              {item.caption}
            </figcaption>
          ) : null}
        </figure>
      ))}
    </div>
  );
}
