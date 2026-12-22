import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  CircleDashed,
  ExternalLink,
  Unplug,
} from "lucide-react";

const MetaIntegrationPage = ({
  name,
  description,
  accountType,
  method,
  capabilities,
  setupSteps,
  documentationUrl,
  onConnect,
  onDisconnect,
  connected = false,
  accountName = "",
  connecting = false,
  disconnecting = false,
}) => {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <button
        onClick={() => navigate("/app")}
        className="inline-flex items-center mt-6 gap-4 text-sm font-semibold text-slate-500 hover:text-blue-600"
      >
        <ArrowLeft size={16} />
        Back to integrations
      </button>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-gradient-to-r from-blue-50 to-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                NotifyAI Integration
              </span>

              <h1 className="mt-2 text-3xl font-bold text-slate-900">{name}</h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                {description}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-3 py-2">
              {connected ? (
                <CheckCircle2 size={16} className="text-emerald-500" />
              ) : (
                <CircleDashed size={16} className="text-slate-400" />
              )}

              <span className="text-xs font-semibold text-slate-700">
                {connected ? "Connected" : "Not connected"}
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-7">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                What NotifyAI can receive
              </h2>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {capabilities.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
                  >
                    <CheckCircle2
                      size={17}
                      className="shrink-0 text-blue-600"
                    />
                    <span className="text-xs font-medium text-slate-700">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Connection requirements
              </h2>

              <div className="mt-3 rounded-xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500">Account type</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {accountType}
                </p>

                <p className="mt-4 text-xs text-slate-500">Connection method</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {method}
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900">
                How to connect
              </h2>

              <div className="mt-4 space-y-4">
                {setupSteps.map((step, index) => (
                  <div key={step} className="flex gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600">
                      {index + 1}
                    </div>

                    <p className="pt-1 text-xs leading-5 text-slate-600">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              {connected ? (
                <>
                  <div className="flex items-center gap-2 text-emerald-600">
                    <CheckCircle2 size={18} />
                    <span className="text-sm font-semibold">
                      Connected successfully
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-slate-500">
                    Connected account
                  </p>

                  <p className="mt-1 break-all text-sm font-semibold text-slate-800">
                    {accountName || "Connected account"}
                  </p>

                  <button
                    onClick={onDisconnect}
                    disabled={disconnecting}
                    className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Unplug size={15} />
                    {disconnecting ? "Disconnecting..." : "Disconnect account"}
                  </button>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <CircleDashed size={18} className="text-slate-400" />
                    <span className="text-sm font-semibold text-slate-800">
                      Not connected
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-slate-500">
                    Connect your {name} account through Meta authorization to
                    receive supported notifications in NotifyAI.
                  </p>

                  <button
                    onClick={onConnect}
                    disabled={!onConnect || connecting}
                    className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-xs font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {connecting ? "Connecting..." : `Connect ${name}`}
                  </button>

                  {!onConnect && (
                    <p className="mt-2 text-center text-[10px] text-slate-400">
                      Backend OAuth integration is not configured yet.
                    </p>
                  )}
                </>
              )}
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <h3 className="text-xs font-bold text-slate-800">
                Your account security
              </h3>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Account access is managed through Meta authorization. Access
                tokens must be stored securely on the backend and never exposed
                to the browser.
              </p>
            </div>

            <a
              href={documentationUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 hover:underline"
            >
              Official platform documentation
              <ExternalLink size={13} />
            </a>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default MetaIntegrationPage;
