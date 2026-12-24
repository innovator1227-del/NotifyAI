import crypto from "crypto";
import MetaConnection from "../models/meta.js";

import metaOAuthState from "../models/metaOAuthState.js";
import { encryptMetaToken } from "../utilis/metaTokenCrypto.js";

const GRAPH_VERSION = process.env.META_GRAPH_API_VERSION || "v27.0";

const getUserId = (req) => req.userId;

const getGraphUrl = (path) =>
  `https://graph.facebook.com/${GRAPH_VERSION}/${path}`;

const graphGet = async (path, params = {}) => {
  const url = new URL(getGraphUrl(path));

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok || data.error) {
    throw new Error(data.error?.message || "Meta Graph API request failed");
  }

  return data;
};

const graphPost = async (path, params = {}) => {
  const response = await fetch(getGraphUrl(path), {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(params),
  });

  const data = await response.json();

  if (!response.ok || data.error) {
    throw new Error(data.error?.message || "Meta Graph API request failed");
  }

  return data;
};

// 1. Start Facebook Login
const startFacebookOAuth = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { META_APP_ID, META_OAUTH_REDIRECT_URI } = process.env;

    if (!META_APP_ID || !META_OAUTH_REDIRECT_URI) {
      return res.status(500).json({
        message: "Meta OAuth environment variables are missing",
      });
    }

    const state = crypto.randomBytes(32).toString("hex");
    const stateHash = crypto.createHash("sha256").update(state).digest("hex");

    await metaOAuthState.create({
      stateHash,
      user: userId,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    const scopes = [
      "pages_show_list",
      "pages_read_engagement",
      "pages_manage_metadata",
      "instagram_basic",
      "instagram_manage_comments",
    ];

    const url = new URL(
      `https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth`,
    );

    url.searchParams.set("client_id", META_APP_ID);
    url.searchParams.set("redirect_uri", META_OAUTH_REDIRECT_URI);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", scopes.join(","));
    url.searchParams.set("state", state);

    return res.json({
      success: true,
      authorizationUrl: url.toString(),
    });
  } catch (error) {
    console.error("Facebook OAuth start error:", error);
    return res.status(500).json({
      message: "Could not start Facebook authorization",
    });
  }
};

