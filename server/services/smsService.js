/**
 * SMS dispatch service.
 *
 * Three delivery modes, in priority order:
 *
 * 1. LOCAL SIM GATEWAY (100% free — uses your own SIM's SMS bundle)
 *    Set SMS_GATEWAY_URL in server/.env to the HTTP endpoint of an
 *    Android "SMS Gateway" app running on your phone (same WiFi as
 *    this server). The URL supports {to} and {message} placeholders:
 *
 *      SMS_GATEWAY_URL=http://192.168.1.5:8080/send?to={to}&message={message}
 *
 *    Popular free apps: "SMS Gateway" / "HTTP SMS Gateway" (Play Store).
 *    The server POSTs nothing external — your phone sends the SMS via
 *    your own SIM. Works with any Pakistani number your SIM can text.
 *
 * 2. TWILIO (free trial credit — requires signup at console.twilio.com)
 *      TWILIO_ACCOUNT_SID=ACxxxxxxxx
 *      TWILIO_AUTH_TOKEN=xxxxxxxx
 *      TWILIO_FROM_NUMBER=+1xxxxxxxxxx
 *
 * 3. SIMULATED (default — no configuration)
 *    Message is logged to the server console and recorded with
 *    status "simulated". The full alert → relief → SMS pipeline is
 *    still visible in the UI.
 *
 * Returns { status: 'sent' | 'simulated' | 'failed', provider, detail? }
 */

export function smsConfigured() {
  const { SMS_GATEWAY_URL, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER } = process.env;
  return Boolean(
    SMS_GATEWAY_URL || (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_FROM_NUMBER)
  );
}

export async function sendSms(to, body) {
  const { SMS_GATEWAY_URL, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER } = process.env;

  // ── Mode 1: local SIM gateway (free, own SIM) ──
  if (SMS_GATEWAY_URL) {
    try {
      const url = SMS_GATEWAY_URL
        .replace('{to}', encodeURIComponent(to))
        .replace('{message}', encodeURIComponent(body));
      const res = await fetch(url);
      if (res.ok) {
        console.log(`[SMS:sent] Delivered to ${to} via local SIM gateway`);
        return { status: 'sent', provider: 'local-gateway' };
      }
      const detail = await res.text().catch(() => `HTTP ${res.status}`);
      console.warn(`[SMS:failed] Local gateway rejected send to ${to}:`, detail);
      return { status: 'failed', provider: 'local-gateway', detail };
    } catch (err) {
      console.warn(`[SMS:failed] Local gateway unreachable (${err.message}) — is the phone on the same WiFi?`);
      return { status: 'failed', provider: 'local-gateway', detail: err.message };
    }
  }

  // ── Mode 2: Twilio ──
  if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_FROM_NUMBER) {
    try {
      const auth = Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString('base64');
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            To: to,           // E.164, e.g. +923001234567
            From: TWILIO_FROM_NUMBER,
            Body: body,
          }),
        }
      );

      if (!res.ok) {
        const detail = await res.text();
        console.warn(`[SMS:failed] Twilio rejected send to ${to}:`, detail);
        return { status: 'failed', provider: 'twilio', detail };
      }

      console.log(`[SMS:sent] Delivered to ${to} via Twilio`);
      return { status: 'sent', provider: 'twilio' };
    } catch (err) {
      console.warn(`[SMS:failed] Network error sending to ${to}:`, err.message);
      return { status: 'failed', provider: 'twilio', detail: err.message };
    }
  }

  // ── Mode 3: simulated ──
  console.log(`\n[SMS:simulated] To: ${to}`);
  console.log(`[SMS:simulated] Body: ${body}\n`);
  return {
    status: 'simulated',
    provider: 'console',
    detail: 'No SMS provider configured — set SMS_GATEWAY_URL (free, own SIM) or Twilio credentials in server/.env',
  };
}
