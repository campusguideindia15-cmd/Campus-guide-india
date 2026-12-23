
import { MessageSquareQuote } from "lucide-react";

export function Testimonials() {
  return (
    <section
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      aria-labelledby="testimonials-heading"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="testimonials-heading"
            className="font-heading text-2xl font-bold text-slate-900 sm:text-3xl"
          >
            How Families Use Campus Guide.india
          </h2>
        </div>
      </div>

      <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <MessageSquareQuote
          className="mx-auto h-9 w-9 text-brand-orange-600"
          aria-hidden="true"
        />

        <h3 className="mt-4 font-heading text-lg font-semibold text-slate-900">
          Real student experiences coming soon
        </h3>

        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
          We are building a platform to help students and families make
          informed education decisions. Verified experiences from our
          community will appear here as they become available.
        </p>
      </div>
    </section>
  );
}
