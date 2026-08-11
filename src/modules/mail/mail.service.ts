import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly transporter: nodemailer.Transporter;
  private readonly senderEmail: string;
  private readonly senderName: string;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('brevoSmtpHost', ''),
      port: this.configService.get<number>('brevoSmtpPort', 587),
      secure: false,
      auth: {
        user: this.configService.get<string>('brevoSmtpUser', ''),
        pass: this.configService.get<string>('brevoSmtpPassword', ''),
      },
    });

    this.senderEmail = this.configService.get<string>('brevoSenderEmail', '');
    this.senderName = this.configService.get<string>('brevoSenderName', '');
  }

  async sendInvoiceEmail(params: {
    clientEmail: string;
    clientName: string;
    invoiceNumber: string;
    amount: number;
    dueDate: string;
    pdfBuffer: Buffer;
  }) {
    await this.transporter.sendMail({
      from: `"${this.senderName}" <${this.senderEmail}>`,
      to: params.clientEmail,
      subject: `Invoice ${params.invoiceNumber} Telah Diterbitkan`,
      html: this.buildInvoiceEmailBody(params),
      attachments: [
        {
          filename: `${params.invoiceNumber}.pdf`,
          content: params.pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    });
  }

  async sendClientConfirmationEmail(params: { clientEmail: string; clientName: string; slotTitle: string }) {
    await this.transporter.sendMail({
      from: `"${this.senderName}" <${this.senderEmail}>`,
      to: params.clientEmail,
      subject: 'Konfirmasi Jadwal Kolaborasi Konten',
      html: this.buildConfirmationEmailBody(params),
    });
  }

  private buildInvoiceEmailBody(params: {
    clientName: string;
    invoiceNumber: string;
    amount: number;
    dueDate: string;
  }): string {
    const formattedAmount = new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(params.amount);

    return `
      <p>Yang terhormat ${params.clientName},</p>
      <p>Bersama surel ini kami sampaikan invoice dengan nomor <strong>${params.invoiceNumber}</strong> senilai <strong>${formattedAmount}</strong> dengan jatuh tempo pembayaran pada tanggal <strong>${params.dueDate}</strong>.</p>
      <p>Dokumen invoice terlampir dalam format PDF. Mohon dilakukan pembayaran sebelum tanggal jatuh tempo.</p>
      <p>Terima kasih atas kerja sama yang telah terjalin.</p>
    `;
  }

  private buildConfirmationEmailBody(params: { clientName: string; slotTitle: string }): string {
    return `
      <p>Yang terhormat ${params.clientName},</p>
      <p>Bersama surel ini kami sampaikan konfirmasi bahwa jadwal konten dengan judul <strong>${params.slotTitle}</strong> telah tercatat pada sistem kami.</p>
      <p>Terima kasih atas kepercayaan yang telah diberikan.</p>
    `;
  }
}
