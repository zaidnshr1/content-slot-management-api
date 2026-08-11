import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../../database/supabase.service';
import { RateCardsService } from '../rate-cards/rate-cards.service';
import { ClientsService } from '../clients/clients.service';
import { MailService } from '../mail/mail.service';
import { InvoicePdfService } from './pdf/invoice-pdf.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';

@Injectable()
export class InvoicesService {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly rateCardsService: RateCardsService,
    private readonly clientsService: ClientsService,
    private readonly mailService: MailService,
    private readonly invoicePdfService: InvoicePdfService,
  ) {}

  private generateInvoiceNumber(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const randomSegment = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `INV-${timestamp}-${randomSegment}`;
  }

  async create(userId: string, createInvoiceDto: CreateInvoiceDto) {
    const rateCard = await this.rateCardsService.findOne(userId, createInvoiceDto.rateCardId);

    const { data, error } = await this.supabaseService
      .getClient()
      .from('invoices')
      .insert({
        user_id: userId,
        client_id: createInvoiceDto.clientId,
        content_slot_id: createInvoiceDto.contentSlotId,
        rate_card_id: createInvoiceDto.rateCardId,
        invoice_number: this.generateInvoiceNumber(),
        amount: rateCard.price,
        due_date: createInvoiceDto.dueDate,
      })
      .select('*')
      .single();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return data;
  }

  async findAll(userId: string) {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('invoices')
      .select('*')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('issued_date', { ascending: false });

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return data;
  }

  async findOne(userId: string, id: string) {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('invoices')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    if (!data) {
      throw new NotFoundException('Data invoice tidak ditemukan');
    }

    return data;
  }

  private async buildInvoicePdfPayload(userId: string, id: string) {
    const invoice = await this.findOne(userId, id);
    const client = await this.clientsService.findOne(userId, invoice.client_id);
    const rateCard = await this.rateCardsService.findOne(userId, invoice.rate_card_id);

    return { invoice, client, rateCard };
  }

  async generatePdf(userId: string, id: string): Promise<Buffer> {
    const { invoice, client, rateCard } = await this.buildInvoicePdfPayload(userId, id);

    return this.invoicePdfService.generate({
      invoiceNumber: invoice.invoice_number,
      issuedDate: invoice.issued_date,
      dueDate: invoice.due_date,
      amount: invoice.amount,
      status: invoice.status,
      clientCompanyName: client.company_name,
      clientContactPerson: client.contact_person,
      clientEmail: client.email,
      packageName: rateCard.package_name,
      platform: rateCard.platform,
    });
  }

  async sendInvoiceEmail(userId: string, id: string) {
    const { invoice, client } = await this.buildInvoicePdfPayload(userId, id);
    const pdfBuffer = await this.generatePdf(userId, id);

    await this.mailService.sendInvoiceEmail({
      clientEmail: client.email,
      clientName: client.contact_person,
      invoiceNumber: invoice.invoice_number,
      amount: invoice.amount,
      dueDate: invoice.due_date,
      pdfBuffer,
    });

    return { message: `Invoice berhasil dikirimkan ke ${client.email}` };
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);

    const { error } = await this.supabaseService
      .getClient()
      .from('invoices')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return { message: 'Data invoice berhasil dihapus' };
  }
}
