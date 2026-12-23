import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminPage } from "@/lib/firebase/session";
import { serializeFirestoreData } from "@/lib/repositories/helpers";
import { formatDisplayDate } from "@/lib/utils";
import type { ChatbotLog } from "@/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export default async function AdminChatbotLogsPage() {
  const session = await requireAdminPage(["super_admin", "editor"]);
  const snap = await getAdminDb()
    .collection("chatbotLogs")
    .orderBy("createdAt", "desc")
    .limit(250)
    .get();

  const logs = snap.docs.map((d) =>
    serializeFirestoreData<ChatbotLog>({ id: d.id, ...d.data() })
  );

  // Aggregate most common questions
  const freqMap = new Map<string, { text: string; count: number }>();
  for (const log of logs) {
    const normalized = log.question.trim().toLowerCase();
    if (!normalized) continue;
    const prev = freqMap.get(normalized);
    if (prev) {
      prev.count += 1;
    } else {
      freqMap.set(normalized, { text: log.question, count: 1 });
    }
  }
  const commonQuestions = Array.from(freqMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const unansweredOrFlagged = logs.filter(
    (l) => !l.answeredFromDb || l.flaggedPromptInjection
  );

  return (
    <AdminShell
      session={session}
      title="AI Chatbot Review Logs"
      subtitle="Masked student questions, common queries, unanswered gaps, and prompt-injection flags."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading text-base font-bold text-slate-900">
            Most Common Questions
          </h2>
          {commonQuestions.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              No student chat questions logged yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 text-sm">
              {commonQuestions.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <span className="text-slate-800">{item.text}</span>
                  <Badge variant="blue">{item.count}x</Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading text-base font-bold text-slate-900">
            Unanswered &amp; Flagged Questions ({unansweredOrFlagged.length})
          </h2>
          {unansweredOrFlagged.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              No unanswered or flagged questions yet.
            </p>
          ) : (
            <ul className="mt-4 max-h-80 space-y-2.5 overflow-y-auto text-xs">
              {unansweredOrFlagged.slice(0, 20).map((log) => (
                <li
                  key={log.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {log.flaggedPromptInjection ? (
                      <Badge variant="rose">Prompt Injection Flagged</Badge>
                    ) : (
                      <Badge variant="amber">Not in DB</Badge>
                    )}
                    <span className="text-[11px] text-slate-500">
                      {formatDisplayDate(log.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-slate-800">{log.question}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
