import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../../database/supabase.service';
import { CreateContentSlotDto } from './dto/create-content-slot.dto';
import { UpdateContentSlotDto } from './dto/update-content-slot.dto';
import { UpdatePipelineStatusDto } from './dto/update-pipeline-status.dto';
import { PIPELINE_STATUS_ORDER } from './enums/pipeline-status.enum';

@Injectable()
export class ContentSlotsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  private async ensureNoScheduleOverlap(
    userId: string,
    platform: string,
    scheduledDate: string,
    scheduledTime: string,
    excludeId?: string,
  ) {
    let query = this.supabaseService
      .getClient()
      .from('content_slots')
      .select('id')
      .eq('user_id', userId)
      .eq('platform', platform)
      .eq('scheduled_date', scheduledDate)
      .eq('scheduled_time', scheduledTime)
      .is('deleted_at', null);

    if (excludeId) {
      query = query.neq('id', excludeId);
    }

    const { data, error } = await query;

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    if (data && data.length > 0) {
      throw new ConflictException(
        'Slot konten pada platform, tanggal, dan jam tersebut telah terisi',
      );
    }
  }

  async create(userId: string, createContentSlotDto: CreateContentSlotDto) {
    await this.ensureNoScheduleOverlap(
      userId,
      createContentSlotDto.platform,
      createContentSlotDto.scheduledDate,
      createContentSlotDto.scheduledTime,
    );

    const { data, error } = await this.supabaseService
      .getClient()
      .from('content_slots')
      .insert({
        user_id: userId,
        client_id: createContentSlotDto.clientId,
        rate_card_id: createContentSlotDto.rateCardId,
        title: createContentSlotDto.title,
        platform: createContentSlotDto.platform,
        scheduled_date: createContentSlotDto.scheduledDate,
        scheduled_time: createContentSlotDto.scheduledTime,
        notes: createContentSlotDto.notes,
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
      .from('content_slots')
      .select('*')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('scheduled_date', { ascending: true });

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return data;
  }

  async findOne(userId: string, id: string) {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('content_slots')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    if (!data) {
      throw new NotFoundException('Data slot konten tidak ditemukan');
    }

    return data;
  }

  async update(userId: string, id: string, updateContentSlotDto: UpdateContentSlotDto) {
    const existingSlot = await this.findOne(userId, id);

    const finalPlatform = updateContentSlotDto.platform ?? existingSlot.platform;
    const finalScheduledDate = updateContentSlotDto.scheduledDate ?? existingSlot.scheduled_date;
    const finalScheduledTime = updateContentSlotDto.scheduledTime ?? existingSlot.scheduled_time;

    await this.ensureNoScheduleOverlap(userId, finalPlatform, finalScheduledDate, finalScheduledTime, id);

    const { data, error } = await this.supabaseService
      .getClient()
      .from('content_slots')
      .update({
        client_id: updateContentSlotDto.clientId,
        rate_card_id: updateContentSlotDto.rateCardId,
        title: updateContentSlotDto.title,
        platform: finalPlatform,
        scheduled_date: finalScheduledDate,
        scheduled_time: finalScheduledTime,
        notes: updateContentSlotDto.notes,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return data;
  }

  async updateStatus(userId: string, id: string, updatePipelineStatusDto: UpdatePipelineStatusDto) {
    const existingSlot = await this.findOne(userId, id);

    const currentIndex = PIPELINE_STATUS_ORDER.indexOf(existingSlot.pipeline_status);
    const targetIndex = PIPELINE_STATUS_ORDER.indexOf(updatePipelineStatusDto.pipelineStatus);

    if (targetIndex !== currentIndex + 1) {
      throw new BadRequestException(
        `Perpindahan status dari ${existingSlot.pipeline_status} ke ${updatePipelineStatusDto.pipelineStatus} tidak diperbolehkan`,
      );
    }

    const { data, error } = await this.supabaseService
      .getClient()
      .from('content_slots')
      .update({
        pipeline_status: updatePipelineStatusDto.pipelineStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return data;
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);

    const { error } = await this.supabaseService
      .getClient()
      .from('content_slots')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return { message: 'Data slot konten berhasil dihapus' };
  }
}
