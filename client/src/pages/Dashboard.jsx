import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import NotificationDetail from "../components/NotificationDetail.jsx";
import Main from "./Main.jsx";
import { getAi } from "../api/generated/endpoints/ai/ai.js";
import { getNotifications } from "../api/generated/endpoints/notifications/notifications.js";
import { createNotificationSocket } from "../services/cSocket.js";

const aiApi = getAi();
const notificationsApi = getNotifications();

const filters = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "important", label: "Important" },
  { key: "archived", label: "Archived" },
];

const Dashboard = ({ user, onUserUpdated }) => {
  const {
    pages,
    activePage,
    selectPage,
    query,
    setQuery,
    smartResults,
    setSmartResults,
    smartExplanation,
    setSmartExplanation,
  } = useOutletContext();

  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("all");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [detailItem, setDetailItem] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [smartBusy, setSmartBusy] = useState(false);
  // Load notifications
  const loadNotifications = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) {
        setLoading(true);
      }

      const [inbox, archived] = await Promise.all([
        notificationsApi.getApiNotifications({
          status: "all",
          limit: 100,
        }),
        notificationsApi.getApiNotifications({
          status: "archived",
          limit: 100,
        }),
      ]);

      setItems([...(inbox.rows || []), ...(archived.rows || [])]);
    } catch (error) {
      setNotice(
        error.response?.data?.message || "Failed to load notifications.",
      );
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("notifyai_token");

    // Load existing notifications when Dashboard mounts.
    loadNotifications();

    if (!token) return;

    const socket = createNotificationSocket(token);

    socket.on("connect", () => {
      console.log("NotifyAI real-time connection established");
    });

    socket.on("notification:new", (notification) => {
      console.log("New notification received:", notification);

      // Refresh silently without showing the loading screen.
      loadNotifications({ silent: true });
    });

    socket.on("connect_error", (error) => {
      console.error("Socket connection failed:", error.message);
    });

    //notification delete--------------------
    socket.on("notification:deleted", () => {
      loadNotifications({ silent: true });
    });

    //notification update----------------
    socket.on("notification:updated", () => {
      loadNotifications({ silent: true });
    });

    return () => {
      socket.disconnect();
    };
  }, [loadNotifications]);
  // Filter notifications
  const visibleItems = useMemo(
    () =>
      items
        .filter((item) => {
          const text =
            `${item.senderName} ${item.senderUsername} ${item.message} ${item.platform}`.toLowerCase();

          const matchesQuery = text.includes(query.trim().toLowerCase());

          const matchesStatus =
            status === "archived"
              ? item.archivedStatus
              : !item.archivedStatus &&
                (status === "all" ||
                  (status === "unread" && !item.readStatus) ||
                  (status === "important" && item.isImportant));

          const matchesSmartSearch =
            smartResults === null || smartResults.includes(item._id);

          return matchesQuery && matchesStatus && matchesSmartSearch;
        })
        .sort((a, b) => (b.importanceScore ?? -1) - (a.importanceScore ?? -1)),
    [items, query, smartResults, status],
  );
  const activeItems = items.filter((item) => !item.archivedStatus);

  const unread = activeItems.filter((item) => !item.readStatus).length;

  const important = activeItems.filter((item) => item.isImportant).length;

  const critical = activeItems.filter(
    (item) => item.priority === "critical",
  ).length;

  function showNotice(message) {
    setNotice(message);
  }

  // Update one notification
  async function updateItem(id, changes) {
    try {
      const data = await notificationsApi.patchApiNotificationsId(id, changes);

      setItems((current) =>
        current.map((item) => (item._id === id ? data.notification : item)),
      );

      setDetailItem((current) =>
        current?._id === id ? data.notification : current,
      );

      return true;
    } catch (error) {
      setNotice(
        error.response?.data?.message || "Could not update notification.",
      );
      return false;
    }
  }

  // Analyze one notification
  async function analyzeItem(id) {
    try {
      const data = await notificationsApi.postApiNotificationsIdAnalyze(id);

      setItems((current) =>
        current.map((item) => (item._id === id ? data.notification : item)),
      );

      setDetailItem((current) =>
        current?._id === id ? data.notification : current,
      );

      setNotice(
        data.notification.aiSource === "ai"
          ? "Notification analyzed with AI."
          : "Notification analyzed with local rules.",
      );

      return true;
    } catch (error) {
      setNotice(
        error.response?.data?.message || "Could not analyze notification.",
      );
      return false;
    }
  }

  // Delete one notification
  async function deleteItem(id) {
    try {
      await notificationsApi.deleteApiNotificationsId(id);

      setItems((current) => current.filter((item) => item._id !== id));

      setDetailItem(null);
      setNotice("Notification deleted.");

      return true;
    } catch (error) {
      setNotice(
        error.response?.data?.message || "Could not delete notification.",
      );
      return false;
    }
  }

  // AI urgency classification and triage
  async function classifyNotifications() {
    if (!activeItems.length) {
      setNotice("Add a notification first.");
      return;
    }

    try {
      setBusy(true);
      setNotice("");

      const data = await aiApi.postApiAiTriage();

      const updates = new Map(
        (data.updated || []).map((item) => [item._id, item]),
      );

      setItems((current) =>
        current.map((item) => updates.get(item._id) || item),
      );

      setNotice(
        data.source === "ai"
          ? `AI analyzed ${data.count} notification(s).`
          : `Rule-based analysis processed ${data.count} notification(s).`,
      );
    } catch (error) {
      setNotice(error.response?.data?.message || "AI triage failed.");
    } finally {
      setBusy(false);
    }
  }

  // AI-powered notification search
  async function runSmartSearch() {
    if (!query.trim()) {
      setNotice("Enter a search phrase first.");
      return;
    }

    try {
      setSmartBusy(true);

      const data = await aiApi.postApiAiSearch({
        query,
      });

      setSmartResults((data.rows || []).map((item) => item._id));

      setSmartExplanation(data.explanation || "");

      setNotice(
        data.source === "ai"
          ? "AI search applied to your inbox."
          : "Keyword search applied. Configure OPENAI_API_KEY for natural-language search.",
      );
    } catch (error) {
      setNotice(
        error.response?.data?.message || "Could not search notifications.",
      );
    } finally {
      setSmartBusy(false);
    }
  }

  // Bulk update notifications
  async function updateSelected(patch) {
    if (!selectedIds.length) return;

    try {
      await notificationsApi.patchApiNotificationsBulk({
        ids: selectedIds,
        patch,
      });

      setSelectedIds([]);
      await loadNotifications();

      setNotice("Selected notifications updated.");
    } catch (error) {
      setNotice(
        error.response?.data?.message ||
          "Could not update selected notifications.",
      );
    }
  }

  useEffect(() => {
    if (["inbox", "priority", "overview"].includes(activePage)) {
      setStatus("all");
    }
  }, [activePage]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-serif">
      {/* Mobile navigation */}
      <nav
        aria-label="Workspace pages"
        className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-2 py-2 lg:hidden"
      >
        {pages.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => selectPage(key)}
            className={`shrink-0 rounded-lg px-3 py-2 text-[11px] font-semibold ${
              activePage === key ? "bg-sky-50 text-sky-800" : "text-slate-500"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      <Main
        activePage={activePage}
        user={user}
        busy={busy}
        loading={loading}
        activeItems={activeItems}
        unread={unread}
        important={important}
        critical={critical}
        notice={notice}
        showNotice={showNotice}
        setNotice={setNotice}
        loadNotifications={loadNotifications}
        visibleItems={visibleItems}
        filters={filters}
        status={status}
        setStatus={setStatus}
        query={query}
        setQuery={setQuery}
        selectedIds={selectedIds}
        setSelectedIds={setSelectedIds}
        smartBusy={smartBusy}
        smartExplanation={smartExplanation}
        setSmartResults={setSmartResults}
        setSmartExplanation={setSmartExplanation}
        updateSelected={updateSelected}
        updateItem={updateItem}
        setDetailItem={setDetailItem}
        runSmartSearch={runSmartSearch}
        classifyNotifications={classifyNotifications}
        pages={pages}
        onUserUpdated={onUserUpdated}
        onIntegration={() => selectPage("integrations")}
      />

      {detailItem && (
        <NotificationDetail
          item={detailItem}
          onAnalyze={analyzeItem}
          onClose={() => setDetailItem(null)}
          onDelete={deleteItem}
          onNotice={showNotice}
          onUpdate={updateItem}
        />
      )}
    </div>
  );
};

export default Dashboard;
