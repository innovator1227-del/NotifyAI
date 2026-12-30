import { Activity, Bell, CircleAlert, Focus, Inbox, Star } from "lucide-react";
import StatCard from "../components/StatCard";
import AnalyticsPage from "./AnalyticsPage";
import RulesPage from "./RulesPage";
import IntegrationsPage from "./IntegrationsPage";
import SettingsPage from "./SettingsPage";
import HelpPage from "./HelpPage";
import Summary from "./aiSummary/Summary";
import UrgencyPage from "./aiSummary/UrgencyPage";
import Banner from "./Banner";
import { useOutletContext } from "react-router-dom";
import AllNotification from "./AllNotification";

const Main = ({
  activePage,
  user,
  busy,
  loading,
  activeItems = [],
  unread = 0,
  important = 0,
  critical = 0,
  notice,
  showNotice,
  loadNotifications,
  classifyNotifications,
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
  selectedIds = [],
  setSelectedIds,
  updateSelected,
  updateItem,
  setDetailItem,
  runSmartSearch,
  pages = [],
  setNotice,
  onUserUpdated,
}) => {
  const { selectPage } = useOutletContext();
  return (
    <div>
      <section className="mx-auto max-w-7xl px-3 py-5 sm:px-5 md:px-6 sm:py-8 lg:px-8">
        <div className="mb-5 flex flex-col items-stretch justify-between gap-4 sm:mb-7 sm:flex-row sm:flex-wrap sm:items-end">
          <div>
            <p className="mb-2 text-[10px] font-bold tracking-[0.17em] text-indigo-600">
              {activePage === "overview"
                ? "YOUR ATTENTION, ORGANIZED"
                : "NOTIFYAI WORKSPACE"}
            </p>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {activePage === "overview"
                ? `Good to see you, ${user.name.split(" ")[0]}.`
                : pages.find((page) => page.key === activePage)?.label}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {activePage === "overview"
                ? "Here's what matters across your social channels today."
                : "Manage your notifications and workspace preferences."}
            </p>
          </div>
        </div>

        {notice && (
          <div
            className="mb-5 flex items-start justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-3 py-3 text-sm text-blue-800 sm:items-center sm:px-4"
            role="status"
          >
            <span className="flex min-w-0 items-start gap-2 sm:items-center">
              <CircleAlert className="shrink-0" size={16} />
              {notice}
            </span>
            <button
              aria-label="Dismiss message"
              className="text-lg leading-none text-blue-700"
              onClick={() => setNotice("")}
            >
              X
            </button>
          </div>
        )}

        {activePage === "priority" && (
          <UrgencyPage
            items={activeItems}
            loading={loading}
            busy={busy}
            onRunTriage={classifyNotifications}
            onUpdate={updateItem}
            onOpen={setDetailItem}
            selectedIds={selectedIds}
            setSelectedIds={setSelectedIds}
          />
        )}

        {activePage === "overview" && (
          <>
            {/* Overview Welcome Banner */}

            <Banner
              user={user}
              onIntegration={() => selectPage("integrations")}
              onInbox={() => selectPage("inbox")}
              onProfile={() => selectPage("settings")}
              onAi={() => selectPage("summaries")}
              onOrder={() => selectPage("priority")}
            />
            {/* Statistics Cards */}
            <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
              <StatCard
                label="Total notifications"
                value={activeItems.length}
                note="Across your connected channels"
                icon={Inbox}
              />

              <StatCard
                label="Unread"
                value={unread}
                note="Waiting for your attention"
                icon={Bell}
              />

              <StatCard
                label="Important"
                value={important}
                note="Marked for follow-up"
                icon={Star}
              />

              <StatCard
                label="Critical priority"
                value={critical}
                note="Review these first"
                icon={Activity}
              />
            </div>
          </>
        )}
        {activePage === "analytics" && <AnalyticsPage items={activeItems} />}
        {activePage === "rules" && (
          <RulesPage
            onNotice={showNotice}
            onRefresh={() => void loadNotifications()}
          />
        )}
        {activePage === "summaries" && <Summary onNotice={showNotice} />}
        {activePage === "integrations" && (
          <IntegrationsPage
            onNotice={showNotice}
            onSynced={() => void loadNotifications()}
          />
        )}
        {activePage === "settings" && (
          <SettingsPage
            onNotice={showNotice}
            onUserUpdated={onUserUpdated}
            user={user}
          />
        )}
        {activePage === "help" && <HelpPage />}

        <AllNotification
          activePage={activePage}
          filters={filters}
          query={query}
          visibleItems={visibleItems}
          status={status}
          setQuery={setQuery}
          setStatus={setStatus}
          smartBusy={smartBusy}
          smartExplanation={smartExplanation}
          setSmartExplanation={setSmartExplanation}
          setSmartResults={setSmartResults}
          updateSelected={updateSelected}
          runSmartSearch={runSmartSearch}
          selectedIds={selectedIds}
          setSelectedIds={setSelectedIds} // ADD THIS
          loading={loading}
          updateItem={updateItem}
          setDetailItem={setDetailItem}
        />
        {activePage === "overview" && (
          <div className="mt-5 flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs leading-5 text-indigo-900/75">
            <Focus className="shrink-0 text-sky-800" size={16} />
            <span>
              <strong className="text-indigo-900">Stay focused.</strong>{" "}
              NotifyAI helps you spend less time managing notifications and more
              time on what matters.
            </span>
          </div>
        )}
      </section>
    </div>
  );
};

export default Main;
