import "server-only";

/**
 * Sends one email through Resend's REST API (https://resend.com/docs/api-reference/emails/send-email).
 * Returns false instead of throwing: a failed email must never lose the lead we already saved.
 */
export async function sendEmail(to: string, email: { subject: string; text: string; html: string }): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject: email.subject, text: email.text, html: email.html }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("sendEmail failed", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (err) {
    console.error("sendEmail failed", err instanceof Error ? err.message : err);
    return false;
  }
}

export function siteUrl(request: Request): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin).replace(/\/$/, "");
}
