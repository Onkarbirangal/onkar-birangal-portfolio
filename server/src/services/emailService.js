import nodemailer from "nodemailer";
function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function isSmtpConfigured(env = process.env) {
  const host = env.SMTP_HOST?.trim();
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_PASS?.trim();
  return Boolean(host && user && pass);
}
async function sendContactNotification(payload, recipientEmail) {
  if (!isSmtpConfigured()) {
    return { sent: false, reason: "unconfigured" };
  }
  const host = process.env.SMTP_HOST.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER.trim();
  const pass = process.env.SMTP_PASS.trim();
  const toAddress = (process.env.ADMIN_EMAIL || recipientEmail || user).trim();
  try {
    const transporter = nodemailer.createTransport({
      host,
      port: Number.isFinite(port) && port > 0 ? port : 587,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 6e3,
      greetingTimeout: 6e3,
      socketTimeout: 8e3
    });
    const textBody = [
      "New Portfolio Contact Message",
      `ID: ${payload.id}`,
      `From: ${payload.fullName} <${payload.email}>`,
      `Subject: ${payload.subject}`,
      `Received: ${payload.createdAt}`,
      "",
      payload.message
    ].join("\n");
    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #0b1020; color: #f8fafc; border-radius: 12px;">
        <p style="font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #22d3ee; margin: 0 0 8px;">Onkar Birangal Portfolio</p>
        <h2 style="margin: 0 0 16px; font-size: 20px; color: #ffffff;">New Contact Inquiry</h2>
        <p style="margin: 4px 0; font-size: 14px;"><strong>From:</strong> ${escapeHtml(payload.fullName)} (${escapeHtml(payload.email)})</p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Subject:</strong> ${escapeHtml(payload.subject)}</p>
        <p style="margin: 4px 0 16px; font-size: 12px; color: #94a3b8;">Message ID: ${escapeHtml(payload.id)} \xB7 ${escapeHtml(payload.createdAt)}</p>
        <div style="padding: 14px 16px; background: #141c2e; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); white-space: pre-wrap; font-size: 14px; line-height: 1.6; color: #e2e8f0;">${escapeHtml(payload.message)}</div>
      </div>
    `;
    await transporter.sendMail({
      from: `"Onkar Portfolio" <${user}>`,
      to: toAddress,
      replyTo: payload.email,
      subject: `[Portfolio Contact] ${payload.subject}`,
      text: textBody,
      html: htmlBody
    });
    return { sent: true };
  } catch (err) {
    console.error("[EmailService] Contact notification delivery failed:", err instanceof Error ? err.message : "Unknown error");
    return { sent: false, reason: "failed" };
  }
}
export {
  isSmtpConfigured,
  sendContactNotification
};
