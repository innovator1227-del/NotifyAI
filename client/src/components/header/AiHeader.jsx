import {
  Bell,
  ChevronDown,
  LogOut,
  PanelLeft,
  Search,
  UserRound,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import api from "../../services/api.js";

const AiHeader = ({
  aiConfigured,
  signOut,
  user,
  onOpenProfile,
  onOpenNotifications,
  pages = [],
  activePage,
  onToggleSidebar,
  setQuery,
  setSmartResults,
  setSmartExplanation,
  query,
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(null);
  const profileMenuRef = useRef(null);
  const displayName = user?.name?.trim() || "Hutton";
  const firstName = displayName.split(/\s+/)[0];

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
    if (!profileOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setProfileOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [profileOpen]);

  return (
    <header className="sticky top-0 z-50 flex min-h-16 w-full flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-3 py-2 shadow-sm font-serif sm:px-5 lg:h-16 lg:flex-nowrap lg:px-8 lg:gap-4">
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

      <div className="ml-auto flex shrink-0 items-center gap-1.5 text-sm text-slate-900 sm:gap-6">
        <div className="flex items-center gap-2">
          <span
            className={`hidden h-2 w-2 rounded-full lg:block ${
              aiConfigured ? "bg-emerald-500" : "bg-blue-400"
            }`}
          />

          <span className="hidden sm:inline">
            {aiConfigured ? "AI connected" : "Local analysis"}
          </span>
        </div>

        <div>
          <button
            aria-label={
              notificationCount === null
                ? "Open notifications"
                : `Open notifications, ${notificationCount} total`
            }
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-sky-800 text-sky-300 shadow-sm transition-all duration-300 hover:scale-110"
            onClick={onOpenNotifications}
            title={
              notificationCount === null
                ? "Open notifications"
                : `${notificationCount} notifications`
            }
            type="button"
          >
            <Bell size={19} />
            {notificationCount > 0 && (
              <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-sky-600 px-1 text-center text-[10px] font-bold leading-5 text-sky-100">
                {notificationCount > 99 ? "99+" : notificationCount}
              </span>
            )}
          </button>
        </div>

        <div className="relative" ref={profileMenuRef}>
          <button
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            aria-label={`Open ${firstName}'s user menu`}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-2 text-slate-700 hover:bg-slate-50"
            onClick={() => setProfileOpen((open) => !open)}
            type="button"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              {firstName.charAt(0).toUpperCase() || <UserRound size={16} />}
            </span>
            <span className="hidden max-w-24 truncate text-xs font-semibold sm:inline">
              {firstName}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`hidden text-slate-400 transition-transform sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
              size={14}
            />
          </button>

          {profileOpen && (
            <div
              className="absolute right-0 top-full z-[60] mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
              role="menu"
            >
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="truncate text-sm font-bold text-slate-900">
                  {displayName}
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {user?.email || user?.phone || "Signed-in account"}
                </p>
              </div>
              <button
                className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                onClick={() => {
                  setProfileOpen(false);
                  onOpenProfile();
                }}
                role="menuitem"
                type="button"
              >
                <UserRound size={16} />
                Profile
              </button>
              <button
                className="flex w-full items-center gap-2 border-t border-slate-100 px-4 py-3 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
                onClick={signOut}
                role="menuitem"
                type="button"
              >
                <LogOut size={16} />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AiHeader;
