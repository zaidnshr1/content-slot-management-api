import { Module } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { InvoicesController } from './invoices.controller';
import { RateCardsModule } from '../rate-cards/rate-cards.module';
import { ClientsModule } from '../clients/clients.module';
import { InvoicePdfService } from './pdf/invoice-pdf.service';

@Module({
  imports: [RateCardsModule, ClientsModule],
  controllers: [InvoicesController],
  providers: [InvoicesService, InvoicePdfService],
  exports: [InvoicesService],
})
export class InvoicesModule {}
