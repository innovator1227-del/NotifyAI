import { CalendarClock, LoaderCircle } from "lucide-react";
import React from "react";

const DiestResult = ({ digests, loading }) => {
  return (
    <div>
      {loading ? (
        <div className="flex justify-center py-12 text-slate-400">
          <LoaderCircle className="animate-spin" size={20} />
        </div>
      ) : digests.length ? (
        <div className="space-y-4">
          {digests.map((digest) => (
            <article
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              key={digest._id}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {digest.notificationCount} notifications · {digest.period}
                </h3>

                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <CalendarClock size={13} />

                  {new Date(digest.createdAt).toLocaleString()}

                  <span
                    className={`rounded px-2 py-1 font-bold ${
                      digest.source === "ai"
                        ? "bg-indigo-50 text-indigo-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {digest.source === "ai" ? "AI summary" : "Local summary"}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                {digest.summary}
              </p>

              {digest.highlights?.length > 0 && (
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {digest.highlights.map((highlight, index) => (
                    <li
                      className="rounded-lg bg-slate-50 p-3"
                      key={`${digest._id}-${index}`}
                    >
                      <strong className="text-xs text-slate-800">
                        {highlight.title}
                      </strong>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        {highlight.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              )}

              {digest.nextActions?.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-xs font-bold text-slate-700">
                    Suggested next steps
                  </h4>

                  <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-slate-500">
                    {digest.nextActions.map((action) => (
                      <li key={action}>{action}</li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-500">
          No digests yet. Generate one to summarize your recent notifications.
        </div>
      )}
    </div>
  );
};

export default DiestResult;
