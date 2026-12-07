import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Bell,
  Cable,
  CircleHelp,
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
  { key: "priority", label: "Priority inbox", icon: Star },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "rules", label: "Rules", icon: Activity },
  { key: "summaries", label: "AI summaries", icon: Stars },
  { key: "integrations", label: "Integrations", icon: Cable },
  { key: "settings", label: "Settings", icon: Settings },
  { key: "help", label: "Help", icon: CircleHelp },
];

const AiLayout = ({ user, onLogout }) => {
  const [activePage, setActivePage] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [aiConfigured, setAiConfigured] = useState(false);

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

  function selectPage(page) {
    setActivePage(page);
    setQuery("");
    setSmartResults(null);
    setSmartExplanation("");
  }

  function signOut() {
    localStorage.removeItem("notifyai_token");
    onLogout();
  }

  const sharedContext = {
    pages,
    activePage,
    setActivePage,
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
        user={user}
        signOut={signOut}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarOpen ? "md:ml-60" : "md:ml-20"
        }`}
      >
        <AiHeader
          aiConfigured={aiConfigured}
          signOut={signOut}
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
