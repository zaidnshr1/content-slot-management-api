import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentUserPayload } from '../../common/interfaces/current-user.interface';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@ApiTags('Klien Brand')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Post()
  @ApiOperation({ summary: 'Mendaftarkan data klien brand baru milik pengguna' })
  create(@CurrentUser() user: CurrentUserPayload, @Body() createClientDto: CreateClientDto) {
    return this.clientsService.create(user.id, createClientDto);
  }

  @Get()
  @ApiOperation({ summary: 'Menampilkan seluruh data klien brand milik pengguna' })
  findAll(@CurrentUser() user: CurrentUserPayload) {
    return this.clientsService.findAll(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Menampilkan detail satu data klien brand' })
  findOne(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.clientsService.findOne(user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Memperbarui data klien brand yang telah terdaftar' })
  update(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string, @Body() updateClientDto: UpdateClientDto) {
    return this.clientsService.update(user.id, id, updateClientDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Menghapus data klien brand secara soft delete' })
  remove(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.clientsService.remove(user.id, id);
  }
}
