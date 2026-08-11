import { Controller, Delete, Get, Header, Param, Post, Body, UseGuards, StreamableFile } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentUserPayload } from '../../common/interfaces/current-user.interface';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';

@ApiTags('Invoice')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Post()
  @ApiOperation({ summary: 'Menerbitkan invoice baru berdasarkan slot konten dan rate card' })
  @ApiResponse({ status: 201, description: 'Invoice berhasil diterbitkan dengan nomor invoice unik' })
  create(@CurrentUser() user: CurrentUserPayload, @Body() createInvoiceDto: CreateInvoiceDto) {
    return this.invoicesService.create(user.id, createInvoiceDto);
  }

  @Get()
  @ApiOperation({ summary: 'Menampilkan seluruh invoice milik pengguna' })
  findAll(@CurrentUser() user: CurrentUserPayload) {
    return this.invoicesService.findAll(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Menampilkan detail satu invoice' })
  findOne(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.invoicesService.findOne(user.id, id);
  }

  @Get(':id/pdf')
  @Header('Content-Type', 'application/pdf')
  @ApiOperation({ summary: 'Mengunduh dokumen invoice dalam format PDF' })
  @ApiResponse({ status: 200, description: 'Berkas PDF invoice berhasil dihasilkan dan diunduh' })
  async downloadPdf(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    const pdfBuffer = await this.invoicesService.generatePdf(user.id, id);
    return new StreamableFile(pdfBuffer);
  }

  @Post(':id/send-email')
  @ApiOperation({ summary: 'Mengirimkan dokumen invoice PDF ke alamat surel klien' })
  @ApiResponse({ status: 201, description: 'Invoice PDF berhasil dikirimkan ke alamat surel klien' })
  sendEmail(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.invoicesService.sendInvoiceEmail(user.id, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Menghapus invoice secara soft delete' })
  remove(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.invoicesService.remove(user.id, id);
  }
}
