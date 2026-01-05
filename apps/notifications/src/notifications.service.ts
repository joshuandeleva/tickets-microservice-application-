import { Injectable, Logger } from '@nestjs/common';
import { EmailService } from './email.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  constructor(private readonly emailService: EmailService) {}

  async sendWelcomeEmail(data: {
    userId: string;
    email: string;
    name: string;
  }) {
    this.logger.log(`Sending welcome emal to ${data.email}`);

    const html = `
      <h1> Welcome to Event flow , ${data.name} ! 🎉 </h1>
      <p> Your account has been created successfully . </p>
      <p> You can now : </p>

      <ul>
        <li> Browse and discover events </li>
        <li> purchase ticket </li>
        <li> Create your own events </li>
      </ul>
    `;
    await this.emailService.sendEmail(data.email, 'welcome ToEvents', html);
  }

  async sendTicketPurchasedEmail(data: {
    userId: string;
    email: string;
    tickedCode: string;
    eventTitle: string;
    quantity: number;
    totalPrice: number;
  }) {
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />
      <title>Ticket Purchase Confirmation</title>
    </head>
    <body style="margin:0; padding:0; background-color:#f4f6f8; font-family: Arial, sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td align="center" style="padding: 40px 0;">
            <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:8px; overflow:hidden;">
              
              <!-- Header -->
              <tr>
                <td style="background:#0f172a; padding:24px; text-align:center;">
                  <h1 style="color:#ffffff; margin:0; font-size:24px;">
                    🎟️ Ticket Confirmed
                  </h1>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:32px;">
                  <p style="margin:0 0 16px; color:#111827; font-size:16px;">
                    Thank you for your purchase!
                  </p>

                  <p style="margin:0 0 24px; color:#374151; font-size:14px;">
                    Your ticket for <strong>${data.eventTitle}</strong> has been successfully purchased.
                  </p>

                  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                    <tr>
                      <td style="padding:12px 0; color:#6b7280;">Ticket Code</td>
                      <td style="padding:12px 0; font-weight:bold; color:#111827; text-align:right;">
                        ${data.tickedCode}
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:12px 0; color:#6b7280;">Quantity</td>
                      <td style="padding:12px 0; color:#111827; text-align:right;">
                        ${data.quantity}
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:12px 0; color:#6b7280;">Total Paid</td>
                      <td style="padding:12px 0; font-weight:bold; color:#16a34a; text-align:right;">
                        $${data.totalPrice.toFixed(2)}
                      </td>
                    </tr>
                  </table>

                  <p style="margin:0 0 16px; color:#374151; font-size:14px;">
                    Please keep this email for your records. You’ll need your ticket code to check in at the event.
                  </p>

                  <div style="text-align:center; margin-top:32px;">
                    <span style="display:inline-block; padding:12px 20px; background:#0f172a; color:#ffffff; border-radius:6px; font-size:14px;">
                      Ticket Code: ${data.tickedCode}
                    </span>
                  </div>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background:#f9fafb; padding:20px; text-align:center; font-size:12px; color:#6b7280;">
                  If you have any questions, reply to this email.<br />
                  © ${new Date().getFullYear()} Event Platform
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>`;
    await this.emailService.sendEmail(data.email, 'Ticket Purchased', html);
  }
}
