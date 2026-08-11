import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentUserPayload } from '../../common/interfaces/current-user.interface';
import { RateCardsService } from './rate-cards.service';
import { CreateRateCardDto } from './dto/create-rate-card.dto';
import { UpdateRateCardDto } from './dto/update-rate-card.dto';

@ApiTags('Rate Card')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('rate-cards')
export class RateCardsController {
  constructor(private readonly rateCardsService: RateCardsService) {}

  @Post()
  @ApiOperation({ summary: 'Mendaftarkan paket rate card baru' })
  create(@CurrentUser() user: CurrentUserPayload, @Body() createRateCardDto: CreateRateCardDto) {
    return this.rateCardsService.create(user.id, createRateCardDto);
  }

  @Get()
  @ApiOperation({ summary: 'Menampilkan seluruh paket rate card milik pengguna' })
  findAll(@CurrentUser() user: CurrentUserPayload) {
    return this.rateCardsService.findAll(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Menampilkan detail satu paket rate card' })
  findOne(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.rateCardsService.findOne(user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Memperbarui paket rate card yang telah terdaftar' })
  update(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string, @Body() updateRateCardDto: UpdateRateCardDto) {
    return this.rateCardsService.update(user.id, id, updateRateCardDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Menghapus paket rate card secara soft delete' })
  remove(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.rateCardsService.remove(user.id, id);
  }
}
