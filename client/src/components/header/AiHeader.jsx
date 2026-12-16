import { LogOut, PanelLeft, Plus, Search } from "lucide-react";
import React from "react";

const AiHeader = ({
  aiConfigured,
  signOut,
  pages = [],
  activePage,
  onToggleSidebar,
  setQuery,
  setSmartResults,
  setSmartExplanation,
  query,
  setShowQuickAdd,
}) => {
  return (
    <header className="sticky top-0 z-50 flex min-h-16 w-full flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-3 py-2 shadow-sm font-serif sm:px-5 lg:h-16 lg:flex-nowrap lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
          className="shrink-0 rounded-lg p-2 hover:bg-slate-100"
        >
          <PanelLeft
            size={20}
            className="text-slate-600 hover:text-indigo-700"
          />
        </button>

        <span className="hidden rounded-lg bg-blue-100 p-2.5 text-slate-800 lg:inline">
          Notification Management
        </span>

        <strong className="truncate text-sm text-slate-700 sm:text-base">
          {pages.find((page) => page.key === activePage)?.label}
        </strong>
      </div>

      <label className="order-3 flex h-9 w-full items-center gap-2 rounded-lg border border-slate-300 px-3 text-slate-400 focus-within:border-indigo-400 lg:order-none lg:ml-auto lg:w-full lg:max-w-sm">
        <Search className="shrink-0" size={16} />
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

      <div className="ml-auto flex shrink-0 items-center gap-1.5 text-sm text-slate-900 sm:ml-0 sm:gap-2">
        <span
          className={`hidden h-2 w-2 rounded-full lg:block ${
            aiConfigured ? "bg-emerald-500" : "bg-blue-400"
          }`}
        />

        <span className="hidden sm:inline">
          {aiConfigured ? "AI connected" : "Local analysis"}
        </span>

        <button
          onClick={() => setShowQuickAdd(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 sm:px-4 sm:py-2.5 sm:text-sm"
        >
          <Plus size={17} />
          <span className="hidden sm:inline">Add</span>
        </button>

        <button
          aria-label="Sign out"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          onClick={signOut}
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
};

export default AiHeader;
