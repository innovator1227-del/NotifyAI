const SMSHUB_BASE_URL = process.env.SMSHUB_BASE_URL || "https://api.smshub.et";

const sendViaSmsHub = async (msisdn, text) => {
  const response = await fetch(`${SMSHUB_BASE_URL}/api/sms`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.SMSHUB_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ msisdn, text }),
    signal: AbortSignal.timeout(15000),
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(
      `SMSHub ${response.status} ${body.error_type || "error"}: ${body.message || response.statusText}`,
    );
    error.status = response.status;
    error.errorType = body.error_type;
    error.requestId = body.request_id;
    throw error;
  }
  return body.data;
};

const sendSms = async (to, text) => {
  const provider = process.env.SMS_PROVIDER || "console";

  if (provider === "smshub") {
    return sendViaSmsHub(to, text);
  }

  // Development fallback: print the SMS instead of sending it
  console.log(`[SMS to ${to}] ${text}`);
};

export default sendSms;
