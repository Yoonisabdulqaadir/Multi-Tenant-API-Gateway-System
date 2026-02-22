import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
    }
});

export interface EmailOptions {
    to: string | string[];
    subject: string;
    html: string;
    text?: string;
}

export const sendEmail = async (options: EmailOptions): Promise<void> => {
    try {
        await transporter.sendMail({
            from: process.env.EMAIL_FROM || 'GateHub <noreply@gatehub.io>',
            to: options.to,
            subject: options.subject,
            html: options.html,
            text: options.text
        });

        logger.info(`Email sent to ${options.to}`);
    } catch (error) {
        logger.error('Failed to send email:', error);
        throw error;
    }
};

export const sendInvitationEmail = async (
    email: string,
    tenantName: string,
    inviterName: string,
    token: string
): Promise<void> => {
    const inviteUrl = `${process.env.WEB_URL}/accept-invitation?token=${token}`;

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .button { display: inline-block; padding: 12px 24px; background: #4F46E5; color: white; text-decoration: none; border-radius: 6px; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>You've been invited to join ${tenantName} on GateHub</h2>
        <p>Hi there,</p>
        <p>${inviterName} has invited you to join their team on GateHub.</p>
        <p>Click the button below to accept the invitation:</p>
        <p><a href="${inviteUrl}" class="button">Accept Invitation</a></p>
        <p>Or copy and paste this link into your browser:</p>
        <p>${inviteUrl}</p>
        <p>This invitation will expire in 7 days.</p>
        <div class="footer">
          <p>If you didn't expect this invitation, you can safely ignore this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;

    await sendEmail({
        to: email,
        subject: `You've been invited to join ${tenantName} on GateHub`,
        html
    });
};

export const sendWelcomeEmail = async (
    email: string,
    firstName: string,
    tenantName: string
): Promise<void> => {
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>Welcome to GateHub!</h2>
        <p>Hi ${firstName},</p>
        <p>Thank you for signing up for GateHub. Your account for <strong>${tenantName}</strong> has been created successfully.</p>
        <p>You can now start managing your APIs, creating routes, and monitoring your traffic.</p>
        <p>If you have any questions, feel free to reach out to our support team.</p>
        <p>Best regards,<br>The GateHub Team</p>
      </div>
    </body>
    </html>
  `;

    await sendEmail({
        to: email,
        subject: 'Welcome to GateHub!',
        html
    });
};

export const sendAlertEmail = async (
    emails: string[],
    alertName: string,
    message: string,
    severity: string
): Promise<void> => {
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .alert { padding: 15px; border-radius: 6px; margin: 20px 0; }
        .critical { background: #FEE2E2; border-left: 4px solid #DC2626; }
        .error { background: #FEF3C7; border-left: 4px solid #F59E0B; }
        .warning { background: #FEF3C7; border-left: 4px solid #F59E0B; }
        .info { background: #DBEAFE; border-left: 4px solid #3B82F6; }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>Alert: ${alertName}</h2>
        <div class="alert ${severity}">
          <p><strong>Severity:</strong> ${severity.toUpperCase()}</p>
          <p><strong>Message:</strong> ${message}</p>
        </div>
        <p>Please check your GateHub dashboard for more details.</p>
      </div>
    </body>
    </html>
  `;

    await sendEmail({
        to: emails,
        subject: `[${severity.toUpperCase()}] ${alertName}`,
        html
    });
};
