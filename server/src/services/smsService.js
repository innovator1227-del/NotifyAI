import dotenv from "dotenv";

const sendSms = async (to, body) => {
  const provider = process.env.SMS_PROVIDER || "console";

  if (provider === "twilio") {
    const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM } = process.env;
    const auth = Buffer.from(
      `${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`,
    ).toString("base64");
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ To: to, From: TWILIO_FROM, Body: body }),
      },
    );
    if (!response.ok) {
      throw new Error(
        `Twilio error ${response.status}: ${await response.text()}`,
      );
    }
    return;
  }

  // Development fallback: print the SMS instead of sending it
  console.log(`[SMS to ${to}] ${body}`);
};

export default sendSms;
