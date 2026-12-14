import nodemailer from "nodemailer";

export async function sendResetEmail(to, resetUrl) {
  if (process.env.BREVO_API_KEY) {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json",
        accept: "application/json"
      },
      body: JSON.stringify({
        sender: { name: "SapphireIQ RealEstate", email: process.env.BREVO_SENDER_EMAIL },
        to: [{ email: to }],
        subject: "Reset your RealEstate password",
        textContent: `Use this link to reset your password. It expires in 15 minutes: ${resetUrl}`
      })
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Brevo email failed (${response.status}): ${errorText}`);
    }
    return;
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn("SMTP is not configured. Password reset link:", resetUrl);
    return;
  }
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST, port: Number(SMTP_PORT || 587),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS }
  });
  await transporter.sendMail({
    from: SMTP_FROM || SMTP_USER, to,
    subject: "Reset your RealEstate password",
    text: `Use this link to reset your password. It expires in 15 minutes: ${resetUrl}`
  });
}
