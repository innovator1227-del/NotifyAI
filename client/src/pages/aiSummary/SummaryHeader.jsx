import { LoaderCircle, RotateCcwSquare } from "lucide-react";
import React from "react";

const SummaryHeader = ({ setHours, generateDigest, hours, busy }) => {
  return (
    <div>
      <section className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="font-display text-sm font-bold text-slate-900">
            Notification digests
          </h2>

          <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
            Generate summaries of your recent notifications, understand
            important activities, and discover suggested next steps.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="digest-period">
            Summary period
          </label>

          <select
            className="h-10 rounded-lg border border-slate-200 px-3 text-xs text-slate-700"
            id="digest-period"
            onChange={(event) => setHours(Number(event.target.value))}
            value={hours}
          >
            <option value={24}>Past 24 hours</option>
            <option value={72}>Past 3 days</option>
            <option value={168}>Past 7 days</option>
            <option value={720}>Past 30 days</option>
          </select>

          <button
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            disabled={busy}
            onClick={() => void generateDigest()}
          >
            {busy ? (
              <LoaderCircle className="animate-spin" size={15} />
            ) : (
              <RotateCcwSquare size={15} />
            )}

            {busy ? "Generating..." : "Generate digest"}
          </button>
        </div>
      </section>
    </div>
  );
};

export default SummaryHeader;
