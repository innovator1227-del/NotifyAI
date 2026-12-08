import "dotenv/config";
const {
  META_APP_ID,
  META_APP_SECRET,
  META_WEBHOOK_VERIFY_TOKEN,
  META_GRAPH_API_VERSION = "v27.0",
  SERVER_PUBLIC_URL,
  META_PAGE_ID,
  META_PAGE_ACCESS_TOKEN,
} = process.env;

const required = {
  META_APP_ID,
  META_APP_SECRET,
  META_WEBHOOK_VERIFY_TOKEN,
  SERVER_PUBLIC_URL,
};

for (const [key, value] of Object.entries(required)) {
  if (!value) {
    console.error(`Missing environment variable: ${key}`);
    process.exit(1);
  }
}

const callbackUrl = `${SERVER_PUBLIC_URL.replace(/\/$/, "")}/api/meta/webhook`;

if (!callbackUrl.startsWith("https://")) {
  console.error("SERVER_PUBLIC_URL must use HTTPS.");
  process.exit(1);
}

const graphUrl = `https://graph.facebook.com/${META_GRAPH_API_VERSION}`;
const appAccessToken = `${META_APP_ID}|${META_APP_SECRET}`;

async function graphRequest(path, params, accessToken) {
  const url = `${graphUrl}/${path.replace(/^\//, "")}`;
  const body = new URLSearchParams({
    ...params,
    access_token: accessToken,
  });

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  const data = await response.json();

  if (!response.ok || data.error) {
    throw new Error(data.error?.message || JSON.stringify(data));
  }

  return data;
}

async function registerFacebookAppWebhook() {
  console.log("\n1. Registering Facebook app webhook...");

  const result = await graphRequest(
    `${META_APP_ID}/subscriptions`,
    {
      object: "page",
      callback_url: callbackUrl,
      verify_token: META_WEBHOOK_VERIFY_TOKEN,
      fields: "feed",
      include_values: "true",
    },
    appAccessToken,
  );

  console.log("Facebook app webhook registered:", result);
}

async function subscribeFacebookPage() {
  if (!META_PAGE_ID || !META_PAGE_ACCESS_TOKEN) {
    console.log("\n2. Facebook Page subscription skipped.");
    console.log(
      "Add META_PAGE_ID and META_PAGE_ACCESS_TOKEN after connecting your Page.",
    );
    return;
  }

  console.log("\n2. Subscribing Facebook Page...");

  const result = await graphRequest(
    `${META_PAGE_ID}/subscribed_apps`,
    {
      subscribed_fields: "feed",
    },
    META_PAGE_ACCESS_TOKEN,
  );

  console.log("Facebook Page subscribed:", result);
}

async function registerInstagramAppWebhook() {
  console.log("\n1b. Registering Instagram app webhook...");

  const result = await graphRequest(
    `${META_APP_ID}/subscriptions`,
    {
      object: "instagram",
      callback_url: callbackUrl,
      verify_token: META_WEBHOOK_VERIFY_TOKEN,
      fields: "comments,mentions",
      include_values: "true",
    },
    appAccessToken,
  );

  console.log("Instagram app webhook registered:", result);
}

async function main() {
  try {
    console.log("Starting NotifyAI Meta webhook registration...");
    console.log("Callback:", callbackUrl);
    console.log("Graph API:", META_GRAPH_API_VERSION);

    await registerFacebookAppWebhook();
    await subscribeFacebookPage();
    await registerInstagramAppWebhook();

    console.log("\nRegistration steps completed.");
    console.log(
      "Instagram and WhatsApp fields still need dashboard configuration.",
    );
  } catch (error) {
    console.error("\nMeta registration failed:");
    console.error(error.message);
    process.exitCode = 1;
  }
}

main();
