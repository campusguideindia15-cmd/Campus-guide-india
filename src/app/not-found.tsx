import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-blue-50 text-brand-blue-800">
        <Compass className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-widest text-brand-orange-700">
        Error 404
      </p>
      <h1 className="mt-2 font-heading text-3xl font-bold text-slate-900">
        Page not found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
        The college, course, or article you are looking for may have moved or
        is not published yet. Explore our directory or speak with a counsellor.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link href="/">
          <Button variant="primary">Back to Home</Button>
        </Link>
        <Link href="/counselling">
          <Button variant="accent">Get Free Counselling</Button>
        </Link>
      </div>
    </div>
  );
}
