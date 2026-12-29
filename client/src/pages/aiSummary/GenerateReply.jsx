import {
  AlertCircle,
  Cpu,
  LoaderCircle,
  MessageSquare,
  Send,
} from "lucide-react";
import React from "react";
import api from "../../services/api";

const GenerateReply = ({
  notificationsLoading,
  notifications,
  generateReply,
  updateReply,
  replyLoading,
  replyDrafts,
}) => {
  const sendReply = async (notificationId) => {
    try {
      await api.post("/ai/send-reply", {
        notificationId,
        text: replyDrafts[notificationId],
      });
      alert("Reply sent");
    } catch (error) {
      alert(error.response?.data?.message || "Sending failed");
    }
  };
  return (
    <div>
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-2 text-sky-600">
            <Cpu size={20} />
          </div>

          <div>
            <h2 className="font-display text-sm font-bold text-slate-900">
              AI Reply Assistant
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Generate and edit contextual replies to your recent notifications.
            </p>
          </div>
        </div>

        {notificationsLoading ? (
          <div className="flex justify-center rounded-xl border border-slate-200 bg-white py-12 text-slate-400">
            <LoaderCircle className="animate-spin" size={20} />
          </div>
        ) : notifications.length ? (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <article
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                key={notification._id}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900">
                      {notification.senderName || "Unknown sender"}
                    </h3>

                    <p className="mt-1 text-[11px] text-slate-400">
                      {notification.platform} ·{" "}
                      {new Date(notification.receivedAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {notification.message}
                </p>

                <button
                  className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-sky-800 px-3 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-50"
                  disabled={replyLoading === notification._id}
                  onClick={() => void generateReply(notification)}
                >
                  {replyLoading === notification._id ? (
                    <LoaderCircle className="animate-spin" size={14} />
                  ) : (
                    <Cpu size={14} />
                  )}

                  {replyLoading === notification._id
                    ? "Generating reply..."
                    : replyDrafts[notification._id] !== undefined
                      ? "Regenerate reply"
                      : "Generate reply"}
                </button>

                {replyDrafts[notification._id] !== undefined && (
                  <div className="mt-4 rounded-lg border border-indigo-100 bg-indigo-50/50 p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <MessageSquare className="text-sky-600" size={15} />

                      <h4 className="text-xs font-bold text-slate-800">
                        AI suggested reply
                      </h4>
                    </div>

                    <textarea
                      className="min-h-28 w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                      value={replyDrafts[notification._id]}
                      onChange={(event) =>
                        updateReply(notification._id, event.target.value)
                      }
                      placeholder="Edit your reply..."
                    />

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[10px] text-slate-500">
                        Review and edit your AI-generated reply before sending.
                      </p>

                      <pre className="text-xs text-red-600">
                        {JSON.stringify({
                          platform: notification.platform,
                          chatId: notification.chatId,
                          receivedAt: notification.receivedAt,
                        })}
                      </pre>

                      <button
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-sky-800 px-4 text-xs font-bold text-white disabled:opacity-50"
                        disabled={
                          notification.platform !== "Telegram" ||
                          !notification.chatId
                        }
                        onClick={() => void sendReply(notification._id)}
                      >
                        <Send size={14} />
                        Send reply
                      </button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
            <AlertCircle className="mx-auto text-slate-400" size={24} />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No notifications available
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Your recent notifications will appear here when available.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default GenerateReply;
