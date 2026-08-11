import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';

interface InvoicePdfData {
  invoiceNumber: string;
  issuedDate: string;
  dueDate: string;
  amount: number;
  status: string;
  clientCompanyName: string;
  clientContactPerson: string;
  clientEmail: string;
  packageName: string;
  platform: string;
}

@Injectable()
export class InvoicePdfService {
  generate(data: InvoicePdfData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const document = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks: Buffer[] = [];

      document.on('data', (chunk) => chunks.push(chunk));
      document.on('end', () => resolve(Buffer.concat(chunks)));
      document.on('error', (error) => reject(error));

      const formattedAmount = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
      }).format(data.amount);

      document.fontSize(20).text('INVOICE', { align: 'right' });
      document.fontSize(10).text(data.invoiceNumber, { align: 'right' });
      document.moveDown(2);

      document.fontSize(12).text('Ditagihkan Kepada:');
      document.fontSize(10).text(data.clientCompanyName);
      document.text(data.clientContactPerson);
      document.text(data.clientEmail);
      document.moveDown(1.5);

      document.fontSize(10).text(`Tanggal Terbit: ${data.issuedDate}`);
      document.text(`Tanggal Jatuh Tempo: ${data.dueDate}`);
      document.text(`Status: ${data.status}`);
      document.moveDown(1.5);

      const tableTop = document.y;
      document.fontSize(11).text('Deskripsi', 50, tableTop);
      document.text('Platform', 300, tableTop);
      document.text('Jumlah', 450, tableTop, { align: 'right' });
      document.moveTo(50, tableTop + 18).lineTo(545, tableTop + 18).stroke();

      const rowTop = tableTop + 28;
      document.fontSize(10).text(data.packageName, 50, rowTop, { width: 230 });
      document.text(data.platform, 300, rowTop);
      document.text(formattedAmount, 450, rowTop, { align: 'right' });

      document.moveTo(50, rowTop + 30).lineTo(545, rowTop + 30).stroke();
      document.fontSize(12).text('Total', 300, rowTop + 45);
      document.fontSize(12).text(formattedAmount, 450, rowTop + 45, { align: 'right' });

      document.moveDown(4);
      document.fontSize(9).fillColor('gray').text('Dokumen ini diterbitkan secara elektronik oleh sistem dan sah tanpa tanda tangan basah.', { align: 'center' });

      document.end();
    });
  }
}
