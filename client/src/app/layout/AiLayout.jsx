import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Bell,
  Cable,
  CircleHelp,
  Cpu,
  Inbox,
  Settings,
  Star,
} from "lucide-react";
import api from "../../services/api.js";
import Sidebar from "../../components/sidebar/Sidebar.jsx";
import AiHeader from "../../components/header/AiHeader.jsx";

const pages = [
  { key: "overview", label: "Overview", icon: Inbox },
  { key: "inbox", label: "All notifications", icon: Bell },
  { key: "priority", label: "Urgency order", icon: Star },
  { key: "summaries", label: "AI summaries", icon: Cpu },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "rules", label: "Rules", icon: Activity },
  { key: "integrations", label: "Integrations", icon: Cable },
  { key: "settings", label: "Settings", icon: Settings },
  { key: "help", label: "Help", icon: CircleHelp },
];

const AiLayout = ({ user, onLogout }) => {
  const [activePage, setActivePage] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window === "undefined" ? false : window.innerWidth >= 1024,
  );
  const [aiConfigured, setAiConfigured] = useState(false);
  const [notificationCount, setNotificationCount] = useState(null);

  // Shared Header / Dashboard state
  const [query, setQuery] = useState("");
  const [smartResults, setSmartResults] = useState(null);
  const [smartExplanation, setSmartExplanation] = useState("");
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  useEffect(() => {
    api
      .get("/ai/status")
      .then(({ data }) => setAiConfigured(data.configured && data.enabled))
      .catch(() => setAiConfigured(false));
  }, []);

  useEffect(() => {
    let active = true;
    let requestInFlight = false;

    const loadNotificationCount = async () => {
      if (requestInFlight) return;
      requestInFlight = true;
      try {
        const { data } = await api.get("/notifications/stats");
        if (active && Number.isFinite(data.total) && data.total >= 0) {
          setNotificationCount(data.total);
        }
      } catch (error) {
        console.error(
          "Could not load notification count:",
          error.response?.data?.message || error.message,
        );
      } finally {
        requestInFlight = false;
      }
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        void loadNotificationCount();
      }
    };

    void loadNotificationCount();
    const intervalId = window.setInterval(refreshWhenVisible, 30_000);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("focus", refreshWhenVisible);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("focus", refreshWhenVisible);
    };
  }, []);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const syncSidebar = (event) => setSidebarOpen(event.matches);

    syncSidebar(desktopQuery);
    desktopQuery.addEventListener("change", syncSidebar);
    return () => desktopQuery.removeEventListener("change", syncSidebar);
  }, []);

  function selectPage(page) {
    setActivePage(page);
    setQuery("");
    setSmartResults(null);
    setSmartExplanation("");
    setSidebarOpen(window.innerWidth >= 1024);
  }

  function signOut() {
    localStorage.removeItem("notifyai_token");
    onLogout();
  }

  const sharedContext = {
    pages,
    activePage,
    setActivePage,
    selectPage,
    query,
    setQuery,
    smartResults,
    setSmartResults,
    smartExplanation,
    setSmartExplanation,
    showQuickAdd,
    setShowQuickAdd,
  };

  return (
    <div className="min-h-screen bg-slate-50 font-serif text-slate-800">
      <Sidebar
        pages={pages}
        activePage={activePage}
        selectPage={selectPage}
        notificationCount={notificationCount}
        user={user}
        signOut={signOut}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarOpen ? "lg:ml-60" : "lg:ml-20"
        }`}
      >
        <AiHeader
          aiConfigured={aiConfigured}
          signOut={signOut}
          user={user}
          onOpenProfile={() => selectPage("settings")}
          onOpenNotifications={() => selectPage("inbox")}
          onIntegration={() => selectPage("integrations")}
          notificationCount={notificationCount}
          pages={pages}
          activePage={activePage}
          query={query}
          setQuery={setQuery}
          setSmartResults={setSmartResults}
          setSmartExplanation={setSmartExplanation}
          setShowQuickAdd={setShowQuickAdd}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />

        <main className="min-h-[calc(100vh-9rem)] pb-4 lg:pb-0">
          <Outlet context={sharedContext} />
        </main>

        <nav
          aria-label="Workspace pages"
          className="fixed inset-x-0 bottom-0 z-50 flex gap-1 overflow-x-auto border-t border-slate-200 bg-white/95 px-2 py-4 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden"
        >
          {pages.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => selectPage(key)}
              aria-current={activePage === key ? "page" : undefined}
              className={`flex min-w-[4.5rem] shrink-0 flex-col items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:bg-sky-50 hover:text-sky-800 shadow-sm ${
                activePage === key ? "bg-sky-50 text-sky-800" : "text-slate-500"
              }`}
            >
              <Icon size={18} aria-hidden="true" />
              <span className="max-w-[4.5rem] truncate">{label}</span>
            </button>
          ))}
        </nav>

        <footer className="border-t border-slate-200 bg-white px-8 py-10 pb-20 text-center text-sm text-slate-500 lg:pb-4 pt-5 mb-5">
          © {new Date().getFullYear()} NotifyAI. All rights reserved.
        </footer>
      </div>
    </div>
  );
};

export default AiLayout;
