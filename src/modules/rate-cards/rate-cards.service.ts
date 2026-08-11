import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../../database/supabase.service';
import { CreateRateCardDto } from './dto/create-rate-card.dto';
import { UpdateRateCardDto } from './dto/update-rate-card.dto';

@Injectable()
export class RateCardsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async create(userId: string, createRateCardDto: CreateRateCardDto) {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('rate_cards')
      .insert({
        user_id: userId,
        package_name: createRateCardDto.packageName,
        platform: createRateCardDto.platform,
        price: createRateCardDto.price,
        description: createRateCardDto.description,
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
      .from('rate_cards')
      .select('*')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return data;
  }

  async findOne(userId: string, id: string) {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('rate_cards')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    if (!data) {
      throw new NotFoundException('Data rate card tidak ditemukan');
    }

    return data;
  }

  async update(userId: string, id: string, updateRateCardDto: UpdateRateCardDto) {
    await this.findOne(userId, id);

    const { data, error } = await this.supabaseService
      .getClient()
      .from('rate_cards')
      .update({
        package_name: updateRateCardDto.packageName,
        platform: updateRateCardDto.platform,
        price: updateRateCardDto.price,
        description: updateRateCardDto.description,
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
      .from('rate_cards')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return { message: 'Data rate card berhasil dihapus' };
  }
}
