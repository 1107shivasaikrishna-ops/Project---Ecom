import nodemailer from "nodemailer";

interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
}

interface OrderEmailItem {
  name: string;
  quantity: number;
  price: number;
}

// Create a transporter using SMTP
// By default, you can use Gmail for testing if you have an App Password.
// Or you can configure SendGrid, AWS SES, Resend SMTP, etc.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER, // e.g., your-email@gmail.com
    pass: process.env.SMTP_PASS, // e.g., your-app-password
  },
});

export const sendMail = async ({ to, subject, html }: SendMailOptions) => {
  try {
    // If SMTP_USER is not configured, we'll log the email to the console instead of failing
    // so that the app doesn't crash in development if the user hasn't set up SMTP yet.
    if (!process.env.SMTP_USER) {
      console.log("-------------------------------------------------------");
      console.log("Mock Email Sent (SMTP_USER not configured):");
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log("HTML:", html);
      console.log("-------------------------------------------------------");
      return { success: true, message: "Mock email logged." };
    }

    const info = await transporter.sendMail({
      from: `"Srinivasa Computers" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });

    console.log("Message sent: %s", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending email:", error);
    return { success: false, error };
  }
};

export const generateOrderConfirmationEmail = (orderId: string, customerName: string, items: OrderEmailItem[], totalAmount: number) => {
  const itemsHtml = items.map(item => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #333;">${item.name}</td>
      <td style="padding: 10px; border-bottom: 1px solid #333; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #333; text-align: right;">₹${item.price.toLocaleString("en-IN")}</td>
    </tr>
  `).join("");

  return `
    <div style="font-family: Arial, sans-serif; background-color: #121212; color: #ffffff; padding: 30px; max-width: 600px; margin: 0 auto; border-radius: 8px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #C8A96B; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">Srinivasa Computers</h1>
        <p style="color: #A1A1AA; font-size: 14px; margin-top: 5px;">Order Confirmation</p>
      </div>
      
      <p style="font-size: 16px;">Hello <strong>${customerName}</strong>,</p>
      <p style="font-size: 15px; color: #d1d5db; line-height: 1.5;">Thank you for your order! We've received your request and are processing it. Your order ID is <strong style="color: #C8A96B;">#${orderId.substring(0, 8).toUpperCase()}</strong>.</p>
      
      <div style="background-color: #1A1A1A; border: 1px solid #333; border-radius: 6px; padding: 20px; margin: 25px 0;">
        <h3 style="color: #C8A96B; margin-top: 0; border-bottom: 1px solid #333; padding-bottom: 10px;">Order Summary</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <thead>
            <tr>
              <th style="text-align: left; padding: 10px; border-bottom: 2px solid #444; color: #A1A1AA;">Item</th>
              <th style="text-align: center; padding: 10px; border-bottom: 2px solid #444; color: #A1A1AA;">Qty</th>
              <th style="text-align: right; padding: 10px; border-bottom: 2px solid #444; color: #A1A1AA;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="text-align: right; padding: 15px 10px; font-weight: bold;">Total:</td>
              <td style="text-align: right; padding: 15px 10px; font-weight: bold; color: #C8A96B; font-size: 16px;">₹${totalAmount.toLocaleString("en-IN")}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      
      <p style="font-size: 14px; color: #9ca3af; text-align: center; margin-top: 30px;">If you have any questions about your order, please contact our support.</p>
    </div>
  `;
};