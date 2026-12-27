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
  Stars,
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
    setSidebarOpen(true);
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

        <main className="min-h-[calc(100vh-9rem)]">
          <Outlet context={sharedContext} />
        </main>

        <footer className="border-t border-slate-200 bg-white px-6 py-4 text-center text-sm text-slate-500">
          © {new Date().getFullYear()} NotifyAI. All rights reserved.
        </footer>
      </div>
    </div>
  );
};

export default AiLayout;
