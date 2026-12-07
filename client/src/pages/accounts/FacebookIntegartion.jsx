import MetaIntegrationPage from "./MetaIntegration";

const FacebookIntegration = () => (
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
  />
);

export default FacebookIntegration;
