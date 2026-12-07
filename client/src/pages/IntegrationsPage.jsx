import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CircleCheck,
  CircleDashed,
  Facebook,
  Instagram,
  LoaderCircle,
  MessageCircle,
  RefreshCw,
} from "lucide-react";
import api from "../services/api.js";
import TelegramIntegration from "./accounts/TelegramIntegration.jsx";
import { Link } from "react-router-dom";

const metaProviders = [
  {
    name: "Facebook",
    description: "Page notifications, comments and interactions",
    path: "facebook",
    Icon: Facebook,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-50",
  },
  {
    name: "Instagram",
    description: "Comments, mentions and account interactions",
    path: "instagram",
    Icon: Instagram,
    iconColor: "text-pink-600",
    iconBg: "bg-pink-50",
  },
  {
    name: "WhatsApp",
    description: "WhatsApp Business messages and alerts",
    path: "whatsapp",
    Icon: MessageCircle,
    iconColor: "text-green-600",
    iconBg: "bg-green-50",
  },
];
const providerDescriptions = {
  X: "Updates and mentions",
  LinkedIn: "Work and network notifications",
  YouTube: "New videos and channel updates",
  Demo: "Sample notifications for exploring the inbox",
};

const IntegrationsPage = ({ onNotice, onSynced }) => {
  const [integrations, setIntegrations] = useState([]);
  const [providers, setProviders] = useState(
    Object.keys(providerDescriptions).filter(
      (provider) => provider !== "Telegram",
    ),
  );
  const [busyProvider, setBusyProvider] = useState("");

  async function loadIntegrations() {
    try {
      const { data } = await api.get("/integrations");
      setIntegrations(data.integrations);
      setProviders(
        data.providers.filter(
          (provider) =>
            !["Telegram", "Facebook", "Instagram", "WhatsApp"].includes(
              provider,
            ),
        ),
      );
    } catch (error) {
      onNotice(error.response?.data?.message || "Could not load integrations.");
    }
  }

  useEffect(() => {
    void loadIntegrations();
  }, []);

  async function syncProvider(provider) {
    setBusyProvider(provider);
    try {
      const { data } = await api.post("/integrations/sync-demo", { provider });
      setIntegrations((current) => [
        data.integration,
        ...current.filter((item) => item.provider !== provider),
      ]);
      onNotice(
        `Imported ${data.imported} new sample notification(s) from ${provider}.`,
      );
      onSynced();
    } catch (error) {
      onNotice(error.response?.data?.message || "Could not sync sample data.");
    } finally {
      setBusyProvider("");
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
        These are demo data sources for development and testing. Real
        social-platform connections require each provider&apos;s approved OAuth
        access and credentials; no live account is connected here.
      </div>

      <div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {metaProviders.map(
            ({ name, description, path, Icon, iconColor, iconBg }) => (
              <article
                key={name}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg}`}
                    >
                      <Icon size={21} className={iconColor} />
                    </div>

                    <div>
                      <h2 className="font-display text-sm font-bold text-slate-900">
                        {name}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        {description}
                      </p>
                    </div>
                  </div>

                  <CircleDashed size={19} className="text-slate-300" />
                </div>

                {/* Connection information */}
                <div className="mt-5">
                  <p className="text-xs leading-5 text-slate-500">
                    Connect your {name} account to receive notifications
                    directly in your NotifyAI inbox.
                  </p>
                </div>

                {/* Actions */}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to={`/app/integrations/${path}`}
                    className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold bg-sky-600 text-white"
                  >
                    Manage {name}
                    <ArrowUpRight size={14} />
                  </Link>

                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <RefreshCw size={14} />
                    Refresh
                  </button>
                </div>
              </article>
            ),
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <TelegramIntegration onNotice={onNotice} onSynced={onSynced} />
        {providers.map((provider) => {
          const integration = integrations.find(
            (item) => item.provider === provider,
          );
          const syncing = busyProvider === provider;
          return (
            <article
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              key={provider}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900">
                    {provider}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {providerDescriptions[provider]}
                  </p>
                </div>
                {integration ? (
                  <CircleCheck className="text-emerald-500" size={18} />
                ) : (
                  <CircleDashed className="text-slate-300" size={18} />
                )}
              </div>
              <p className="mt-4 text-[10px] text-slate-400">
                {integration?.lastSyncAt
                  ? `Sample data synced ${new Date(integration.lastSyncAt).toLocaleString()}`
                  : "No sample data synced"}
              </p>
              <button
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                disabled={Boolean(busyProvider)}
                onClick={() => void syncProvider(provider)}
              >
                {syncing ? (
                  <LoaderCircle className="animate-spin" size={14} />
                ) : (
                  <RefreshCw size={14} />
                )}
                {syncing ? "Syncing..." : "Load demo notifications"}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
};
export default IntegrationsPage;
