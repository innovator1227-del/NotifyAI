import { useEffect, useState } from "react";

import api from "../../services/api.js";
import { getAi } from "../../api/generated/endpoints/ai/ai.js";
import SummaryHeader from "./SummaryHeader.jsx";
import DiestResult from "./DiestResult.jsx";
import ChatInbox from "./ChatInbox.jsx";

const aiApi = getAi();

const getResponseData = (response) => response?.data ?? response;

const SummariesPage = ({ onNotice }) => {
  const [digests, setDigests] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [hours, setHours] = useState(24);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notificationsLoading, setNotificationsLoading] = useState(true);

  const [replyLoading, setReplyLoading] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});

  async function loadDigests() {
    setLoading(true);

    try {
      const response = await aiApi.getApiAiDigests();
      const data = getResponseData(response);

      setDigests(data.digests || []);
    } catch (error) {
      onNotice?.(error.response?.data?.message || "Could not load digests.");
    } finally {
      setLoading(false);
    }
  }

  async function loadNotifications() {
    setNotificationsLoading(true);

    try {
      const response = await api.get("/notifications", {
        params: { limit: 20 },
      });

      const data = getResponseData(response);
      const rows = data.notifications || data.items || data.rows || [];

      // Keep the API's returned order.
      // Urgency sorting belongs in the Priority Inbox page.
      setNotifications(rows);
    } catch (error) {
      onNotice?.(
        error.response?.data?.message ||
          "Could not load notifications for reply generation.",
      );
    } finally {
      setNotificationsLoading(false);
    }
  }

  useEffect(() => {
    void loadDigests();
    void loadNotifications();
    const timer = setInterval(() => void loadNotifications(), 5000);
    return () => clearInterval(timer);
  }, []);

  async function generateDigest() {
    setBusy(true);

    try {
      const response = await aiApi.postApiAiDigests({ hours });
      const data = getResponseData(response);

      if (data.digest) {
        setDigests((current) => [data.digest, ...current]);
      }

      onNotice?.(
        data.digest?.source === "ai"
          ? "AI digest generated and saved."
          : "Digest generated with local rules. Configure OPENAI_API_KEY to enable AI summaries.",
      );
    } catch (error) {
      onNotice?.(error.response?.data?.message || "Could not generate digest.");
    } finally {
      setBusy(false);
    }
  }

  async function generateReply(notification) {
    setReplyLoading(notification._id);

    try {
      const response = await api.post("/ai/draft-reply", {
        notificationId: notification._id,
      });

      const data = getResponseData(response);

      setReplyDrafts((current) => ({
        ...current,
        [notification._id]: data.draft,
      }));

      onNotice?.("AI reply generated successfully.");
    } catch (error) {
      onNotice?.(error.response?.data?.message || "Could not generate reply.");
    } finally {
      setReplyLoading(null);
    }
  }

  const sendReply = async (notificationId) => {
    try {
      await api.post("/ai/send-reply", {
        notificationId,
        text: replyDrafts[notificationId],
      });
      updateReply(notificationId, ""); // clears the input
      await loadNotifications(); // shows the reply in the chat
      onNotice?.("Reply sent.");
    } catch (error) {
      onNotice?.(error.response?.data?.message || "Sending failed.");
    }
  };

  function updateReply(notificationId, value) {
    setReplyDrafts((current) => ({
      ...current,
      [notificationId]: value,
    }));
  }

  return (
    <div className="space-y-6">
      {/* Notification Digests */}

      <SummaryHeader
        setHours={setHours}
        generateDigest={generateDigest}
        hours={hours}
        busy={busy}
      />

      {/* Saved Digests */}
      <DiestResult digests={digests} loading={loading} />
      {/* AI Reply Assistant */}

      <ChatInbox
        notifications={notifications}
        replyDrafts={replyDrafts}
        generateReply={generateReply}
        updateReply={updateReply}
        replyLoading={replyLoading}
        sendReply={sendReply}
      />
    </div>
  );
};

export default SummariesPage;
