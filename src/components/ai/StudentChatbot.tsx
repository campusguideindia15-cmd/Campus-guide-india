"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bot,
  Loader2,
  PhoneCall,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  suggestCounselling?: boolean;
  matchedColleges?: { slug: string; name: string }[];
}

export function StudentChatbot({
  hasVerifiedData = true,
}: {
  hasVerifiedData?: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: hasVerifiedData
        ? "Hi! Ask me about verified colleges, courses, fees, or entrance exams in our database. Please don't share phone numbers or personal details here."
        : "Our verified college database is currently empty while sample entries are being replaced with verified listings. Book free counselling for live 1-on-1 guidance.",
      suggestCounselling: !hasVerifiedData,
    },
  ]);

  if (pathname.startsWith("/admin") || pathname.startsWith("/counselling")) {
    return null;
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      const data = (await res.json()) as {
        answer?: string;
        suggestCounselling?: boolean;
        matchedColleges?: { slug: string; name: string }[];
        error?: string;
      };

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text:
            data.answer ||
            data.error ||
            "Our assistant is busy, please book free counselling.",
          suggestCounselling: data.suggestCounselling ?? true,
          matchedColleges: data.matchedColleges ?? [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: "Our assistant is busy, please book free counselling.",
          suggestCounselling: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Campus Guide AI assistant"
          className="fixed bottom-[76px] right-16 z-30 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-brand-blue-800 text-white shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-brand-blue-900 sm:right-40 sm:w-auto sm:gap-2 sm:px-4 lg:bottom-20 lg:right-6"
        >
          <Bot className="h-5 w-5" aria-hidden="true" />
          <span className="hidden text-sm font-semibold sm:inline">Ask AI Guide</span>
        </button>
      ) : (
        <section
          role="dialog"
          aria-label="Campus Guide AI Student Assistant"
          className="fixed bottom-20 right-3 z-50 flex h-[460px] max-h-[75vh] w-[calc(100%-1.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl lg:bottom-6 lg:right-6"
        >
          <div className="flex items-center justify-between bg-brand-blue-900 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-orange-500" aria-hidden="true" />
              <div>
                <h2 className="font-heading text-sm font-bold">
                  Campus Guide AI Assistant
                </h2>
                <p className="text-[11px] text-slate-200">
                  AI assistant, verify details with official sources.
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close AI assistant"
              onClick={() => setOpen(false)}
              className="cursor-pointer rounded-lg p-1 text-slate-200 hover:bg-white/10"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.role === "user"
                    ? "ml-auto max-w-[85%] rounded-2xl rounded-br-xs bg-brand-blue-800 px-3.5 py-2.5 text-white"
                    : "mr-auto max-w-[90%] space-y-2 rounded-2xl rounded-bl-xs border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800"
                }
              >
                <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>

                {msg.matchedColleges && msg.matchedColleges.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {msg.matchedColleges.map((col) => (
                      <Link
                        key={col.slug}
                        href={`/colleges/${col.slug}`}
                        className="rounded-full bg-brand-blue-50 px-2.5 py-1 text-[11px] font-semibold text-brand-blue-800 hover:underline"
                      >
                        {col.name}
                      </Link>
                    ))}
                  </div>
                ) : null}

                {msg.suggestCounselling ? (
                  <Link
                    href="/counselling?sourcePage=ai-chatbot"
                    className="inline-flex items-center gap-1 rounded-lg bg-brand-orange-700 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-orange-800"
                  >
                    <PhoneCall className="h-3 w-3" aria-hidden="true" />
                    Book Free Counselling
                  </Link>
                ) : null}
              </div>
            ))}

            {loading ? (
              <div className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Checking verified database...
              </div>
            ) : null}
          </div>

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              type="text"
              maxLength={400}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about colleges, fees, exams..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-brand-blue-700"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={loading || !input.trim()}
              aria-label="Send question"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </form>
        </section>
      )}
    </>
  );
}
