import { useState } from "react";
import { Bell, LoaderCircle, Save, X } from "lucide-react";
import api from "../services/api.js";

const platforms = [
  "Other",
  "Facebook",
  "Instagram",
  "X",
  "LinkedIn",
  "YouTube",
  "Telegram",
];

const QuickAdd = ({ onCreated, onNotice, onClose }) => {
  const [form, setForm] = useState({
    platform: "Other",
    senderName: "",
    senderUsername: "",
    message: "",
  });

  const [busy, setBusy] = useState(false);

  function update(key, value) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setBusy(true);

    try {
      const { data } = await api.post("/notifications", form);

      onCreated?.(data.notification);
      onNotice?.(data.analysisError || "Notification added successfully.");
      onClose?.();
    } catch (error) {
      onNotice?.(
        error.response?.data?.message || "Could not add notification.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onClose?.();
        }
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <Bell size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Add Notification
              </h2>
              <p className="text-xs text-slate-500">
                Add a notification to your NotifyAI inbox.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={submit} className="space-y-5 p-6">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Platform
            </label>

            <select
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              value={form.platform}
              onChange={(event) => update("platform", event.target.value)}
            >
              {platforms.map((platform) => (
                <option key={platform} value={platform}>
                  {platform}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Sender name
              </label>

              <input
                type="text"
                placeholder="e.g. John Doe"
                maxLength={120}
                required
                value={form.senderName}
                onChange={(event) => update("senderName", event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Username (Optional)
              </label>

              <input
                type="text"
                placeholder="e.g. @johndoe"
                maxLength={120}
                value={form.senderUsername}
                onChange={(event) =>
                  update("senderUsername", event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-700">
                Notification message
              </label>

              <span className="text-xs text-slate-400">
                {form.message.length}/4000
              </span>
            </div>

            <textarea
              placeholder="Write or paste the notification message here..."
              maxLength={4000}
              required
              rows={6}
              value={form.message}
              onChange={(event) => update("message", event.target.value)}
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
            <p className="text-sm font-semibold text-indigo-900">
              AI-powered analysis
            </p>
            <p className="mt-1 text-xs leading-5 text-indigo-700">
              NotifyAI can automatically analyze this notification when
              automatic analysis is enabled in your settings.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? (
                <LoaderCircle className="animate-spin" size={17} />
              ) : (
                <Save size={17} />
              )}
              {busy ? "Saving..." : "Save Notification"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuickAdd;
