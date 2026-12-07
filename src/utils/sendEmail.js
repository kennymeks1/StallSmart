import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendPasswordResetEmail = async (email, resetUrl) => {
  // If no API key, log the link for development
  if (!process.env.RESEND_API_KEY && process.env.NODE_ENV === "develpment") {
    console.log("\n========================================");
    console.log("PASSWORD RESET LINK (Dev Mode - No RESEND_API_KEY):");
    console.log(resetUrl);
    console.log("========================================\n");
    return { success: true, devMode: true };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || "StallSmart <onboarding@resend.dev>",
      to: [email],
      subject: "Reset Your StallSmart Password",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Reset Your Password</h2>
          <p>You requested a password reset for your StallSmart account.</p>
          <p>Click the button below to set a new password. This link expires in 15 minutes.</p>
          <a href="${resetUrl}" 
             style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 8px; margin: 16px 0;">
            Reset Password
          </a>
          <p style="color: #64748b; font-size: 14px;">
            If you didn't request this, you can safely ignore this email.
          </p>
          <p style="color: #64748b; font-size: 12px;">
            Or copy this link: ${resetUrl}
          </p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      throw new Error(error.message);
    }

    return { success: true, data };
  } catch (err) {
    console.error("Email send failed:", err.message);
    // Fallback: still log the link so development isn't blocked
    console.log("\n========================================");
    console.log("PASSWORD RESET LINK (Email failed, use this):");
    console.log(resetUrl);
    console.log("========================================\n");
    throw err;
  }
};
