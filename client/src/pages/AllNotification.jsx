import { CheckCheck, LoaderCircle, Search } from "lucide-react";
import NotificationItem from "../components/NotificationItem";

const AllNotification = ({
  activePage,
  filters = [],
  visibleItems = [],
  status,
  setStatus,
  query = "",
  setQuery,
  smartBusy,
  smartExplanation,
  setSmartResults,
  setSmartExplanation,
  updateSelected,
  runSmartSearch,
  selectedIds = [],
  setSelectedIds,
  loading,
  updateItem,
  setDetailItem,
}) => {
  return (
    <div>
      {["overview", "inbox"].includes(activePage) && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-3 py-4 sm:px-5 sm:py-5">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Notification inbox
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Prioritized to help you focus on what matters.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1.5 text-[10px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live data
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-3 py-3 sm:px-5">
            <label className="flex h-9 w-full items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 focus-within:border-indigo-400 sm:max-w-sm">
              <Search size={16} />
              <input
                className="w-full border-0 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSmartResults(null);
                  setSmartExplanation("");
                }}
                placeholder="Search notifications..."
                value={query}
              />
            </label>
            <div className="flex w-full items-center gap-1 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0">
              <button
                className="inline-flex items-center gap-1 rounded-md border border-indigo-100 bg-indigo-50 px-2.5 py-2 text-[11px] font-semibold text-indigo-700 disabled:opacity-50"
                disabled={smartBusy || !query.trim()}
                onClick={() => void runSmartSearch()}
              >
                {smartBusy ? (
                  <LoaderCircle className="animate-spin" size={13} />
                ) : (
                  <Search size={13} />
                )}
                Smart search
              </button>
              {filters.map((filter) => (
                <button
                  className={`rounded-md border px-3 py-2 text-[11px] font-semibold transition ${
                    status === filter.key
                      ? "border-indigo-100 bg-indigo-50 text-sky-700"
                      : "border-transparent text-slate-500 hover:bg-slate-50"
                  }`}
                  key={filter.key}
                  onClick={() => setStatus(filter.key)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {smartExplanation && (
            <p className="border-b border-indigo-100 bg-indigo-50/60 px-5 py-2 text-[11px] text-sky-800">
              {smartExplanation}
            </p>
          )}

          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 bg-slate-50 px-3 py-3 text-xs sm:px-5">
              <strong className="mr-2">{selectedIds.length} selected</strong>
              <button
                className="rounded-md border border-slate-200 bg-white px-3 py-1.5 font-semibold hover:bg-slate-100"
                onClick={() => void updateSelected({ readStatus: true })}
              >
                Mark read
              </button>
              <button
                className="rounded-md border border-slate-200 bg-white px-3 py-1.5 font-semibold hover:bg-slate-100"
                onClick={() => void updateSelected({ archivedStatus: true })}
              >
                Archive
              </button>
              <button
                className="ml-auto px-2 py-1.5 text-slate-500 hover:text-slate-800"
                onClick={() => setSelectedIds([])}
              >
                Clear selection
              </button>
            </div>
          )}

          <div>
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
                <LoaderCircle className="animate-spin text-sky-800" size={18} />
                Loading notifications...
              </div>
            ) : visibleItems.length ? (
              visibleItems.map((item) => (
                <NotificationItem
                  item={item}
                  key={item._id}
                  onUpdate={updateItem}
                  onSelect={(checked) =>
                    setSelectedIds((current) =>
                      checked
                        ? [...new Set([...current, item._id])]
                        : current.filter((id) => id !== item._id),
                    )
                  }
                  onOpen={setDetailItem}
                  selected={selectedIds.includes(item._id)}
                />
              ))
            ) : (
              <div className="flex flex-col items-center gap-2 px-4 py-14 text-center text-slate-400">
                <CheckCheck size={25} />
                <strong className="text-sm text-slate-700">
                  You&apos;re all caught up
                </strong>
                <span className="text-xs">
                  No notifications match this view.
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-between gap-1 border-t border-slate-100 px-3 py-3 text-[10px] text-slate-400 sm:px-5">
            <span>Showing {visibleItems.length} notifications</span>
            <span>Sorted by recent activity</span>
          </div>
        </section>
      )}
    </div>
  );
};

export default AllNotification;
