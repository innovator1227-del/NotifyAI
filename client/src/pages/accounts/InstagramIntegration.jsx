import MetaIntegrationPage from "./MetaIntegration.jsx";

const InstagramIntegration = () => (
  <MetaIntegrationPage
    name="Instagram"
    description="Manage supported Instagram professional-account comments, mentions, and messaging events in NotifyAI."
    accountType="Instagram Business or Creator account"
    method="Instagram API / Meta OAuth"
    capabilities={[
      "Comments",
      "Mentions",
      "Supported messaging events",
      "AI notification prioritization",
    ]}
    setupSteps={[
      "Sign in and authorize through Meta.",
      "Connect an eligible Instagram Professional account.",
      "Grant the required Instagram permissions.",
      "Enable the supported Instagram webhook subscriptions.",
    ]}
    documentationUrl="https://developers.facebook.com/docs/instagram-platform/"
  />
);

export default InstagramIntegration;
