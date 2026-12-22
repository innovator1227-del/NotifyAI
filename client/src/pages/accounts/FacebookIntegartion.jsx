import { useCallback, useEffect, useState } from "react";
import { getMeta } from "../../api/generated/endpoints/meta/meta";
import MetaIntegrationPage from "./MetaIntegration";

const metaApi = getMeta();

const FacebookIntegration = () => {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [error, setError] = useState("");

  const loadConnections = useCallback(async () => {
    try {
      setError("");

      const response = await metaApi.getApiMetaConnections();

      const facebookConnections = (response.connections || []).filter(
        (connection) =>
          connection.platform === "Facebook" &&
          connection.status === "connected",
      );

      setConnections(facebookConnections);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load Facebook connections.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConnections();

    const params = new URLSearchParams(window.location.search);
    const metaError = params.get("meta_error");

    if (metaError) {
      const messages = {
        authorization_failed: "Facebook authorization was cancelled or failed.",
        invalid_state:
          "Your Facebook authorization session expired. Try again.",
        no_pages: "No Facebook Pages were found for your account.",
        connection_failed: "Facebook connection failed. Please try again.",
      };

      setError(messages[metaError] || "Facebook connection failed.");
    }
  }, [loadConnections]);

  const handleConnect = async () => {
    try {
      setConnecting(true);
      setError("");

      const response = await metaApi.getApiMetaOauthFacebook();

      if (!response.authorizationUrl) {
        throw new Error("Facebook authorization URL was not returned.");
      }

      window.location.href = response.authorizationUrl;
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Could not start Facebook authorization.",
      );
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    const account = connections[0];

    if (!account) return;

    try {
      setDisconnecting(true);
      setError("");

      await metaApi.deleteApiMetaConnectionsPlatformAccountId(
        "Facebook",
        account.accountId,
      );

      await loadConnections();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not disconnect the Facebook account.",
      );
    } finally {
      setDisconnecting(false);
    }
  };

  const connected = connections.length > 0;

  return (
    <div>
      {error && (
        <div className="mx-auto mt-4 max-w-5xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mx-auto max-w-5xl py-10 text-center text-sm text-slate-500">
          Loading Facebook connection...
        </div>
      ) : (
        <MetaIntegrationPage
          name="Facebook"
          description="Bring supported Facebook Page activity and interactions into your NotifyAI inbox."
          accountType="Facebook Page that you administer"
          method="Facebook Login / Meta OAuth"
          capabilities={[
            "Page feed activity",
            "Supported Page interactions",
            "Page comments",
            "AI notification prioritization",
          ]}
          setupSteps={[
            "Sign in using your Facebook account.",
            "Grant the requested Facebook permissions.",
            "Select the Facebook Page you administer.",
            "Authorize NotifyAI to receive supported Page events.",
          ]}
          documentationUrl="https://developers.facebook.com/docs/graph-api/webhooks/"
          connected={connected}
          accountName={connections[0]?.accountName || ""}
          onConnect={handleConnect}
          onDisconnect={handleDisconnect}
          connecting={connecting}
          disconnecting={disconnecting}
        />
      )}
    </div>
  );
};

export default FacebookIntegration;
