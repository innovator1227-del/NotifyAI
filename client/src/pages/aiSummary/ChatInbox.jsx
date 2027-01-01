import React, { useState } from "react";
import MediaMessage from "./MediaMessage";

const rank = { critical: 4, high: 3, medium: 2, low: 1 };

const ChatInbox = ({
  notifications,
  generateReply,
  updateReply,
  replyLoading,
  replyDrafts,
  sendReply,
}) => {
  const [selected, setSelected] = useState(null);
  const [sending, setSending] = useState(false);

  // One chat per person.
  const chats = {};
  [...notifications]
    .sort((a, b) => new Date(a.receivedAt) - new Date(b.receivedAt))
    .forEach((n) => {
      const key = `${n.platform}:${n.chatId || n.senderName}`;
      (chats[key] ||= []).push(n);
    });

  // Most urgent chat first.
  const keys = Object.keys(chats).sort((a, b) => {
    const x = chats[a].at(-1);
    const y = chats[b].at(-1);
    return (
      rank[y.priority] - rank[x.priority] ||
      y.importanceScore - x.importanceScore ||
      new Date(y.receivedAt) - new Date(x.receivedAt)
    );
  });

  const activeKey = chats[selected] ? selected : keys[0];
  if (!activeKey) return <p>No messages yet.</p>;

  const thread = chats[activeKey];
  const last = thread.at(-1);
  const draft = replyDrafts[last._id] ?? last.aiDraft ?? "";

  const history = thread
    .flatMap((n) => [
      {
        id: n._id,
        text: n.message,
        media: n.media,
        time: n.receivedAt,
        mine: false,
      },
      ...(n.replies || []).map((r) => ({
        id: r._id,
        text: r.text,
        time: r.sentAt,
        mine: true,
      })),
    ])
    .sort((a, b) => new Date(a.time) - new Date(b.time));

  const send = async () => {
    setSending(true);
    await sendReply(last._id, draft);
    setSending(false);
  };

  return (
    <div className="flex h-[32rem] gap-3">
      <aside className="w-1/3 overflow-y-auto rounded-xl border bg-white">
        {keys.map((key) => (
          <button
            key={key}
            onClick={() => setSelected(key)}
            className={`block w-full border-b p-3 text-left text-sm ${key === activeKey ? "bg-sky-50" : ""}`}
          >
            <b>{chats[key][0].senderName}</b>
            <span className="ml-2 text-[10px] uppercase text-red-600">
              {chats[key].at(-1).priority}
            </span>
            <p className="truncate text-xs text-slate-500">
              {chats[key].at(-1).message}
            </p>
          </button>
        ))}
      </aside>

      <section className="flex flex-1 flex-col rounded-xl border bg-white p-3">
        <div className="flex-1 space-y-2 overflow-y-auto">
          {history.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.mine ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[75%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm ${m.mine ? "bg-sky-800 text-white" : "bg-slate-100"}`}
              >
                {m.media?.fileId && <MediaMessage id={m.id} media={m.media} />}
                {m.text}
                <div className="text-[10px] opacity-60">
                  {new Date(m.time).toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}
        </div>

        <textarea
          className="mt-2 rounded-lg border p-2 text-sm"
          value={draft}
          placeholder="Type a reply..."
          onFocus={() => setSelected(activeKey)}
          onChange={(e) => updateReply(last._id, e.target.value)}
        />
        <div className="mt-2 flex justify-end gap-2 text-sm">
          <button
            className="rounded-lg border px-3 py-2"
            disabled={replyLoading === last._id}
            onClick={() => generateReply(last)}
          >
            {replyLoading === last._id ? "Generating..." : "New AI draft"}
          </button>
          <button
            className="rounded-lg bg-sky-800 px-4 py-2 text-white disabled:opacity-50"
            disabled={
              sending ||
              !draft.trim() ||
              !last.chatId ||
              last.platform !== "Telegram"
            }
            onClick={send}
          >
            Send
          </button>
        </div>
      </section>
    </div>
  );
};

export default ChatInbox;