// 2. Handle Facebook Login callback
const completeFacebookOAuth = async (req, res) => {
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

  try {
    const { code, state, error } = req.query;

    if (error || !code || !state) {
      return res.redirect(
        `${clientUrl}/app/integrations/facebook?meta_error=authorization_failed`,
      );
    }

    const stateHash = crypto.createHash("sha256").update(state).digest("hex");

    const savedState = await metaOAuthState.findOneAndDelete({
      stateHash,
      expiresAt: { $gt: new Date() },
    });

    if (!savedState) {
      return res.redirect(
        `${clientUrl}/app/integrations/facebook?meta_error=invalid_state`,
      );
    }

    const { META_APP_ID, META_APP_SECRET, META_OAUTH_REDIRECT_URI } =
      process.env;

    if (!META_APP_ID || !META_APP_SECRET || !META_OAUTH_REDIRECT_URI) {
      throw new Error("Meta OAuth environment variables are missing");
    }

    // Exchange authorization code for short-lived token
    const shortToken = await graphGet("oauth/access_token", {
      client_id: META_APP_ID,
      client_secret: META_APP_SECRET,
      redirect_uri: META_OAUTH_REDIRECT_URI,
      code,
    });

    // Exchange for long-lived user token
    const longToken = await graphGet("oauth/access_token", {
      grant_type: "fb_exchange_token",
      client_id: META_APP_ID,
      client_secret: META_APP_SECRET,
      fb_exchange_token: shortToken.access_token,
    });

    const userAccessToken = longToken.access_token;

    // Retrieve the user's Facebook Pages and linked Instagram accounts
    const pageResult = await graphGet("me/accounts", {
      fields:
        "id,name,access_token,tasks,instagram_business_account{id,username}",
      limit: "100",
      access_token: userAccessToken,
    });

    const pages = pageResult.data || [];

    if (!pages.length) {
      return res.redirect(
        `${clientUrl}/app/integrations/facebook?meta_error=no_pages`,
      );
    }

    let instagramCount = 0;
    const warnings = [];

    for (const page of pages) {
      console.log("FACEBOOK PAGE CONNECTED:", {
        name: page.name,
        id: page.id,
      });
      if (!page.id || !page.access_token) continue;

      const encryptedPageToken = encryptMetaToken(page.access_token);

      // Save Facebook Page connection
      await MetaConnection.findOneAndUpdate(
        {
          platform: "Facebook",
          accountId: page.id,
        },
        {
          $set: {
            user: savedState.user,
            platform: "Facebook",
            accountId: page.id,
            accountName: page.name || "Facebook Page",
            accessToken: encryptedPageToken,
            status: "connected",
            tokenExpiresAt: null,
          },
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        },
      );

      // Subscribe the Facebook Page to feed webhook events
      try {
        await graphPost(`${page.id}/subscribed_apps`, {
          subscribed_fields: "feed",
          access_token: page.access_token,
        });

        const result = await graphGet(`${page.id}/subscribed_apps`, {
          access_token: page.access_token,
        });

        console.log(
          "PAGE WEBHOOK VERIFICATION:",
          JSON.stringify(result.data, null, 2),
        );
        console.log("Facebook Page webhook subscription successful:", page.id);
      } catch (subscriptionError) {
        console.error(
          `Facebook Page subscription failed (${page.id}):`,
          subscriptionError.message,
        );
        warnings.push("Some Facebook Page webhook subscriptions failed");
      }

      // Save linked Instagram Professional account, if available
      const instagram = page.instagram_business_account;

      if (instagram?.id) {
        await MetaConnection.findOneAndUpdate(
          {
            platform: "Instagram",
            accountId: instagram.id,
          },
          {
            $set: {
              user: savedState.user,
              platform: "Instagram",
              accountId: instagram.id,
              accountName: instagram.username || "Instagram account",
              accessToken: encryptedPageToken,
              status: "connected",
              tokenExpiresAt: null,
            },
          },
          {
            upsert: true,
            new: true,
            setDefaultsOnInsert: true,
          },
        );

        instagramCount += 1;
      }
    }

    const result = new URL(`${clientUrl}/app/integrations/facebook`);

    result.searchParams.set("meta", "connected");
    result.searchParams.set("pages", String(pages.length));
    result.searchParams.set("instagram", String(instagramCount));

    if (warnings.length) {
      result.searchParams.set("warning", "subscription");
    }

    return res.redirect(result.toString());
  } catch (error) {
    console.error("Facebook OAuth callback error:", error);

    return res.redirect(
      `${clientUrl}/app/integrations/facebook?meta_error=connection_failed`,
    );
  }
};

// 3. List the logged-in user's Meta connections
const listMetaConnections = async (req, res) => {
  try {
    const connections = await MetaConnection.find({
      user: getUserId(req),
    }).select("-accessToken");

    return res.json({
      success: true,
      connections,
    });
  } catch (error) {
    console.error("Meta connections error:", error);
    return res.status(500).json({
      message: "Could not retrieve Meta connections",
    });
  }
};

// 4. Disconnect a Facebook or Instagram account
const disconnectMetaConnection = async (req, res) => {
  try {
    const { platform, accountId } = req.params;

    if (!["Facebook", "Instagram"].includes(platform)) {
      return res.status(400).json({
        message: "Unsupported Meta platform",
      });
    }

    const connection = await MetaConnection.findOneAndUpdate(
      {
        user: getUserId(req),
        platform,
        accountId,
      },
      {
        $set: { status: "disconnected" },
      },
      { new: true },
    );

    if (!connection) {
      return res.status(404).json({
        message: "Connection not found",
      });
    }

    return res.json({
      success: true,
      message: `${platform} disconnected successfully`,
    });
  } catch (error) {
    console.error("Meta disconnect error:", error);
    return res.status(500).json({
      message: "Could not disconnect Meta account",
    });
  }
};

export {
  disconnectMetaConnection,
  listMetaConnections,
  completeFacebookOAuth,
  startFacebookOAuth,
};
