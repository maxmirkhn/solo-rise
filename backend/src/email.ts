// Sending emails (used for "Forgot password").
//
// Uses Resend (resend.com, free plan: 100 emails/day) through its simple HTTP API — no extra package.
//   RESEND_API_KEY  = your Resend API key (backend/.env locally, Render dashboard online)
//   EMAIL_FROM      = who the email is from. Until you verify your own domain in Resend,
//                     keep the default "onboarding@resend.dev" (Resend then only delivers
//                     to the email address of your own Resend account — fine for testing).
//
// No API key while developing? The email is printed in the terminal instead, so you can
// still copy the reset link and test everything.

const isProd = process.env.NODE_ENV === "production";

type Email = { to: string; subject: string; text: string; html: string };

export async function sendEmail(email: Email) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    if (isProd) {
      console.error("RESEND_API_KEY is not set — cannot send email to", email.to);
      return;
    }
    // Development fallback: show the email in the terminal
    console.log(`\n📧 [DEV EMAIL — not really sent]\nTo: ${email.to}\nSubject: ${email.subject}\n\n${email.text}\n`);
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "Solo Rise <onboarding@resend.dev>",
      to: [email.to],
      subject: email.subject,
      text: email.text,
      html: email.html,
    }),
  });

  if (!res.ok) {
    // Log the reason, but don't crash the request (the user still gets the same answer)
    console.error("Email failed:", res.status, await res.text().catch(() => ""));
  }
}
