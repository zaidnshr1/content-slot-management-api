import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentUserPayload } from '../../common/interfaces/current-user.interface';
import { ContentSlotsService } from './content-slots.service';
import { CreateContentSlotDto } from './dto/create-content-slot.dto';
import { UpdateContentSlotDto } from './dto/update-content-slot.dto';
import { UpdatePipelineStatusDto } from './dto/update-pipeline-status.dto';

@ApiTags('Slot Konten')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('content-slots')
export class ContentSlotsController {
  constructor(private readonly contentSlotsService: ContentSlotsService) {}

  @Post()
  @ApiOperation({ summary: 'Menjadwalkan slot konten baru untuk klien tertentu' })
  @ApiResponse({ status: 201, description: 'Slot konten berhasil dijadwalkan' })
  @ApiResponse({ status: 409, description: 'Jadwal bentrok dengan slot konten lain pada platform, tanggal, dan jam yang sama' })
  create(@CurrentUser() user: CurrentUserPayload, @Body() createContentSlotDto: CreateContentSlotDto) {
    return this.contentSlotsService.create(user.id, createContentSlotDto);
  }

  @Get()
  @ApiOperation({ summary: 'Menampilkan seluruh jadwal slot konten milik pengguna' })
  findAll(@CurrentUser() user: CurrentUserPayload) {
    return this.contentSlotsService.findAll(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Menampilkan detail satu slot konten' })
  findOne(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.contentSlotsService.findOne(user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Memperbarui jadwal atau data slot konten' })
  update(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string, @Body() updateContentSlotDto: UpdateContentSlotDto) {
    return this.contentSlotsService.update(user.id, id, updateContentSlotDto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Memindahkan status pipeline konten ke tahap berikutnya secara berurutan' })
  @ApiResponse({ status: 200, description: 'Status pipeline berhasil dipindahkan ke tahap berikutnya' })
  @ApiResponse({ status: 400, description: 'Perpindahan status melompati urutan tahapan yang telah ditetapkan' })
  updateStatus(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
    @Body() updatePipelineStatusDto: UpdatePipelineStatusDto,
  ) {
    return this.contentSlotsService.updateStatus(user.id, id, updatePipelineStatusDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Menghapus slot konten secara soft delete' })
  remove(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.contentSlotsService.remove(user.id, id);
  }
}
