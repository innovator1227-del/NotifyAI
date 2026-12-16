import { useMemo } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Brain,
  LoaderCircle,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import NotificationItem from "../../components/NotificationItem";

const priorityConfig = [
  {
    key: "critical",
    label: "Critical",
    description: "Requires immediate attention",
    color: "text-red-700",
    background: "bg-red-50",
    border: "border-red-200",
    icon: ShieldAlert,
  },
  {
    key: "high",
    label: "High",
    description: "Should be handled soon",
    color: "text-orange-700",
    background: "bg-orange-50",
    border: "border-orange-200",
    icon: AlertTriangle,
  },
  {
    key: "medium",
    label: "Medium",
    description: "Needs attention when possible",
    color: "text-amber-700",
    background: "bg-amber-50",
    border: "border-amber-200",
    icon: ArrowUp,
  },
  {
    key: "low",
    label: "Low",
    description: "Can wait until later",
    color: "text-slate-600",
    background: "bg-slate-50",
    border: "border-slate-200",
    icon: ArrowDown,
  },
];

const UrgencyPage = ({
  items = [],
  loading,
  busy,
  onRunTriage,
  onUpdate,
  onOpen,
  selectedIds = [],
  setSelectedIds,
}) => {
  const groups = useMemo(() => {
    return priorityConfig.map((priority) => ({
      ...priority,
      items: items
        .filter(
          (item) => String(item.priority || "").toLowerCase() === priority.key,
        )
        .sort(
          (a, b) =>
            (Number(b.importanceScore) || 0) - (Number(a.importanceScore) || 0),
        ),
    }));
  }, [items]);

  const unclassified = items.filter(
    (item) =>
      !priorityConfig.some(
        (priority) =>
          priority.key === String(item.priority || "").toLowerCase(),
      ),
  );

  const totalClassified = groups.reduce(
    (total, group) => total + group.items.length,
    0,
  );

  const highestScore = items.reduce(
    (highest, item) => Math.max(highest, Number(item.importanceScore) || 0),
    0,
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-indigo-700">
              <Brain size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">
                AI urgency intelligence
              </span>
            </div>

            <h2 className="text-xl font-extrabold text-slate-900">
              Know what matters first.
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
              AI analyzes your notifications, assigns urgency levels, and ranks
              them by importance so you can focus on the messages that need
              attention first.
            </p>
          </div>

          <button
            onClick={onRunTriage}
            disabled={busy || loading || !items.length}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              <LoaderCircle className="animate-spin" size={17} />
            ) : (
              <RefreshCw size={17} />
            )}
            {busy ? "Analyzing..." : "Analyze urgency"}
          </button>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {groups.map((group) => {
          const Icon = group.icon;

          return (
            <div
              key={group.key}
              className={`rounded-xl border ${group.border} ${group.background} p-4`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${group.color}`}>
                  {group.label}
                </span>
                <Icon className={group.color} size={18} />
              </div>

              <p className={`mt-3 text-3xl font-extrabold ${group.color}`}>
                {group.items.length}
              </p>

              <p className="mt-1 text-[11px] text-slate-500">
                {group.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* Analysis status */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Brain size={16} className="text-indigo-600" />
          <span>
            {totalClassified} of {items.length} notifications classified
          </span>
        </div>

        <span className="text-xs text-slate-500">
          Highest importance score: {highestScore}/100
        </span>
      </div>

      {/* Urgency groups */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <LoaderCircle className="animate-spin text-indigo-600" size={18} />
          Loading notifications...
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map((group) => {
            const Icon = group.icon;

            return (
              <section
                key={group.key}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
                  <div className="flex items-center gap-3">
                    <div className={`rounded-lg p-2 ${group.background}`}>
                      <Icon className={group.color} size={19} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {group.label} priority
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {group.description}
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                    {group.items.length}
                  </span>
                </div>

                {group.items.length ? (
                  <div>
                    {group.items.map((item) => {
                      const reason = item.reason;
                      {
                        item.suggestedAction && (
                          <div className="border-b border-emerald-100 bg-emerald-50/50 px-4 py-2 text-xs leading-5 text-emerald-800 sm:px-5">
                            <span className="font-bold">
                              Suggested action:{" "}
                            </span>
                            {item.suggestedAction}
                          </div>
                        );
                      }
                      return (
                        <div key={item._id}>
                          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 px-4 py-2 sm:px-5">
                            <span
                              className={`text-[11px] font-bold ${group.color}`}
                            >
                              {group.label} urgency
                            </span>

                            <span className="text-xs font-bold text-slate-600">
                              Importance score:{" "}
                              {Number(item.importanceScore) || 0}/100
                            </span>
                          </div>

                          {reason && (
                            <div className="border-b border-indigo-100 bg-indigo-50/50 px-4 py-2 text-xs leading-5 text-indigo-800 sm:px-5">
                              <span className="font-bold">AI reasoning: </span>
                              {reason}
                            </div>
                          )}

                          <NotificationItem
                            item={item}
                            onUpdate={onUpdate}
                            onOpen={onOpen}
                            onSelect={(checked) =>
                              setSelectedIds((current) =>
                                checked
                                  ? [...new Set([...current, item._id])]
                                  : current.filter((id) => id !== item._id),
                              )
                            }
                            selected={selectedIds.includes(item._id)}
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="px-5 py-7 text-center text-xs text-slate-400">
                    No {group.label.toLowerCase()} notifications.
                  </p>
                )}
              </section>
            );
          })}

          {/* Unclassified notifications */}
          {unclassified.length > 0 && (
            <section className="overflow-hidden rounded-xl border border-dashed border-slate-300 bg-white">
              <div className="border-b border-slate-100 px-5 py-4">
                <h3 className="text-sm font-bold text-slate-800">
                  Awaiting AI classification
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Run AI analysis to assign an urgency level.
                </p>
              </div>

              {unclassified.map((item) => (
                <NotificationItem
                  key={item._id}
                  item={item}
                  onUpdate={onUpdate}
                  onOpen={onOpen}
                  onSelect={(checked) =>
                    setSelectedIds((current) =>
                      checked
                        ? [...new Set([...current, item._id])]
                        : current.filter((id) => id !== item._id),
                    )
                  }
                  selected={selectedIds.includes(item._id)}
                />
              ))}
            </section>
          )}

          {!items.length && (
            <div className="rounded-xl border border-slate-200 bg-white px-5 py-16 text-center">
              <Brain className="mx-auto mb-3 text-slate-300" size={32} />
              <h3 className="font-bold text-slate-800">
                No notifications to prioritize
              </h3>
              <p className="mt-2 text-xs text-slate-500">
                Connect a social platform or add a notification to get started.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UrgencyPage;
