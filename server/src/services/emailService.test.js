import test from "node:test";
import assert from "node:assert/strict";
import { isSmtpConfigured, sendContactNotification } from "./emailService.js";
test("isSmtpConfigured requires host, user, and pass environment variables", () => {
  assert.equal(isSmtpConfigured({}), false);
  assert.equal(isSmtpConfigured({ SMTP_HOST: "smtp.example.com", SMTP_USER: "a@b.com" }), false);
  assert.equal(
    isSmtpConfigured({
      SMTP_HOST: "smtp.example.com",
      SMTP_USER: "a@b.com",
      SMTP_PASS: "app-pass"
    }),
    true
  );
});
test("sendContactNotification degrades gracefully when SMTP env vars are unset", async () => {
  const prevHost = process.env.SMTP_HOST;
  const prevUser = process.env.SMTP_USER;
  const prevPass = process.env.SMTP_PASS;
  delete process.env.SMTP_HOST;
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;
  try {
    const res = await sendContactNotification(
      {
        id: "msg-test1234",
        fullName: "Test User",
        email: "test@example.com",
        subject: "Hello",
        message: "Testing graceful fallback when SMTP is not configured.",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      },
      "onkarbirangal564@gmail.com"
    );
    assert.deepEqual(res, { sent: false, reason: "unconfigured" });
  } finally {
    if (prevHost !== void 0) process.env.SMTP_HOST = prevHost;
    if (prevUser !== void 0) process.env.SMTP_USER = prevUser;
    if (prevPass !== void 0) process.env.SMTP_PASS = prevPass;
  }
});
