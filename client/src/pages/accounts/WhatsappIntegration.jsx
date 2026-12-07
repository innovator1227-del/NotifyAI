import MetaIntegrationPage from "./MetaIntegration";

const WhatsAppIntegration = () => (
  <MetaIntegrationPage
    name="WhatsApp"
    description="Connect WhatsApp Business Platform to organize incoming business messages using NotifyAI."
    accountType="WhatsApp Business Account"
    method="WhatsApp Embedded Signup"
    capabilities={[
      "Incoming text messages",
      "Image and document events",
      "Audio and video message events",
      "AI notification prioritization",
    ]}
    setupSteps={[
      "Start WhatsApp Business account authorization.",
      "Sign in to your Meta Business account.",
      "Select or create a WhatsApp Business Account.",
      "Connect and authorize a business phone number.",
    ]}
    documentationUrl="https://developers.facebook.com/docs/whatsapp/"
  />
);

export default WhatsAppIntegration;
