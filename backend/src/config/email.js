const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT, 10) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('📧 Email skipped (SMTP not configured):', { to, subject });
      return null;
    }
    const info = await transporter.sendMail({
      from: `"Smart Job Portal" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html
    });
    console.log('📧 Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('📧 Email failed:', error.message);
    return null;
  }
};

const emailTemplates = {
  applicationReceived: (studentName, jobTitle, companyName) => ({
    subject: `Application Received - ${jobTitle}`,
    html: `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #6366f1;">Application Received!</h2>
        <p>Hi ${studentName},</p>
        <p>Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been received successfully.</p>
        <p>We'll notify you when there's an update on your application status.</p>
        <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="color: #6b7280; font-size: 14px;">Smart Job Portal Team</p>
      </div>
    `
  }),

  statusUpdate: (studentName, jobTitle, status) => ({
    subject: `Application Update - ${jobTitle}`,
    html: `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #6366f1;">Application Status Update</h2>
        <p>Hi ${studentName},</p>
        <p>Your application for <strong>${jobTitle}</strong> has been updated to: <strong style="color: ${status === 'Selected' ? '#10b981' : status === 'Rejected' ? '#ef4444' : '#f59e0b'};">${status}</strong></p>
        <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="color: #6b7280; font-size: 14px;">Smart Job Portal Team</p>
      </div>
    `
  }),

  interviewScheduled: (studentName, jobTitle, date, time, link) => ({
    subject: `Interview Scheduled - ${jobTitle}`,
    html: `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #6366f1;">Interview Scheduled!</h2>
        <p>Hi ${studentName},</p>
        <p>An interview has been scheduled for <strong>${jobTitle}</strong>.</p>
        <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p><strong>Date:</strong> ${date}</p>
          <p><strong>Time:</strong> ${time}</p>
          ${link ? `<p><strong>Meeting Link:</strong> <a href="${link}">${link}</a></p>` : ''}
        </div>
        <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="color: #6b7280; font-size: 14px;">Smart Job Portal Team</p>
      </div>
    `
  })
};

module.exports = { sendEmail, emailTemplates };
